import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getBusiness, getUpcomingEvents } from "@/lib/data/public";
import { EventShowcase } from "@/components/events/EventShowcase";
import { toShowcase } from "@/components/events/event-view";
import { EventsEmpty } from "@/components/home/EventsSection";
import { NightPoster } from "@/components/brand/Artwork";
import { pageMetadata } from "@/lib/seo";
import type { Locale } from "@/types/content";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/events", titleKey: "eventsTitle", descriptionKey: "eventsDescription" });
}

export default async function EventsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, tc, ta, events, business] = await Promise.all([
    getTranslations("events"),
    getTranslations("common"),
    getTranslations("art"),
    getUpcomingEvents(),
    getBusiness(),
  ]);
  const showcase = await toShowcase(events.upcoming, locale);

  return (
    <div className="scheme-event min-h-screen bg-bg text-fg">
      <div className="wrap pb-32 pt-[120px] max-md:pb-14 max-md:pt-[88px] lg:pt-[150px]">
        <header className="mb-16 flex flex-wrap items-end justify-between gap-8 max-md:mb-6 max-md:gap-4">
          <h1 className="italic-display text-[clamp(72px,14vw,240px)] max-md:text-[clamp(54px,16vw,66px)] leading-[0.8] tracking-[-0.045em]">
            {t("titleA")}
            <br />
            <span className="ml-[0.6em]">{t("titleB")}</span>
          </h1>
          <div className="flex max-w-[420px] items-end gap-6">
            <p className="t-body-lg max-w-[30ch] text-fg-2">{t("intro")}</p>
            <div data-draw className="w-[130px] shrink-0 -rotate-3 max-md:w-[96px] sm:w-[170px] lg:w-[200px]">
              <NightPoster className="art-hover h-auto w-full shadow-[6px_6px_0_0_rgb(0_0_0/0.18)]" title={ta("poster")} />
            </div>
          </div>
        </header>
        {showcase.length ? (
          <>
            <EventShowcase events={showcase} labels={{ upcoming: t("listLabel"), details: t("details"), book: t("book"), demo: tc("demoBadge") }} />
            {events.isDemo && <p className="mt-6 text-[13px] text-fg-2">{t("demoNote")}</p>}
          </>
        ) : (
          <EventsEmpty handle={business.instagramHandle} url={business.instagramUrl} a={t("emptyA")} b={t("emptyB", { handle: business.instagramHandle })} />
        )}
      </div>
    </div>
  );
}
