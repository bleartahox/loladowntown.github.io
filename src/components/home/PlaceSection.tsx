import { getTranslations } from "next-intl/server";
import { Photo } from "@/components/ui/Photo";
import { Arrow, Eyebrow } from "@/components/ui/Eyebrow";
import { HandArrow } from "@/components/brand/Illustrations";
import { directionsUrl } from "@/config/site";
import { getCms } from "@/lib/cms/public";

/** 01 / The Place: the yellow door as the strongest image. */
export async function PlaceSection({ placeholder }: { placeholder?: string }) {
  const t = await getTranslations("place");
  const tc = await getTranslations("common");
  const cms = await getCms();

  return (
    <section aria-labelledby="place-title" className="section-pad relative bg-bg text-fg">
      <div className="wrap">
        <Eyebrow className="mb-8 max-md:mb-5 lg:mb-12">{t("label")}</Eyebrow>
        <div className="grid-12 gap-y-10 max-md:gap-y-5">
          <div className="relative col-span-12 lg:col-span-8">
            <div data-reveal="mask">
              <div className="swap swap-fade">
                <Photo eager className="swap-day aspect-[4/3]" src={cms.src("home.place.day")} art="door-day" alt={cms.alt("home.place.day") ?? t("titleB")} sizes="(min-width:1024px) 62vw, 100vw" placeholderLabel={placeholder} zoom />
                <Photo className="swap-night aspect-[4/3]" src={cms.src("home.place.night")} art="door-night" alt={cms.alt("home.place.night") ?? t("titleB")} sizes="(min-width:1024px) 62vw, 100vw" placeholderLabel={placeholder} zoom />
              </div>
            </div>
            <div className="checker mt-3 h-[14px]" style={{ ["--sq" as string]: "7px" }} aria-hidden="true" />
            <div aria-hidden="true" className="pointer-events-none absolute -top-12 right-[8%] hidden rotate-[4deg] md:block">
              <span className="t-hand block text-[32px]">{t("note")}</span>
            </div>
          </div>

          <div className="col-span-12 flex flex-col lg:col-span-4 lg:pl-4">
            <h2 id="place-title" data-reveal className="t-editorial relative z-10 lg:mt-4">
              {t("titleA")}
              <br />
              <em>{t("titleB")}</em>
            </h2>
            <p data-reveal style={{ ["--delay" as string]: "120ms" }} className="t-body-lg mt-8 max-w-[36ch] text-fg-2 max-md:mt-3">
              {t("body")}
            </p>
            <a href={directionsUrl()} target="_blank" rel="noopener noreferrer" className="btn mt-8 self-start max-md:mt-5">
              {t("cta")} <Arrow />
              <span className="sr-only">{tc("opensNewTab")}</span>
            </a>

            <figure className="mt-14 w-[72%] self-end max-md:hidden lg:mt-auto lg:pt-14" data-reveal style={{ ["--delay" as string]: "200ms" }}>
              <Photo className="aspect-[3/4]" src={cms.src("home.place.detail")} art="speaker" alt={cms.alt("home.place.detail") ?? t("detail")} sizes="(min-width:1024px) 22vw, 70vw" placeholderLabel={placeholder} zoom />
              <figcaption className="mt-3 flex items-center gap-2 text-[13px] text-fg-2">
                <HandArrow className="h-5 w-10 -scale-x-100" /> {t("detail")}
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
