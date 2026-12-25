import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { Btn, Empty, Flash, PageTitle, Pill, inputCls, statusTone } from "@/components/admin/ui";
import { saveReservationNote, setReservationStatus } from "../../actions";
import { isDateString, todayLocal } from "@/lib/time";

export const metadata = { title: "Reservations" };

const STATUSES = ["pending", "confirmed", "declined", "cancelled", "completed", "no_show"] as const;
const NEXT: Record<string, [string, string, "primary" | "ghost" | "danger"][]> = {
  pending: [["confirmed", "Confirm", "primary"], ["declined", "Decline", "danger"]],
  confirmed: [["completed", "Completed", "ghost"], ["no_show", "No-show", "ghost"], ["cancelled", "Cancel", "danger"]],
  declined: [["pending", "Reopen", "ghost"]],
  cancelled: [["pending", "Reopen", "ghost"]],
  completed: [],
  no_show: [["completed", "Actually came", "ghost"]],
};

type SP = Promise<{ status?: string; date?: string; q?: string; scope?: string; ok?: string; error?: string }>;

export default async function ReservationsAdmin({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const { db } = await requireAdmin();
  const today = todayLocal();
  const status = STATUSES.includes(sp.status as never) ? sp.status : "";
  const date = sp.date && isDateString(sp.date) ? sp.date : "";
  const scope = sp.scope === "past" ? "past" : sp.scope === "all" ? "all" : "upcoming";
  const q = (sp.q ?? "").trim().slice(0, 60);

  let query = db
    .from("reservations")
    .select("id, reference, status, reservation_date, reservation_time, party_size, guest_name, guest_phone, guest_email, occasion, notes, internal_notes, created_at, events(title_en)")
    .order("reservation_date", { ascending: scope !== "past" })
    .order("reservation_time")
    .limit(200);
  if (status) query = query.eq("status", status);
  if (date) query = query.eq("reservation_date", date);
  else if (scope === "upcoming") query = query.gte("reservation_date", today);
  else if (scope === "past") query = query.lt("reservation_date", today);
  if (q) {
    const safe = q.replace(/[%,()]/g, " ");
    query = query.or(`guest_name.ilike.%${safe}%,guest_phone.ilike.%${safe}%,guest_email.ilike.%${safe}%,reference.ilike.%${safe}%`);
  }
  const { data, error } = await query;
  const params = new URLSearchParams(Object.entries({ status, date, q, scope }).filter(([, v]) => v) as [string, string][]);
  const back = `/admin/reservations${params.size ? `?${params}` : ""}`;

  return (
    <>
      <PageTitle title="Reservations">Every request starts as “pending”. Call or message the guest, then confirm or decline here. Guests are never told their table is confirmed until you confirm it.</PageTitle>
      <Flash ok={sp.ok} error={sp.error ?? error?.message} />

      <form className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_auto]" role="search">
        <input name="q" defaultValue={q} placeholder="Search name, phone, email, reference" className={inputCls} aria-label="Search" />
        <select name="status" defaultValue={status} className={inputCls} aria-label="Status">
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace("_", "-")}
            </option>
          ))}
        </select>
        <input type="date" name="date" defaultValue={date} className={inputCls} aria-label="Date" />
        <select name="scope" defaultValue={scope} className={inputCls} aria-label="Period">
          <option value="upcoming">Today &amp; upcoming</option>
          <option value="past">Past</option>
          <option value="all">All dates</option>
        </select>
        <div className="flex gap-2">
          <Btn type="submit">Filter</Btn>
          <Link href="/admin/reservations" className="inline-flex items-center px-2 text-[14px] underline">
            Reset
          </Link>
        </div>
      </form>

      {!data?.length ? (
        <Empty>No reservations match these filters.</Empty>
      ) : (
        <ul className="border-t border-transparent">
          {data.map((r) => {
            const ev = (r.events as unknown as { title_en: string } | null)?.title_en;
            return (
              <li key={r.id} className="grid gap-4 border-b border-transparent py-5 lg:grid-cols-[150px_1fr_auto]">
                <div>
                  <p className="font-mono text-[20px] font-bold">{String(r.reservation_time).slice(0, 5)}</p>
                  <p className="text-[14px]">{new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" }).format(new Date(`${r.reservation_date}T00:00:00Z`))}</p>
                  <p className="mt-1 font-mono text-[12px] text-ink/55">{r.reference}</p>
                </div>
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-3">
                    <span className="text-[18px] font-bold">{r.guest_name}</span>
                    <span>{r.party_size} guests</span>
                    <Pill tone={statusTone(r.status)}>{r.status.replace("_", "-")}</Pill>
                    {ev && <Pill tone="blue">{ev}</Pill>}
                    {r.occasion && <Pill>{r.occasion}</Pill>}
                  </p>
                  <p className="mt-1 flex flex-wrap gap-x-4 text-[15px]">
                    <a href={`tel:${r.guest_phone}`} className="underline">
                      {r.guest_phone}
                    </a>
                    <a href={`mailto:${r.guest_email}`} className="break-all underline">
                      {r.guest_email}
                    </a>
                  </p>
                  {r.notes && <p className="mt-2 max-w-[70ch] border-l-2 border-lola pl-3 text-[15px]">“{r.notes}”</p>}
                  <details className="mt-2">
                    <summary className="cursor-pointer text-[14px] font-semibold">{r.internal_notes ? "Internal note ✎" : "Add internal note"}</summary>
                    <form action={saveReservationNote} className="mt-2 grid max-w-[560px] gap-2">
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="back" value={back} />
                      <textarea name="internal_notes" defaultValue={r.internal_notes ?? ""} rows={2} className={inputCls} aria-label="Internal note (staff only)" />
                      <Btn variant="ghost" className="w-fit">
                        Save note
                      </Btn>
                    </form>
                    {r.internal_notes && <p className="mt-2 text-[14px] text-ink/70">{r.internal_notes}</p>}
                  </details>
                </div>
                <div className="flex flex-wrap content-start gap-2 lg:justify-end">
                  {NEXT[r.status]?.map(([to, label, variant]) => (
                    <form key={to} action={setReservationStatus}>
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="status" value={to} />
                      <input type="hidden" name="back" value={back} />
                      <Btn variant={variant}>{label}</Btn>
                    </form>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-6 text-[14px] text-ink/60">
        Booking times, blocked dates and guest limits are in <Link href="/admin/settings/booking" className="underline">Booking rules</Link>.
      </p>
    </>
  );
}
