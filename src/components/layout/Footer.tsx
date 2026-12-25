import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/brand/Logo";
import { Sprig, Star } from "@/components/brand/Ornaments";
import type { BusinessSettings } from "@/types/content";
import type { HoursLine } from "./HoursList";
import { NAV_ITEMS, navHref, type NavHrefs } from "./nav-items";
import { CmsLink } from "@/components/ui/CmsLink";
import { LangSwitch } from "./LangSwitch";
import { directionsUrl } from "@/config/site";

/**
 * Footer: four quiet columns (brand · explore · visit · connect) and a
 * single bottom row. Always rendered in the night palette, so it reads the
 * same in Lola and Lolita mode. External links only appear when configured.
 */
export async function Footer({
  business,
  hours,
  showPhone,
  phoneNeedsVerification,
  showDelivery,
  navHrefs,
}: {
  business: BusinessSettings;
  hours: HoursLine[];
  showPhone: boolean;
  phoneNeedsVerification: boolean;
  showDelivery: boolean;
  navHrefs?: NavHrefs;
}) {
  const t = await getTranslations("footer");
  const tn = await getTranslations("nav");
  const tc = await getTranslations("common");
  const tl = await getTranslations("location");
  const year = new Date().getFullYear();
  const ext = <span className="sr-only"> {tc("opensNewTab")}</span>;

  const label = "t-label mb-5 text-[11px] text-amber";
  const link = "link-u inline-block py-1 short:py-0.5 text-[15px] leading-snug text-cream/90 hover:text-cream";

  return (
    <footer data-site-footer data-mode="night" className="relative bg-[#0e0d0c] text-cream">
      <div className="wrap pb-8 pt-16 max-md:pb-3 max-md:pt-7 short:pt-5 md:pt-20">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 max-md:gap-y-6 short:gap-y-4 md:grid-cols-12 md:gap-x-8">
          {/* BRAND */}
          <div className="col-span-2 min-w-0 md:col-span-12 lg:col-span-4 lg:pr-8">
            <Link href="/" aria-label={`KING lola. ${tn("home")}`} className="inline-block text-cream">
              <Logo className="h-[104px] max-md:h-[64px] short:h-[40px] md:h-[150px]" title="" />
            </Link>
            <p className="mt-6 max-w-[38ch] text-[15px] leading-relaxed text-cream/75 short:hidden max-md:mt-3 max-md:text-[14px] max-md:leading-normal">{t("statement")}</p>
            <p className="mt-4 flex items-center gap-2 t-hand text-[22px] text-lola short:hidden max-md:mt-2 max-md:text-[19px]">
              <Sprig className="h-6 w-6 shrink-0 text-cream/70" />
              {t("signature")}
            </p>
          </div>

          {/* EXPLORE */}
          <nav aria-label={t("explore")} className="col-span-1 min-w-0 md:col-span-4 lg:col-span-2">
            <p className={label}>{t("explore")}</p>
            <ul className="grid gap-1">
              <li>
                <Link href="/" className={link}>
                  {t("home")}
                </Link>
              </li>
              {NAV_ITEMS.filter((i) => i.key !== "findUs").map((item) => (
                <li key={item.href}>
                  <CmsLink href={navHref(item.key, item.href, navHrefs)} className={link}>
                    {tn(item.key)}
                  </CmsLink>
                </li>
              ))}
              <li>
                <CmsLink href={navHref("book", "/reservations", navHrefs)} className={link}>
                  {tn("book")}
                </CmsLink>
              </li>
            </ul>
          </nav>

          {/* VISIT */}
          <div className="col-span-1 min-w-0 md:col-span-4 lg:col-span-3">
            <p className={label}>{t("visit")}</p>
            <address className="text-[15px] not-italic leading-relaxed text-cream/90">
              {business.addressStreet}
              <br />
              {business.addressCity}, {business.addressCountry}
            </address>
            <dl className="mt-4 grid gap-2 text-[15px] leading-snug">
              {hours.map((line) => (
                <div key={line.days}>
                  <dt className="text-[12px] tracking-[0.04em] text-cream/55">{line.days}</dt>
                  <dd className="text-cream/90">{line.time}</dd>
                </div>
              ))}
            </dl>
            <a href={directionsUrl()} target="_blank" rel="noopener noreferrer" className={`${link} mt-3`}>
              {tc("getDirections")}{ext}
            </a>
          </div>

          {/* CONNECT */}
          <div className="col-span-2 min-w-0 md:col-span-4 lg:col-span-3">
            <p className={label}>{t("connect")}</p>
            <ul className="grid gap-1">
              {showPhone && business.phone && (
                <li>
                  <a href={`tel:${business.phone.replace(/\s+/g, "")}`} className={link}>
                    {business.phone}
                  </a>
                  {phoneNeedsVerification && <span className="block text-[11px] text-amber">({tl("verify")})</span>}
                </li>
              )}
              {business.email && (
                <li>
                  <a href={`mailto:${business.email}`} className={link}>
                    {business.email}
                  </a>
                </li>
              )}
              {business.instagramUrl && (
                <li>
                  <a href={business.instagramUrl} target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-2`}>
                    <InstagramGlyph />
                    {business.instagramHandle}
                    {ext}
                  </a>
                </li>
              )}
              {showDelivery && business.deliveryUrl && (
                <li>
                  <a href={business.deliveryUrl} target="_blank" rel="noopener noreferrer" className={link}>
                    {tc("orderWolt")}{ext}
                  </a>
                </li>
              )}
              <li className="mt-3">
                <CmsLink href={navHref("book", "/reservations", navHrefs)} className="btn btn-sm">
                  {tn("book")}
                </CmsLink>
              </li>
            </ul>
          </div>
        </div>

        {/* BOTTOM ROW */}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 text-[12.5px] text-cream/60 max-md:mt-6 max-md:gap-y-2 short:mt-3 md:mt-16">
          <p className="flex items-center gap-2">
            <Star className="h-3 w-3 text-lola" />
            {t("rights", { year: String(year) })}
          </p>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link href="/privacy" className="link-u py-1">
              {tn("privacy")}
            </Link>
            <LangSwitch />
            <a href="#top" className="link-u py-1">
              {tn("backToTop")}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

/** Small outlined Instagram glyph, drawn to match the footer's line weight. */
function InstagramGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[15px] w-[15px] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}
