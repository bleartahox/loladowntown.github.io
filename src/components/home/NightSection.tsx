import { getTranslations } from "next-intl/server";
import { Photo } from "@/components/ui/Photo";
import { Crescent } from "@/components/brand/Ornaments";
import { getCms } from "@/lib/cms/public";

/** Lolita by night: always dark, even in day mode. */
export async function NightSection({ placeholder }: { placeholder?: string }) {
  const t = await getTranslations("night");
  const cms = await getCms();

  return (
    <section data-mode="night" aria-labelledby="night-title" className="grain relative overflow-hidden bg-[#0e0d0c] text-fg">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_45%,rgb(234_163_41/0.22),transparent_60%)]" />
      <div className="wrap section-pad relative">
        <div className="grid-12 items-center gap-y-14 max-md:gap-y-6">
          <div className="relative col-span-12 md:col-span-6 md:col-start-7 md:row-start-1 lg:col-span-5 lg:col-start-8">
            <div data-reveal="arch" className="arch overflow-hidden max-md:ml-auto max-md:w-[60%]">
              <Photo className="aspect-[3/4] max-md:max-h-[30svh]" src={cms.src("home.night.main")} art="arch-night" alt={cms.alt("home.night.main") ?? t("titleC")} sizes="(min-width:768px) 40vw, 100vw" placeholderLabel={placeholder} parallax />
            </div>
            <span aria-hidden="true" className="t-hand absolute -left-4 top-[18%] -rotate-[8deg] max-md:left-[32%] bg-lola px-3 py-1 text-[28px] text-ink max-md:text-[22px]">
              {t("note")}
            </span>
            <div className="absolute -bottom-10 -left-[22%] hidden w-[46%] md:block" data-reveal style={{ ["--delay" as string]: "220ms" }}>
              <Photo className="aspect-[4/3] border-[6px] border-[#0e0d0c]" src={cms.src("home.night.small")} art="door-night" alt={cms.alt("home.night.small") ?? ""} sizes="20vw" placeholderLabel={placeholder} />
            </div>
          </div>

          <div className="col-span-12 md:col-span-6 md:row-start-1 lg:col-span-7">
            <p className="t-label mb-8 flex items-center gap-3 text-amber max-md:mb-3">
              <Crescent className="h-6 w-6 text-cream" />
              {t("label")}
            </p>
            <h2 id="night-title" className="font-serif text-[clamp(52px,8.2vw,148px)] leading-[0.92] max-md:text-[clamp(38px,10.5vw,48px)] tracking-[-0.02em]" data-reveal>
              {t("titleA")}
              <br />
              <em>{t("titleB")}</em>
            </h2>
            <p className="italic-display mt-6 text-[clamp(48px,7.4vw,132px)] max-md:mt-2 max-md:text-[clamp(34px,9.6vw,44px)] leading-[0.9] tracking-[-0.03em] text-amber" data-reveal style={{ ["--delay" as string]: "140ms" }}>
              {t("titleC")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
