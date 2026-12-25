import { getLocale, getTranslations } from "next-intl/server";
import { CmsLink } from "@/components/ui/CmsLink";
import { getCms } from "@/lib/cms/public";
import { EventShowcase } from "@/components/events/EventShowcase";
import { toShowcase } from "@/components/events/event-view";
import { Arrow } from "@/components/ui/Eyebrow";
import type { Locale, LolaEvent } from "@/types/content";

export function EventsEmpty({ handle, url, a, b }: { handle: string; url: string; a: string; b: string }) {
  return (
    <div className="relative py-16 text-center">
      <span aria-hidden="true" className="burst absolute left-[8%] top-1/2 hidden h-28 w-28 -translate-y-1/2 bg-poster-yellow md:block" />
      <p className="italic-display text-[clamp(36px,5vw,76px)] leading-none tracking-[-0.03em]">{a}</p>
      <p className="mt-5 text-[18px]">
        {b.split(handle)[0]}
        <a href={url} target="_blank" rel="noopener noreferrer" className="link-u font-semibold text-accent-text">
          {handle}
        </a>
        {b.split(handle)[1] ?? ""}
      </p>
    </div>
  );
}

/** What's on? The poster language: electric blue, yellow bursts, Bodoni italics. */
export async function EventsSection({ events, isDemo, instagram }: { events: LolaEvent[]; isDemo: boolean; instagram: { handle: string; url: string } }) {
  const t = await getTranslations("events");
  const th = await getTranslations("homeEvents");
  const tc = await getTranslations("common");
  const locale = (await getLocale()) as Locale;
  const cms = await getCms(locale);
  const showcase = await toShowcase(events.slice(0, 4), locale);

  return (
    <section aria-labelledby="events-title" className="scheme-event section-pad relative overflow-hidden bg-bg text-fg">
      {/* oversized repeated typography */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-[5%] top-8 select-none whitespace-nowrap text-[clamp(120px,20vw,340px)] leading-none">
        <span aria-hidden="true" className="italic-display text-transparent [-webkit-text-stroke:1px_var(--color-border-soft)]">on? on? on?</span>
      </div>
      <div className="wrap relative">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-8 max-md:mb-5 max-md:gap-3 short:mb-3 lg:mb-12">
          <h2 id="events-title" data-reveal className="italic-display text-[clamp(72px,13vw,220px)] leading-[0.8] max-md:text-[clamp(52px,15vw,64px)] tracking-[-0.045em]">
            {th("titleA")}
            <br />
            <span className="relative ml-[0.6em] inline-block">
              {th("titleB")}
              <span aria-hidden="true" className="t-hand absolute -right-4 -top-2 translate-x-full -rotate-[10deg] whitespace-nowrap bg-poster-yellow px-2 text-[clamp(20px,2vw,30px)] not-italic text-poster-black">
                {th("live")}
              </span>
            </span>
          </h2>
          <p className="t-body-lg max-w-[30ch] text-fg-2">{th("intro")}</p>
        </div>

        {showcase.length > 0 ? (
          <>
            <EventShowcase events={showcase} labels={{ upcoming: t("listLabel"), details: t("details"), book: t("book"), demo: tc("demoBadge") }} />
            {isDemo && <p className="mt-6 text-[13px] text-fg-2">{t("demoNote")}</p>}
          </>
        ) : (
          <EventsEmpty handle={instagram.handle} url={instagram.url} a={t("emptyA")} b={t("emptyB", { handle: instagram.handle })} />
        )}

        <div className="mt-10 flex justify-end max-md:mt-4 short:mt-2">
          <CmsLink href={cms.href("home.events.cta", "/events")} className="link-arrow">
            {th("allEvents")} <Arrow />
          </CmsLink>
        </div>
      </div>
    </section>
  );
}
