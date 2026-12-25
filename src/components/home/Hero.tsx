import { getTranslations } from "next-intl/server";
import { CmsLink } from "@/components/ui/CmsLink";
import { getCms } from "@/lib/cms/public";
import { Photo } from "@/components/ui/Photo";
import { Stamp } from "@/components/brand/Stamp";
import { HandArrow } from "@/components/brand/Illustrations";
import { Arrow } from "@/components/ui/Eyebrow";
import type { HoursLine } from "@/components/layout/HoursList";

/**
 * The signature hero: Lola by day ⇄ Lolita by night. Both states are
 * rendered on the server and crossfaded with CSS, so the right state
 * shows before hydration and the page never reloads.
 */
export async function Hero({
  heroDay,
  heroNight,
  placeholder,
}: {
  /** No longer shown in the hero (the bottom strip was removed); kept so callers stay valid. */
  hours?: HoursLine[];
  heroDay: string | null;
  heroNight: string | null;
  placeholder?: string;
}) {
  const t = await getTranslations("hero");
  const cms = await getCms();
  const day = cms.image("home.hero.day");
  const night = cms.image("home.hero.night");

  return (
    <section id="hero" aria-labelledby="hero-title" className="hero relative isolate overflow-hidden">
      {/* MEDIA */}
      <div className="hero-media">
        <div className="hero-frame">
          <div className="swap swap-fade h-full">
            <Photo
              className="swap-day h-full"
              src={day.src ?? heroDay}
              art="arch-day"
              alt={day.alt ?? ""}
              priority
              sizes="(min-width:1024px) 52vw, 100vw"
              placeholderLabel={placeholder}
            />
            <Photo
              className="swap-night h-full"
              src={night.src ?? heroNight}
              art="arch-night"
              alt={night.alt ?? ""}
              sizes="(min-width:1024px) 52vw, 100vw"
              placeholderLabel={placeholder}
            />
          </div>
          <div className="hero-fade" aria-hidden="true" />
        </div>
        <Stamp text={t("stamp")} className="hero-stamp" />
      </div>

      {/* TEXT */}
      <div className="wrap relative z-10 grid grid-cols-12">
        <div className="hero-copy col-span-12 flex flex-col lg:col-span-6">
          <h1 id="hero-title">
            <span className="sr-only">{t("h1")}</span>
            <span aria-hidden="true" className="swap">
              <span className="swap-day hero-in hero-rise block" style={{ ["--d" as string]: "80ms" }}>
                <span className="hero-word-day block">{t("dayWord")}</span>
                <span className="hero-tail-day block">{t("dayTail")}</span>
              </span>
              <span className="swap-night block">
                <span className="hero-word-night block">{t("nightWord")}</span>
                <span className="hero-tail-night block">{t("nightTail")}</span>
              </span>
            </span>
          </h1>

          <div className="hero-in mt-6 lg:mt-10" style={{ ["--d" as string]: "200ms" }}>
            <div className="swap">
              <p className="swap-day font-serif text-[clamp(22px,2.3vw,34px)] leading-[1.12]">
                {t("dayLine1")}
                <br />
                <em>{t("dayLine2")}</em>
              </p>
              <p className="swap-night font-serif text-[clamp(22px,2.3vw,34px)] leading-[1.12]">
                {t("nightLine1")}
                <br />
                <em className="text-amber">{t("nightLine2")}</em>
              </p>
            </div>

            <div className="swap mt-7 lg:mt-9">
              <div className="swap-day relative flex flex-wrap items-center gap-x-7 gap-y-4 lg:w-fit">
                <CmsLink href={cms.href("home.hero.dayCta", "/menu")} className="btn">
                  {t("dayCta")} <Arrow />
                </CmsLink>
                <CmsLink href={cms.href("home.hero.dayCta2", "/reservations")} className="link-arrow">
                  {t("dayCta2")} <Arrow />
                </CmsLink>
                {/* Day note sits in the gap beside the buttons, clear of the photo */}
                <div className="hero-note-day pointer-events-none hidden lg:block" aria-hidden="true">
                  <span className="t-hand block text-[34px]">{t("dayNote")}</span>
                  <HandArrow className="ml-24 mt-1 h-10 w-24" />
                </div>
              </div>
              <div className="swap-night flex flex-wrap items-center gap-x-7 gap-y-4">
                <CmsLink href={cms.href("home.hero.nightCta", "/menu?c=cocktails")} className="btn">
                  {t("nightCta")} <Arrow />
                </CmsLink>
                <CmsLink href={cms.href("home.hero.nightCta2", "/events")} className="link-arrow">
                  {t("nightCta2")} <Arrow />
                </CmsLink>
              </div>
            </div>
          </div>

          <div className="hero-note only-night pointer-events-none hidden lg:block" aria-hidden="true">
            <span className="t-hand block text-[34px] text-lola">{t("nightNote")}</span>
            <HandArrow className="ml-24 mt-1 h-10 w-24" />
          </div>
        </div>
      </div>

      <style>{`
        .hero{min-height:max(640px,100svh);display:flex;flex-direction:column;padding-top:68px}
        .hero > .wrap{flex:1}
        .hero-copy{justify-content:flex-start;padding-top:14px}
        .hero-media{position:relative;height:clamp(300px,52svh,520px);margin:18px clamp(20px,6vw,112px) 0;order:2}
        .hero-frame{position:absolute;inset:0;overflow:hidden;transition:clip-path 950ms var(--ease-lola)}
        [data-mode="day"] .hero-frame,:root:not([data-mode]) .hero-frame{clip-path:inset(0 round 999px 999px 0 0 / 46% 46% 0 0)}
        [data-mode="night"] .hero-frame{clip-path:inset(0 round 0)}
        .hero-fade{position:absolute;inset:0;background:linear-gradient(180deg,transparent 55%,rgb(17 17 16 / .55));opacity:0;transition:opacity 900ms}
        [data-mode="night"] .hero-fade{opacity:1}
        .hero-stamp{position:absolute;right:-6px;top:-22px;width:96px;font-size:18px;z-index:3}
        .hero > .wrap{order:1;flex:0 0 auto}
        .hero-word-day{font-family:var(--font-serif);font-size:clamp(104px,30vw,150px);line-height:.78;letter-spacing:-.035em}
        .hero-tail-day{font-family:var(--font-display);font-style:italic;font-weight:800;font-size:clamp(40px,11vw,64px);line-height:.9;letter-spacing:-.02em;margin-left:.9em;margin-top:-.08em}
        .hero-word-night{font-family:var(--font-display);font-style:italic;font-weight:800;font-size:clamp(78px,22vw,118px);line-height:.84;letter-spacing:-.04em}
        .hero-tail-night{font-family:var(--font-serif);font-style:italic;font-size:clamp(40px,11vw,64px);line-height:.95;color:var(--color-amber);margin-left:1.4em}
        .scroll-line{position:relative;width:1px;height:34px;background:var(--color-border-soft);overflow:hidden}
        .scroll-line::after{content:"";position:absolute;left:0;top:-40%;width:1px;height:40%;background:currentColor;animation:scroll-cue 2.4s var(--ease-lola) infinite}
        @keyframes scroll-cue{to{top:100%}}
        .hero-in{animation:hero-in 900ms var(--ease-out-lola) both;animation-delay:calc(var(--d,0ms) + 150ms)}
        html.intro-play .hero-in{animation-delay:calc(var(--d,0ms) + 900ms)}
        @keyframes hero-in{from{opacity:0;transform:translateY(22px)}}
        .hero-rise{animation-name:hero-rise}
        @keyframes hero-rise{from{transform:translateY(28px)}}
        @media (max-width:767.98px){
          .hero{min-height:0;height:100svh}
          .hero-copy{padding-top:10px}
          .hero-copy h1{margin-top:10px}
          .hero-copy > .hero-in{margin-top:12px}
          /* Photo fills the rest of the screen, inset with breathing room like on desktop */
          .hero-media{flex:1 1 0;min-height:0;height:auto;margin:20px clamp(32px,10vw,64px) clamp(28px,6svh,56px)}
          .hero-frame .frame{max-height:none}
          .hero-stamp{width:76px;font-size:15px;top:-16px}
          .hero-word-day{font-size:clamp(72px,21vw,104px)}
          .hero-tail-day{font-size:clamp(30px,8.4vw,44px)}
          .hero-word-night{font-size:clamp(56px,16vw,84px)}
          .hero-tail-night{font-size:clamp(30px,8.4vw,44px)}
          .hero-copy .font-serif{font-size:19px}
          .hero-copy .swap.mt-7{margin-top:14px}
        }
        @media (min-width:1024px) and (max-width:1239.98px){
          .hero-note-day{display:none}
        }
        @media (min-width:1240px) and (max-width:1365.98px){
          .hero-note-day .t-hand{font-size:26px}
          .hero-note-day svg{margin-left:4rem;width:4.5rem}
        }
        @media (min-width:1024px){
          .hero{display:block;padding-top:76px;--hero-bottom:clamp(48px,7svh,80px)}
          .hero > .wrap{min-height:calc(max(700px,100svh) - 76px)}
          .hero-copy{justify-content:flex-end;padding-top:24px;padding-bottom:var(--hero-bottom)}
          .hero-media{position:absolute;margin:0;top:0;right:0;bottom:0;width:52%;height:auto}
          [data-mode="day"] .hero-frame,:root:not([data-mode]) .hero-frame{clip-path:inset(96px 2.5vw var(--hero-bottom) 1vw round 24.25vw 24.25vw 0 0)}
          [data-mode="night"] .hero-frame{clip-path:inset(0 0 0 0 round 0 0 0 0)}
          .hero-fade{background:linear-gradient(90deg,#111110 0%,rgb(17 17 16 / .55) 22%,transparent 55%),linear-gradient(0deg,rgb(17 17 16 / .85),transparent 30%)}
          .hero-stamp{right:auto;left:calc(1vw - 58px);top:150px;width:124px;font-size:22px}
          [data-mode="night"] .hero-stamp{left:-40px;top:auto;bottom:140px}
          .hero-stamp{transition:left 900ms var(--ease-lola),top 900ms var(--ease-lola),bottom 900ms var(--ease-lola)}
          .hero-word-day{font-size:clamp(150px,17vw,300px)}
          .hero-tail-day{font-size:clamp(58px,6.2vw,108px);margin-left:1.55em}
          .hero-word-night{font-size:clamp(120px,12.6vw,230px)}
          .hero-tail-night{font-size:clamp(58px,6.2vw,108px);margin-left:2.2em}
          .hero-note{position:absolute;left:44%;bottom:236px;transform:rotate(-5deg)}
          .hero-note-day{position:absolute;left:100%;top:50%;margin-left:clamp(28px,3.4vw,72px);transform:translateY(-58%) rotate(-5deg);white-space:nowrap}
        }
      `}</style>
    </section>
  );
}
