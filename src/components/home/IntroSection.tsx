import { getTranslations } from "next-intl/server";
import { CmsLink } from "@/components/ui/CmsLink";
import { getCms } from "@/lib/cms/public";
import { MartiniOlive, OliveBranch, Seashell } from "@/components/brand/Illustrations";
import { Arrow } from "@/components/ui/Eyebrow";
import { Star } from "@/components/brand/Ornaments";

/** Blush printed-invitation section: "Somewhere between day and night." */
export async function IntroSection() {
  const t = await getTranslations("intro");
  const cms = await getCms();
  const tags = t("tags").split("·").map((s) => s.trim()).filter(Boolean);
  const icons = [
    { Icon: OliveBranch, label: t("olive") },
    { Icon: Seashell, label: t("shell") },
    { Icon: MartiniOlive, label: t("martini") },
  ];

  return (
    <section id="intro" aria-labelledby="intro-title" className="scheme-blush grain relative bg-bg text-fg">
      <div className="wrap py-[clamp(72px,10vw,160px)] short:py-6 md:py-[clamp(64px,7vw,112px)]">
        <div className="relative mx-auto max-w-[1080px] border border-line px-5 py-14 short:py-7 sm:px-10 md:py-14">
          <span aria-hidden="true" className="absolute inset-[6px] border border-line-soft" />
          <div className="relative flex flex-col items-center text-center">
            <ul data-draw className="flex items-stretch justify-center" aria-label={t("tags")}>
              {icons.map(({ Icon, label }, i) => (
                <li key={label} className={`flex items-center px-5 sm:px-10 ${i > 0 ? "border-l border-line" : ""}`} style={{ ["--delay" as string]: `${150 + i * 180}ms` }}>
                  <Icon className="h-16 w-16 short:h-12 short:w-12 sm:h-24 sm:w-24" strokeWidth={1.2} title={label} />
                </li>
              ))}
            </ul>
            <p className="t-serif-caps mt-8 short:mt-4">
              {tags.map((tag, i) => (
                <span key={i}>
                  {i > 0 && <span className="mx-3 opacity-50">·</span>}
                  {tag}
                </span>
              ))}
            </p>
            <Star className="twinkle my-9 h-5 w-5 text-lola short:my-4" />
            <h2 id="intro-title" data-reveal className="t-editorial max-w-[14ch]">
              {t("titleA")} <em className="block">{t("titleB")}</em>
            </h2>
            <p data-reveal style={{ ["--delay" as string]: "120ms" }} className="t-body-lg mt-8 max-w-[52ch] text-fg-2 short:mt-3">
              {t("body")}
            </p>
            <CmsLink href={cms.href("home.intro.cta", "/about")} className="link-arrow mt-10 short:mt-5">
              {t("cta")} <Arrow />
            </CmsLink>
          </div>
        </div>
      </div>
    </section>
  );
}
