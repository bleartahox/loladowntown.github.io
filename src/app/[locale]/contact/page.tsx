import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LocationSection } from "@/components/home/LocationSection";
import { YellowDoor } from "@/components/brand/Artwork";
import { Sprig } from "@/components/brand/Ornaments";
import { hoursLines } from "@/components/layout/HoursList";
import { getBusiness, getOpeningHours, linkVisibility } from "@/lib/data/public";
import { pageMetadata } from "@/lib/seo";
import type { Locale } from "@/types/content";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/contact", titleKey: "contactTitle", descriptionKey: "contactDescription" });
}

export default async function ContactPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, th, business, hours] = await Promise.all([
    getTranslations("contact"),
    getTranslations("hours"),
    getBusiness(),
    getOpeningHours(),
  ]);
  const ta = await getTranslations("art");
  return (
    <div className="pt-[90px] max-md:pt-[72px] lg:pt-[110px]">
      <div className="wrap grid-12 items-end gap-y-10 pt-10 max-md:gap-y-4 max-md:pt-4">
        <div className="col-span-8 md:col-span-6">
          <p className="t-label flex items-center gap-3">
            <Sprig className="sway h-7 w-7" />
            {t("label")}
          </p>
          <p className="mt-4 max-w-[40ch] font-serif text-[clamp(22px,2vw,30px)] leading-snug max-md:mt-2 max-md:text-[19px]">{t("intro")}</p>
          <p className="mt-2 text-fg-2 short:hidden">{t("social")}</p>
        </div>
        <div data-draw className="col-span-4 max-md:self-center md:col-span-6 lg:col-span-5 lg:col-start-8">
          <YellowDoor className="art-hover h-auto w-full max-w-[520px]" title={ta("door")} />
        </div>
      </div>
      <LocationSection business={business} hours={hoursLines(hours, th as never)} links={linkVisibility(business)} headingLevel="h1" />
    </div>
  );
}
