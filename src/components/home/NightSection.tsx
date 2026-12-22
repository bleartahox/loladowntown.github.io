import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Photo } from "@/components/ui/Photo";
import { ModeLink } from "@/components/layout/ModeSwitch";
import { Arrow } from "@/components/ui/Eyebrow";
import { Crescent, Star } from "@/components/brand/Ornaments";

/** Lolita by night: always dark, even in day mode. */
export async function NightSection({ placeholder }: { placeholder?: string }) {
  const t = await getTranslations("night");

  return (
    <section data-mode="night" aria-labelledby="night-title" className="grain relative overflow-hidden bg-[#0e0d0c] text-fg">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_45%,rgb(234_163_41/0.22),transparent_60%)]" />
      <div className="wrap section-pad relative">
        <div className="grid-12 items-end gap-y-14 max-md:gap-y-6">
          <div className="relative col-span-12 md:col-span-6 md:col-start-7 md:row-start-1 lg:col-span-5 lg:col-start-8">
            <div data-reveal="arch" className="arch overflow-hidden">
              <Photo className="aspect-[3/4] max-md:max-h-[30svh]" art="arch-night" alt={t("titleC")} sizes="(min-width:768px) 40vw, 100vw" placeholderLabel={placeholder} parallax />
            </div>
            <span aria-hidden="true" className="t-hand absolute -left-4 top-[18%] -rotate-[8deg] bg-lola px-3 py-1 text-[28px] text-ink max-md:text-[22px]">
              {t("note")}
            </span>
            <div className="absolute -bottom-10 -left-[22%] hidden w-[46%] md:block" data-reveal style={{ ["--delay" as string]: "220ms" }}>
              <Photo className="aspect-[4/3] border-[6px] border-[#0e0d0c]" art="door-night" alt="" sizes="20vw" placeholderLabel={placeholder} />
            </div>
          </div>

          <div className="col-span-12 md:col-span-6 md:row-start-1 lg:col-span-6">
            <p className="t-label mb-8 flex items-center gap-3 text-amber max-md:mb-3">
              <Crescent className="h-6 w-6 text-cream" />
              {t("label")}
              <Star className="twinkle h-3 w-3 text-cream" />
            </p>
            <h2 id="night-title" className="font-serif text-[clamp(44px,7.4vw,128px)] leading-[0.92] max-md:text-[clamp(32px,9vw,40px)] tracking-[-0.02em]" data-reveal>
              {t("titleA")}
              <br />
              <em>{t("titleB")}</em>
            </h2>
            <p className="italic-display mt-6 text-[clamp(40px,6vw,104px)] max-md:mt-2 max-md:text-[clamp(28px,8vw,36px)] leading-[0.9] tracking-[-0.03em] text-amber" data-reveal style={{ ["--delay" as string]: "140ms" }}>
              {t("titleC")}
            </p>
            <p className="t-body-lg mt-10 max-w-[40ch] text-fg-2 max-md:mt-3" data-reveal style={{ ["--delay" as string]: "220ms" }}>
              {t("body")}
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4 max-md:mt-5 max-md:gap-y-3">
              <ModeLink to="night" className="btn">
                {t("cta")} <Arrow />
              </ModeLink>
              <Link href="/events" className="link-arrow">
                {t("cta2")} <Arrow />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
