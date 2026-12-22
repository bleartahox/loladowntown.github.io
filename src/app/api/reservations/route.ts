import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { MIN_FILL_MS, createReference, normalizePhone, reservationRequestSchema } from "@/lib/reservations/schema";
import { dateUnavailableReason, isSlotAvailable } from "@/lib/reservations/slots";
import { getReservationSettings } from "@/lib/data/public";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { hasServiceRole, isDemoMode } from "@/lib/env";
import { serviceClient } from "@/lib/supabase/clients";
import { notifyReservation } from "@/lib/notify";
import { zonedTimeToUtc } from "@/lib/time";

export const dynamic = "force-dynamic";

type Code = "invalid" | "spam" | "rate" | "slot" | "party" | "duplicate" | "demo" | "server";

function fail(code: Code, status: number, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ ok: false, code, ...extra }, { status, headers: { "Cache-Control": "no-store" } });
}

/**
 * POST /api/reservations: create a table REQUEST (status "pending").
 * Order: rate limit → schema → spam checks → availability → duplicates
 * → insert (service role, server only) → notifications (logged).
 * A success response is only returned after the row is stored.
 */
export async function POST(req: Request) {
  const ip = clientIp(req.headers);
  const limit = Number(process.env.RESERVATION_RATE_LIMIT ?? 5) || 5;
  const rl = rateLimit(`reservation:${ip}`, limit, 10 * 60_000);
  if (!rl.ok) return fail("rate", 429, { retryAfter: rl.retryAfter });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("invalid", 400);
  }
  const parsed = reservationRequestSchema.safeParse(body);
  if (!parsed.success) {
    const fields = Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0] ?? "form"), i.message]));
    if (fields.company) return fail("spam", 400);
    return fail("invalid", 400, { fields });
  }
  const r = parsed.data;
  if (Date.now() - r.startedAt < MIN_FILL_MS) return fail("spam", 400);

  // Honest demo mode: nothing is stored, and the client says so.
  if (isDemoMode() || !hasServiceRole()) return fail("demo", 503);

  const { settings } = await getReservationSettings();
  if (r.partySize < settings.minPartySize || r.partySize > settings.maxPartySize) {
    return fail("party", 422, { max: settings.maxPartySize });
  }
  const reason = dateUnavailableReason(r.date, settings);
  if (reason) return fail("slot", 409, { reason });
  if (!isSlotAvailable(r.date, r.time, settings)) return fail("slot", 409);

  const phone = normalizePhone(r.phone);
  if (!phone) return fail("invalid", 400, { fields: { phone: "phone" } });

  const db = serviceClient();

  // Same submission retried (double click, flaky network): return the original reference.
  const existing = await db.from("reservations").select("reference").eq("idempotency_key", r.idempotencyKey).maybeSingle();
  if (existing.error) return fail("server", 500);
  if (existing.data) return NextResponse.json({ ok: true, reference: existing.data.reference, duplicate: true, email: "skipped" });

  // Same guest, same slot, still open: a duplicate request.
  const dup = await db
    .from("reservations")
    .select("reference")
    .eq("guest_phone", phone)
    .eq("reservation_date", r.date)
    .eq("reservation_time", r.time)
    .in("status", ["pending", "confirmed"])
    .limit(1);
  if (dup.error) return fail("server", 500);
  if (dup.data?.length) return fail("duplicate", 409, { reference: dup.data[0].reference });

  let eventId: string | null = null;
  let eventTitle: string | null = null;
  if (r.eventSlug) {
    const ev = await db.from("events").select("id,title_sq,title_en,status,published").eq("slug", r.eventSlug).maybeSingle();
    if (ev.data?.published && ev.data.status !== "cancelled") {
      eventId = ev.data.id;
      eventTitle = r.locale === "sq" ? ev.data.title_sq : ev.data.title_en;
    }
  }

  const salt = process.env.RESERVATION_IP_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  const ipHash = createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
  const startsAt = zonedTimeToUtc(r.date, r.time, settings.timezone).toISOString();

  let reference = "";
  let reservationId = "";
  for (let attempt = 0; attempt < 3; attempt++) {
    reference = createReference();
    const ins = await db
      .from("reservations")
      .insert({
        reference,
        idempotency_key: r.idempotencyKey,
        reservation_date: r.date,
        reservation_time: r.time,
        starts_at: startsAt,
        party_size: r.partySize,
        event_id: eventId,
        guest_name: r.name,
        guest_phone: phone,
        guest_email: r.email,
        occasion: r.occasion || null,
        notes: r.notes || null,
        locale: r.locale,
        ip_hash: ipHash,
      })
      .select("id")
      .single();
    if (!ins.error) {
      reservationId = ins.data.id;
      break;
    }
    // 23505 = unique violation: retry only for a reference collision
    if (ins.error.code === "23505" && ins.error.message.includes("idempotency")) {
      const again = await db.from("reservations").select("reference").eq("idempotency_key", r.idempotencyKey).maybeSingle();
      if (again.data) return NextResponse.json({ ok: true, reference: again.data.reference, duplicate: true, email: "skipped" });
    }
    if (ins.error.code !== "23505") {
      console.error("[reservations] insert failed", ins.error.code);
      return fail("server", 500);
    }
  }
  if (!reservationId) return fail("server", 500);

  // Stored. Notifications are best-effort and logged; failures are reported honestly.
  const results = await notifyReservation({
    reference,
    date: r.date,
    time: r.time,
    partySize: r.partySize,
    name: r.name,
    phone,
    email: r.email,
    occasion: r.occasion || null,
    notes: r.notes || null,
    eventTitle,
    locale: r.locale,
  });
  const logs = await db.from("notification_logs").insert(
    results.map((n) => ({
      reservation_id: reservationId,
      channel: "email",
      recipient_type: n.recipient,
      status: n.status,
      provider_id: n.providerId ?? null,
      error: n.error?.slice(0, 500) ?? null,
    })),
  );
  if (logs.error) console.error("[reservations] notification log failed", logs.error.code);

  const guest = results.find((n) => n.recipient === "guest");
  return NextResponse.json(
    { ok: true, reference, email: guest?.status ?? "skipped" },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}
