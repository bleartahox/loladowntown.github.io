import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { StreetMap } from "@/components/brand/Illustrations";
import { HoursList, type HoursLine } from "@/components/layout/HoursList";
import { Arrow } from "@/components/ui/Eyebrow";
import { directionsUrl } from "@/config/site";
import type { BusinessSettings } from "@/types/content";

export async function LocationSection({
  business,
  hours,
  links,
  headingLevel = "h2",
}: {
  business: BusinessSettings;
  hours: HoursLine[];
  links: { phone: boolean; phoneNeedsVerification: boolean; delivery: boolean; deliveryNeedsVerification: boolean };
  headingLevel?: "h1" | "h2";
}) {
  const t = await getTranslations("location");
  const tc = await getTranslations("common");
  const tn = await getTranslations("nav");
  const th = await getTranslations("hours");
  const H = headingLevel;
  // On the Find Us page (h1) phones get a one-screen layout: the door drawing above already illustrates the way in
  const findUs = headingLevel === "h1";

  return (
    <section aria-labelledby="location-title" className={`section-pad relative bg-bg text-fg ${findUs ? "max-md:pt-5 short:pt-3" : ""}`}>
      <div className="wrap grid-12 gap-y-10 max-md:gap-y-6">
        <div className="col-span-12 lg:col-span-6">
          <H id="location-title" className="t-editorial" data-reveal>
            {t("titleA")}
            <br />
            <em className="relative inline-block">
              {t("titleB")}
              <span aria-hidden="true" className="absolute -bottom-2 left-0 h-[6px] w-full bg-lola" />
            </em>
          </H>

          <div className="mt-10 grid gap-10 max-md:mt-5 max-md:grid-cols-2 max-md:gap-4 sm:grid-cols-2">
            <div>
              <p className="t-label mb-4 text-fg-2 max-md:mb-2">{t("address")}</p>
              <address className="font-serif text-[24px] not-italic leading-snug max-md:text-[17px]">
                {business.name}
                <br />
                {business.addressStreet}
                <br />
                {business.addressCity}, {business.addressCountry}
              </address>
              <p className={`t-label mb-3 mt-8 text-fg-2 max-md:mb-1 max-md:mt-4 ${findUs ? "short:hidden" : ""}`}>{t("instagram")}</p>
              <a href={business.instagramUrl} target="_blank" rel="noopener noreferrer" className={`link-u font-serif text-[24px] max-md:text-[17px] ${findUs ? "short:hidden" : ""}`}>
                {business.instagramHandle}
              </a>
              {links.phone && business.phone && (
                <>
                  <p className="t-label mb-3 mt-8 text-fg-2 max-md:mb-1 max-md:mt-4">{t("contact")}</p>
                  <a href={`tel:${business.phone.replace(/\s+/g, "")}`} className="link-u font-serif text-[24px] max-md:text-[17px]">
                    {business.phone}
                  </a>
                  {links.phoneNeedsVerification && <p className="mt-1 text-[12px] text-fg-2">{t("verify")}</p>}
                </>
              )}
            </div>
            <div>
              <p className="t-label mb-4 text-fg-2 max-md:mb-2">{th("title")}</p>
              <HoursList lines={hours} />
            </div>
          </div>

          <div className="mt-12 flex flex-wrap gap-3 max-md:mt-5 max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:[&>a]:justify-center max-md:[&>a]:px-2 max-md:[&>a]:text-center max-md:[&>a]:text-[11px]">
            <a href={directionsUrl()} target="_blank" rel="noopener noreferrer" className="btn">
              {tc("getDirections")} <Arrow />
              <span className="sr-only">{tc("opensNewTab")}</span>
            </a>
            <Link href="/reservations" className="btn btn-ghost">
              {tn("book")} <Arrow />
            </Link>
            {links.phone && business.phone && (
              <a href={`tel:${business.phone.replace(/\s+/g, "")}`} className="btn btn-ghost">
                {tc("call")} <Arrow />
              </a>
            )}
            {links.delivery && business.deliveryUrl && (
              <a href={business.deliveryUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                {tc("orderWolt")} <Arrow />
              </a>
            )}
          </div>
        </div>

        <figure className={`col-span-12 short:hidden lg:col-span-5 lg:col-start-8 ${findUs ? "max-md:hidden" : ""}`}>
          <div className="relative border border-line p-6 max-md:mx-auto max-md:max-w-[64%] max-md:p-3" data-draw>
            <StreetMap className="h-auto w-full" />
            <span className="t-hand absolute right-[16%] top-[22%] -rotate-6 text-[28px] max-md:text-[20px]">{t("mapLabel")}</span>
          </div>
          <figcaption className="mt-3 text-[13px] text-fg-2 max-md:mt-2 max-md:text-center max-md:text-[12px]">{t("mapNote")}</figcaption>
        </figure>
      </div>
    </section>
  );
}
