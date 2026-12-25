import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LocationSection } from "@/components/home/LocationSection";
import { ContactForm } from "@/components/contact/ContactForm";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { YellowDoor } from "@/components/brand/Artwork";
import { Sprig } from "@/components/brand/Ornaments";
import { hoursLines } from "@/components/layout/HoursList";
import { getBusiness, getOpeningHours, linkVisibility } from "@/lib/data/public";
import { getCms } from "@/lib/cms/public";
import { Photo } from "@/components/ui/Photo";
import { hasServiceRole } from "@/lib/env";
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
  const tf = await getTranslations("contactForm");
  const door = (await getCms(locale)).image("contact.images.door");
  return (
    <div className="pt-[90px] max-md:pt-[72px] lg:pt-[110px]">
      <div className="wrap grid-12 items-center gap-y-10 pt-10 max-md:gap-y-4 max-md:pt-4">
        <div className="col-span-8 md:col-span-6">
          <p className="t-label flex items-center gap-3">
            <Sprig className="sway h-7 w-7" />
            {t("label")}
          </p>
          <p className="mt-4 max-w-[40ch] font-serif text-[clamp(22px,2vw,30px)] leading-snug max-md:mt-2 max-md:text-[19px]">{t("intro")}</p>
          <p className="mt-2 text-fg-2 short:hidden">{t("social")}</p>
        </div>
        <div data-draw className="col-span-4 max-md:self-center md:col-span-6 lg:col-span-5 lg:col-start-8">
          {door.src ? (
            <Photo className="aspect-[4/5] w-full max-w-[520px]" src={door.src} alt={door.alt ?? ta("door")} sizes="(min-width:768px) 40vw, 33vw" />
          ) : (
            <YellowDoor className="art-hover h-auto w-full max-w-[520px]" title={ta("door")} />
          )}
        </div>
      </div>
      <LocationSection business={business} hours={hoursLines(hours, th as never)} links={linkVisibility(business)} headingLevel="h1" />
      <section aria-labelledby="contact-form-title" className="section-pad border-t border-line-soft">
        <div className="wrap grid-12 gap-y-10 max-md:gap-y-6">
          <div className="col-span-12 md:col-span-5 lg:col-span-4">
            <Eyebrow className="mb-6 max-md:mb-3">{tf("label")}</Eyebrow>
            <h2 id="contact-form-title" className="font-serif text-[clamp(32px,3.4vw,52px)] leading-[1.02] tracking-[-0.01em]">
              {tf("title")}
            </h2>
            <p className="mt-5 max-w-[36ch] text-fg-2 max-md:mt-3">{tf("intro")}</p>
          </div>
          <div className="col-span-12 md:col-span-7 lg:col-span-7 lg:col-start-6">
            <ContactForm enabled={hasServiceRole()} />
          </div>
        </div>
      </section>
    </div>
  );
}
