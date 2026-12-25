import { requireAdmin } from "@/lib/admin/auth";
import { AField, Btn, Check, Flash, PageTitle, Section, inputCls } from "@/components/admin/ui";
import { Breadcrumbs } from "@/components/admin/cms/Status";
import { addBlockedDate, deleteBlockedDate, saveBookingRules } from "../../../actions";
import { todayLocal } from "@/lib/time";

export const metadata = { title: "Booking rules" };

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const ORDER = [1, 2, 3, 4, 5, 6, 0];

export default async function BookingSettings({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams;
  const { db } = await requireAdmin();
  const today = todayLocal();
  const [{ data: rules }, { data: blocked }] = await Promise.all([
    db.from("reservation_settings").select("*").eq("id", 1).maybeSingle(),
    db.from("blocked_dates").select("*").gte("date", today).order("date"),
  ]);
  const windows = (rules?.windows ?? []) as { weekday: number; start: string; end: string }[];
  const win = (d: number, i: number) => windows.filter((w) => w.weekday === d)[i];

  return (
    <>
      <Breadcrumbs items={[{ label: "Reservations", href: "/admin/reservations" }, { label: "Booking rules" }]} />
      <PageTitle title="Booking rules">When guests can request a table online, and dates you are not taking requests. The wording of the form is under Reservations → Page &amp; form text.</PageTitle>
      <Flash ok={sp.ok} error={sp.error} />
      <Section id="booking" title="Booking rules" description="Guests can only pick times inside these windows (Prishtina time). The last time listed is the last table you accept. Leave a day empty to take no online requests that day.">
        <form action={saveBookingRules} className="grid max-w-[980px] gap-6">
          <Check name="enabled" label="Accept online table requests" defaultChecked={rules?.enabled ?? true} />
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <AField label="Min guests">
              <input type="number" name="min_party_size" min={1} max={100} defaultValue={rules?.min_party_size ?? 1} className={inputCls} />
            </AField>
            <AField label="Max guests online" hint="Bigger groups contact you directly.">
              <input type="number" name="max_party_size" min={1} max={100} defaultValue={rules?.max_party_size ?? 10} className={inputCls} />
            </AField>
            <AField label="Every (minutes)">
              <input type="number" name="slot_interval_minutes" min={5} max={240} step={5} defaultValue={rules?.slot_interval_minutes ?? 30} className={inputCls} />
            </AField>
            <AField label="Notice (minutes)" hint="e.g. 120 = 2 hours ahead">
              <input type="number" name="min_notice_minutes" min={0} defaultValue={rules?.min_notice_minutes ?? 120} className={inputCls} />
            </AField>
            <AField label="Up to (days ahead)">
              <input type="number" name="max_days_ahead" min={1} max={365} defaultValue={rules?.max_days_ahead ?? 60} className={inputCls} />
            </AField>
          </div>
          <div className="border-t border-transparent">
            {ORDER.map((d) => (
              <div key={d} className="grid items-end gap-3 border-b border-transparent py-3 sm:grid-cols-[130px_1fr_1fr_1fr_1fr]">
                <span className="pb-3 font-semibold">{DAYS[d]}</span>
                {[0, 1].map((i) => (
                  <div key={i} className="contents">
                    <AField label={i ? "2nd window from" : "From"}>
                      <input type="time" name={`w${d}_${i + 1}_start`} defaultValue={win(d, i)?.start ?? ""} className={inputCls} />
                    </AField>
                    <AField label="Last table at">
                      <input type="time" name={`w${d}_${i + 1}_end`} defaultValue={win(d, i)?.end ?? ""} className={inputCls} />
                    </AField>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div>
            <Btn type="submit">Save booking rules</Btn>
          </div>
        </form>
      </Section>

      <Section id="blocked" title="Blocked dates" description="No online requests on these dates (private events, full house…). The website stays open.">
        {blocked?.length ? (
          <ul className="mb-6 max-w-[700px] border-t border-transparent">
            {blocked.map((x) => (
              <li key={x.id} className="flex items-center justify-between gap-4 border-b border-transparent py-2">
                <span>
                  <strong>{x.date}</strong> {x.reason && `· ${x.reason}`}
                </span>
                <form action={deleteBlockedDate}>
                  <input type="hidden" name="id" value={x.id} />
                  <button className="text-[13px] underline">Unblock</button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mb-6 text-ink/60">No blocked dates.</p>
        )}
        <form action={addBlockedDate} className="grid max-w-[700px] gap-4 sm:grid-cols-[1fr_2fr_auto] sm:items-end">
          <AField label="Date">
            <input type="date" name="date" required min={today} className={inputCls} />
          </AField>
          <AField label="Reason (staff only)">
            <input name="reason" className={inputCls} />
          </AField>
          <Btn type="submit" variant="ghost">
            Block date
          </Btn>
        </form>
      </Section>

    </>
  );
}
