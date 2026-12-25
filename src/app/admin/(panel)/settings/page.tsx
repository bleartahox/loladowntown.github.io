import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { AField, Btn, Check, Flash, PageTitle, Section, inputCls } from "@/components/admin/ui";
import {
  addSpecialHours,
  deleteSpecialHours,
  saveBusiness,
  saveOpeningHours,
} from "../../actions";
import { hasProductionUrl, siteUrl } from "@/lib/env";
import { Breadcrumbs } from "@/components/admin/cms/Status";
import { todayLocal } from "@/lib/time";

export const metadata = { title: "Business information" };

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const ORDER = [1, 2, 3, 4, 5, 6, 0];

export default async function SettingsAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams;
  const { db } = await requireAdmin();
  const today = todayLocal();
  const [{ data: b }, { data: hours }, { data: special }] = await Promise.all([
    db.from("business_settings").select("*").eq("id", 1).maybeSingle(),
    db.from("opening_hours").select("*"),
    db.from("special_opening_hours").select("*").gte("date", today).order("date"),
  ]);
  const h = (d: number) => hours?.find((x) => x.weekday === d);
  const hhmm = (t: string | null | undefined) => (t ? String(t).slice(0, 5) : "");

  return (
    <>
      <Breadcrumbs items={[{ label: "Global settings", href: "/admin/content/global" }, { label: "Business information" }]} />
      <PageTitle title="Business information">Address, phone, email, opening hours, map and delivery links. Shared by every page; changes appear on the website within a few minutes.</PageTitle>
      <Flash ok={sp.ok} error={sp.error} />
      <nav aria-label="Settings sections" className="mb-8 flex flex-wrap gap-x-5 gap-y-2 text-[14px] font-semibold underline">
        <a href="#business">Business</a>
        <a href="#hours">Opening hours</a>
        <a href="#special">Holidays</a>
        <Link href="/admin/settings/booking">Booking rules</Link>
        <Link href="/admin/settings/social">Social media</Link>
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
          <AField label="Delivery link (Wolt)">
            <input name="delivery_url" type="url" defaultValue={b?.delivery_url ?? ""} className={inputCls} />
          </AField>
          <div className="self-end">
            <Check name="delivery_verified" label="Delivery link verified by the owner" defaultChecked={b?.delivery_verified} />
          </div>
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
              <div key={d} className="grid grid-cols-2 items-center gap-3 border-b border-transparent py-3 sm:grid-cols-[130px_110px_1fr_1fr_130px]">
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
          <ul className="mb-6 max-w-[700px] border-t border-transparent">
            {special.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-4 border-b border-transparent py-2">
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
