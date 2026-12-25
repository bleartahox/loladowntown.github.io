import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { CONTACT_MIN_FILL_MS, contactSchema, invalidFields } from "@/lib/contact/schema";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { hasServiceRole } from "@/lib/env";
import { serviceClient } from "@/lib/supabase/clients";
import { notifyContact } from "@/lib/notify";

export const dynamic = "force-dynamic";

const PER_HOUR = 5;

function reply(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/**
 * POST /api/contact: store a contact-form message (Admin → Messages).
 * Order: rate limit → schema → spam checks → stored-rate check → insert
 * (service role, server only) → optional email to the restaurant.
 * {ok:true} is returned ONLY after the row is stored.
 */
export async function POST(req: Request) {
  const ip = clientIp(req.headers);
  if (!rateLimit(`contact:${ip}`, PER_HOUR, 3600_000).ok) return reply({ ok: false, error: "rate" }, 429);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return reply({ ok: false, error: "invalid", fields: [] }, 400);
  }
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return reply({ ok: false, error: "invalid", fields: invalidFields(parsed.error) }, 422);
  const m = parsed.data;
  if (m.website || m.elapsedMs < CONTACT_MIN_FILL_MS) return reply({ ok: false, error: "spam" }, 400);

  // Not connected: say so honestly, nothing is pretended.
  if (!hasServiceRole()) return reply({ ok: false, error: "offline" }, 503);

  const salt = process.env.RESERVATION_IP_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  const ipHash = createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
  const db = serviceClient();

  // Shared limit across server instances (the in-memory one is per instance)
  const since = new Date(Date.now() - 3600_000).toISOString();
  const recent = await db.from("contact_messages").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", since);
  if (recent.error) return reply({ ok: false, error: "server" }, 500);
  if ((recent.count ?? 0) >= PER_HOUR) return reply({ ok: false, error: "rate" }, 429);

  const ins = await db.from("contact_messages").insert({
    name: m.name,
    email: m.email,
    phone: m.phone || null,
    message: m.message,
    locale: m.lang,
    ip_hash: ipHash,
  });
  if (ins.error) {
    console.error("[contact] insert", ins.error.message);
    return reply({ ok: false, error: "server" }, 500);
  }

  const mail = await notifyContact({ name: m.name, email: m.email, phone: m.phone || null, message: m.message, locale: m.lang });
  if (mail.status === "failed") console.error("[contact] email", mail.error);
  return reply({ ok: true }, 200);
}
