import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CmsLink } from "@/components/ui/CmsLink";
import { getCms } from "@/lib/cms/public";
import { Photo } from "@/components/ui/Photo";
import { Arrow, Eyebrow } from "@/components/ui/Eyebrow";
import { MartiniOlive, OliveBranch, Seashell } from "@/components/brand/Illustrations";
import { BarArch, EspressoSun } from "@/components/brand/Artwork";
import { DuskMuse } from "@/components/brand/DuskMuse";
import { isDemoMode } from "@/lib/env";
import { pageMetadata } from "@/lib/seo";
import type { Locale } from "@/types/content";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/about", titleKey: "aboutTitle", descriptionKey: "aboutDescription" });
}

export default async function AboutPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("about");
  const ta = await getTranslations("art");
  const tc = await getTranslations("common");
  const placeholder = isDemoMode() ? tc("photoPlaceholder") : undefined;
  const details = t.raw("details") as string[];
  const cms = await getCms(locale);

  return (
    <>
      {/* 1 · First screen: fits one viewport, header included */}
      <section className="place-hero wrap grid-12 content-center items-center gap-x-6 gap-y-6">
        <div className="relative col-span-12 lg:col-span-6">
          <Eyebrow>{t("label")}</Eyebrow>
          <h1 className="place-title t-hero place-gap relative max-w-[12ch]">
            {t("titleA")}
            <br />
            <em className="italic-display text-[0.8em]">{t("titleB")}</em>
          </h1>
          <p className="place-lead place-gap max-w-[40ch] font-serif leading-snug">{t("lead")}</p>
          <div className="place-gap flex flex-wrap items-center gap-x-7 gap-y-3">
            <CmsLink href={cms.href("about.hero.cta", "/reservations")} className="btn">
              {t("cta")} <Arrow />
            </CmsLink>
            <CmsLink href={cms.href("about.hero.findUs", "/contact")} className="link-arrow">
              {t("findUs")} <Arrow />
            </CmsLink>
          </div>
          <div data-draw className="absolute -top-3 right-0 w-[78px] sm:w-[96px] lg:hidden">
            <EspressoSun className="h-auto w-full" />
          </div>
        </div>
        <div className="col-span-12 flex items-end justify-end gap-[clamp(12px,2vw,32px)] lg:col-span-6">
          <div data-draw className="hidden w-[clamp(120px,11vw,190px)] shrink-0 pb-[4%] lg:block">
            <EspressoSun className="h-auto w-full" />
          </div>
          <div className="place-photo w-full min-w-0 lg:w-auto" data-reveal="mask">
            <Photo className="h-full w-full" src={cms.src("about.hero.photo")} art="door-day" alt={cms.alt("about.hero.photo") ?? t("titleB")} priority placeholderLabel={placeholder} sizes="(min-width:1024px) 40vw, 100vw" />
          </div>
        </div>
      </section>

      {/* 2 · Lola by day */}
      <section className="wrap grid-12 gap-y-10 pb-[clamp(24px,5vh,64px)] pt-[clamp(56px,10vh,120px)]">
        <div className="col-span-12 md:col-span-7" data-reveal="mask">
          <Photo eager className="aspect-[5/4]" src={cms.src("about.day.photo")} art="arch-day" alt={cms.alt("about.day.photo") ?? t("dayTitle")} placeholderLabel={placeholder} sizes="(min-width:768px) 58vw, 100vw" />
        </div>
        <div className="col-span-12 self-end md:col-span-4 md:col-start-9">
          <h2 className="t-title">{t("dayTitle")}</h2>
          <p className="t-body-lg mt-4 text-fg-2">{t("dayBody")}</p>
        </div>
      </section>

      {/* 3 · Golden hour: the day dissolves into Lolita (no seams; see globals.css DUSK) */}
      <div className="dusk-band grain">
        <div className="wrap relative grid h-full grid-cols-12 items-center">
          <p className="dusk-note t-hand col-span-5 -rotate-[5deg] text-[clamp(26px,3.4vw,48px)] md:col-span-4 md:col-start-2">
            {t("duskNote")}
            <span aria-hidden="true" className="ml-2 inline-block translate-y-1">↓</span>
          </p>
          <div className="col-span-7 flex h-full min-w-0 items-center justify-center py-[clamp(24px,7svh,72px)] md:col-span-5 md:col-start-7">
            <DuskMuse className="h-full max-h-full w-auto max-w-full" dayTitle={ta("lola")} nightTitle={ta("lolita")} />
          </div>
        </div>
      </div>

      {/* 4 · Lolita by night */}
      <section data-mode="night" className="bg-[#0e0d0c] text-fg">
        <div className="wrap grid-12 gap-y-12 pb-24 pt-[clamp(32px,6vh,72px)] max-md:gap-y-6 max-md:pb-10">
          <div className="col-span-12 self-center md:col-span-4">
            <h2 className="italic-display text-[clamp(40px,4.4vw,72px)] leading-none text-amber">{t("nightTitle")}</h2>
            <p className="t-body-lg mt-6 text-fg-2 max-md:mt-3">{t("nightBody")}</p>
            <div data-draw className="mt-10 w-[170px] max-md:hidden lg:w-[210px]">
              <BarArch className="h-auto w-full" />
            </div>
          </div>
          <div className="col-span-12 md:col-span-6 md:col-start-7">
            <div className="arch" data-reveal="arch">
              <Photo className="aspect-[3/4]" src={cms.src("about.night.photo")} art="arch-night" alt={cms.alt("about.night.photo") ?? t("nightTitle")} placeholderLabel={placeholder} sizes="(min-width:768px) 50vw, 100vw" parallax />
            </div>
          </div>
        </div>
      </section>

      <section className="scheme-blush bg-bg text-fg">
        <div className="wrap grid-12 gap-y-10 py-24 max-md:gap-y-4 max-md:py-10">
          <div className="col-span-12 md:col-span-5 md:row-start-1">
            <h2 className="t-title">{t("detailsTitle")}</h2>
            <div className="mt-8 flex gap-6 max-md:mt-3 max-md:gap-4 max-md:[&_svg]:h-10 max-md:[&_svg]:w-10" data-draw>
              <OliveBranch className="h-16 w-16" />
              <Seashell className="h-16 w-16" />
              <MartiniOlive className="h-16 w-16" />
            </div>
          </div>
          <ol className="col-span-12 md:col-span-6 md:col-start-7 md:row-start-2 md:self-center">
            {details.map((d) => (
              <li key={d} className="flex gap-6 py-5 font-serif text-[clamp(20px,1.8vw,26px)] max-md:py-2.5 max-md:text-[17px]">
                {d}
              </li>
            ))}
          </ol>
          <div className="col-span-12 grid-12 mt-6 max-md:mt-2 max-md:items-end md:contents">
            <div className="col-span-6 md:col-span-5 md:row-start-2 md:self-start" data-reveal>
              <Photo className="aspect-square" src={cms.src("about.details.photo")} art="mosaic" alt={cms.alt("about.details.photo") ?? details[3] ?? ""} placeholderLabel={placeholder} sizes="40vw" />
            </div>
            <div className="col-span-6 mt-8 self-end max-md:mt-0 md:col-span-6 md:col-start-7 md:row-start-3 md:mt-0 md:self-start">
              <CmsLink href={cms.href("about.details.cta", "/reservations")} className="btn">
                {t("finalCta")} <Arrow />
              </CmsLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
