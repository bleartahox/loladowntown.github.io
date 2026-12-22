import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { AField, Btn, Check, Flash, PageTitle, Section, inputCls } from "@/components/admin/ui";
import {
  addBlockedDate,
  addSpecialHours,
  deleteBlockedDate,
  deleteSpecialHours,
  saveBookingRules,
  saveBusiness,
  saveContentSection,
  saveOpeningHours,
} from "../../actions";
import { hasProductionUrl, siteUrl } from "@/lib/env";
import { todayLocal } from "@/lib/time";
import en from "../../../../../messages/en.json";
import sq from "../../../../../messages/sq.json";

export const metadata = { title: "Settings" };

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const ORDER = [1, 2, 3, 4, 5, 6, 0];

/** Homepage lines staff can rewrite (empty = original text). */
const EDITABLE: [string, string][] = [
  ["hero.dayLine1", "Hero (day): line 1"],
  ["hero.dayLine2", "Hero (day): line 2"],
  ["hero.nightLine1", "Hero (night): line 1"],
  ["hero.nightLine2", "Hero (night): line 2"],
  ["intro.body", "Introduction paragraph"],
  ["place.body", "The Place paragraph"],
  ["food.body", "The Food paragraph"],
  ["drinks.body", "The Drinks paragraph"],
  ["night.body", "Lolita by night paragraph"],
  ["takeaway.body", "To go: supporting line"],
];
const get = (m: unknown, key: string) => key.split(".").reduce<unknown>((a, k) => (a as Record<string, unknown>)?.[k], m) as string;

export default async function SettingsAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams;
  const { db } = await requireAdmin();
  const today = todayLocal();
  const [{ data: b }, { data: hours }, { data: rules }, { data: blocked }, { data: special }, { data: content }] = await Promise.all([
    db.from("business_settings").select("*").eq("id", 1).maybeSingle(),
    db.from("opening_hours").select("*"),
    db.from("reservation_settings").select("*").eq("id", 1).maybeSingle(),
    db.from("blocked_dates").select("*").gte("date", today).order("date"),
    db.from("special_opening_hours").select("*").gte("date", today).order("date"),
    db.from("content_sections").select("*"),
  ]);
  const h = (d: number) => hours?.find((x) => x.weekday === d);
  const windows = (rules?.windows ?? []) as { weekday: number; start: string; end: string }[];
  const win = (d: number, i: number) => windows.filter((w) => w.weekday === d)[i];
  const cs = (key: string) => content?.find((c) => c.key === key);
  const hhmm = (t: string | null | undefined) => (t ? String(t).slice(0, 5) : "");

  return (
    <>
      <PageTitle title="Settings">Business details, opening hours, booking rules and homepage text. Changes appear on the website within a few minutes.</PageTitle>
      <Flash ok={sp.ok} error={sp.error} />
      <nav aria-label="Settings sections" className="mb-8 flex flex-wrap gap-x-5 gap-y-2 text-[14px] font-semibold underline">
        <a href="#business">Business</a>
        <a href="#hours">Opening hours</a>
        <a href="#special">Holidays</a>
        <a href="#booking">Booking rules</a>
        <a href="#blocked">Blocked dates</a>
        <a href="#content">Homepage text</a>
        <a href="#qr">Menu QR code</a>
      </nav>

      <Section id="business" title="Business details" description="Only tick “verified” after the owner has confirmed the phone number / delivery link. Unverified links are hidden on the live website.">
        <form action={saveBusiness} className="grid max-w-[980px] gap-5 md:grid-cols-2">
          <AField label="Phone">
            <input name="phone" defaultValue={b?.phone ?? ""} className={inputCls} />
          </AField>
          <div className="self-end">
            <Check name="phone_verified" label="Phone number verified by the owner" defaultChecked={b?.phone_verified} />
          </div>
          <AField label="Email (public)">
            <input name="email" type="email" defaultValue={b?.email ?? ""} className={inputCls} />
          </AField>
          <AField label="Street">
            <input name="address_street" defaultValue={b?.address_street ?? ""} className={inputCls} />
          </AField>
          <AField label="City">
            <input name="address_city" defaultValue={b?.address_city ?? ""} className={inputCls} />
          </AField>
          <AField label="Country">
            <input name="address_country" defaultValue={b?.address_country ?? ""} className={inputCls} />
          </AField>
          <AField label="Google Maps link" hint="Paste the “Share” link of Lola's place on Google Maps." wide>
            <input name="maps_url" type="url" required defaultValue={b?.maps_url ?? ""} className={inputCls} />
          </AField>
          <AField label="Instagram link">
            <input name="instagram_url" type="url" required defaultValue={b?.instagram_url ?? ""} className={inputCls} />
          </AField>
          <AField label="Instagram handle">
            <input name="instagram_handle" defaultValue={b?.instagram_handle ?? ""} className={inputCls} />
          </AField>
          <AField label="Delivery link (Wolt)">
            <input name="delivery_url" type="url" defaultValue={b?.delivery_url ?? ""} className={inputCls} />
          </AField>
          <div className="self-end">
            <Check name="delivery_verified" label="Delivery link verified by the owner" defaultChecked={b?.delivery_verified} />
          </div>
          <AField label="Hero photo: Lola (day)" hint="Portrait, at least 1600 × 2000 px. Interior by daylight.">
            {b?.hero_day_image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={b.hero_day_image} alt="" className="mb-2 h-32 w-auto object-cover" />
            )}
            <input type="hidden" name="hero_day_image" value={b?.hero_day_image ?? ""} />
            <input type="file" name="hero_day_file" accept="image/jpeg,image/png,image/webp,image/avif" />
          </AField>
          <AField label="Hero photo: Lolita (night)" hint="Portrait. The glowing bar or the yellow door at night.">
            {b?.hero_night_image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={b.hero_night_image} alt="" className="mb-2 h-32 w-auto object-cover" />
            )}
            <input type="hidden" name="hero_night_image" value={b?.hero_night_image ?? ""} />
            <input type="file" name="hero_night_file" accept="image/jpeg,image/png,image/webp,image/avif" />
          </AField>
          <div className="md:col-span-2">
            <Btn type="submit">Save business details</Btn>
          </div>
        </form>
      </Section>

      <Section id="hours" title="Opening hours" description="Shown on the website. Tick “till late” instead of inventing a closing time. These do NOT decide booking times (see Booking rules).">
        <form action={saveOpeningHours} className="grid max-w-[900px] gap-0">
          {ORDER.map((d) => {
            const r = h(d);
            return (
              <div key={d} className="grid grid-cols-2 items-center gap-3 border-b border-ink/15 py-3 sm:grid-cols-[130px_110px_1fr_1fr_130px]">
                <span className="font-semibold">{DAYS[d]}</span>
                <Check name={`closed_${d}`} label="Closed" defaultChecked={r?.closed} />
                <AField label="Opens">
                  <input type="time" name={`opens_${d}`} defaultValue={hhmm(r?.opens_at)} className={inputCls} />
                </AField>
                <AField label="Closes">
                  <input type="time" name={`closes_${d}`} defaultValue={hhmm(r?.closes_at)} className={inputCls} />
                </AField>
                <Check name={`late_${d}`} label="Till late" defaultChecked={r?.closes_late} />
              </div>
            );
          })}
          <div className="pt-5">
            <Btn type="submit">Save opening hours</Btn>
          </div>
        </form>
      </Section>

      <Section id="special" title="Holidays & exceptions" description="Closed days here also block online table requests for that date.">
        {special?.length ? (
          <ul className="mb-6 max-w-[700px] border-t border-ink">
            {special.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-4 border-b border-ink/15 py-2">
                <span>
                  <strong>{s.date}</strong> · {s.closed ? "Closed" : `${hhmm(s.opens_at)}–${hhmm(s.closes_at) || "late"}`} {s.note_en && `· ${s.note_en}`}
                </span>
                <form action={deleteSpecialHours}>
                  <input type="hidden" name="id" value={s.id} />
                  <button className="text-[13px] underline">Remove</button>
                </form>
              </li>
            ))}
          </ul>
        ) : null}
        <form action={addSpecialHours} className="grid max-w-[900px] gap-4 sm:grid-cols-3">
          <AField label="Date">
            <input type="date" name="date" required min={today} className={inputCls} />
          </AField>
          <AField label="Opens (if open)">
            <input type="time" name="opens_at" className={inputCls} />
          </AField>
          <AField label="Closes (if open)">
            <input type="time" name="closes_at" className={inputCls} />
          </AField>
          <AField label="Note: Albanian">
            <input name="note_sq" className={inputCls} />
          </AField>
          <AField label="Note: English">
            <input name="note_en" className={inputCls} />
          </AField>
          <div className="flex items-end gap-4">
            <Check name="closed" label="Closed all day" defaultChecked />
            <Btn type="submit" variant="ghost">
              Add
            </Btn>
          </div>
        </form>
      </Section>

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
          <div className="border-t border-ink">
            {ORDER.map((d) => (
              <div key={d} className="grid items-end gap-3 border-b border-ink/15 py-3 sm:grid-cols-[130px_1fr_1fr_1fr_1fr]">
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
          <ul className="mb-6 max-w-[700px] border-t border-ink">
            {blocked.map((x) => (
              <li key={x.id} className="flex items-center justify-between gap-4 border-b border-ink/15 py-2">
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

      <Section id="content" title="Homepage text" description="Rewrite a line in both languages. Clear both boxes and save to go back to the original.">
        <div className="grid max-w-[980px] gap-0 border-t border-ink">
          {EDITABLE.map(([key, label]) => {
            const c = cs(key);
            return (
              <form key={key} action={saveContentSection} className="grid gap-3 border-b border-ink/15 py-5 md:grid-cols-[180px_1fr_1fr_auto] md:items-start">
                <input type="hidden" name="key" value={key} />
                <span className="pt-2 text-[14px] font-semibold">
                  {label}
                  {c && <span className="block text-[12px] font-normal text-ink/55">edited</span>}
                </span>
                <textarea name="value_sq" rows={2} defaultValue={c?.value_sq ?? ""} placeholder={get(sq, key)} aria-label={`${label}: Albanian`} className={inputCls} />
                <textarea name="value_en" rows={2} defaultValue={c?.value_en ?? ""} placeholder={get(en, key)} aria-label={`${label}: English`} className={inputCls} />
                <Btn type="submit" variant="ghost">
                  Save
                </Btn>
              </form>
            );
          })}
        </div>
      </Section>

      <Section id="qr" title="Menu QR code" description="For the tables. Links to the digital menu on the live website.">
        {hasProductionUrl() ? (
          <div className="flex flex-wrap items-center gap-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/api/menu-qr?locale=sq" alt={`QR code for ${siteUrl()}/sq/menu`} className="h-40 w-40 border border-ink/20" />
            <div className="grid gap-2">
              <p className="font-mono text-[14px]">{siteUrl()}/sq/menu</p>
              <div className="flex flex-wrap gap-3">
                <Link prefetch={false} href="/api/menu-qr?locale=sq&format=png" className="underline">Download PNG (Albanian)</Link>
                <Link prefetch={false} href="/api/menu-qr?locale=sq&format=svg" className="underline">SVG for print</Link>
                <Link prefetch={false} href="/api/menu-qr?locale=en&format=png" className="underline">PNG (English)</Link>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-ink/70">Set NEXT_PUBLIC_SITE_URL to the real domain first (see DEPLOYMENT.md). The QR code is never generated for a preview address.</p>
        )}
      </Section>
    </>
  );
}
