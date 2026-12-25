import { getLocale, getTranslations } from "next-intl/server";
import { CmsLink } from "@/components/ui/CmsLink";
import { getCms } from "@/lib/cms/public";
import { Photo } from "@/components/ui/Photo";
import { Arrow, Eyebrow } from "@/components/ui/Eyebrow";
import { DrinksSelector, type DrinkOption } from "./DrinksSelector";
import type { Locale, MenuItem } from "@/types/content";
import { CocktailArt } from "@/components/brand/Artwork";
import { formatPrice, l } from "@/lib/format";

/** 03 / The Drinks: "A splash of color. A change of plans." */
export async function DrinksSection({ drinks, placeholder }: { drinks: MenuItem[]; placeholder?: string }) {
  const t = await getTranslations("drinks");
  const tm = await getTranslations("menu");
  const tc = await getTranslations("common");
  const locale = (await getLocale()) as Locale;
  const cms = await getCms(locale);

  const options: DrinkOption[] = drinks.slice(0, 8).map((d) => ({
    id: d.id,
    name: l(d.name, locale),
    description: d.description ? l(d.description, locale) : null,
    ingredients: d.ingredients ? l(d.ingredients, locale) : null,
    price: formatPrice(d.priceCents, locale),
    isDemo: d.isDemo,
    media: (
      <Photo
        className="h-full"
        src={d.imageUrl}
        art={d.imageArt ?? "cocktail-pink"}
        alt={l(d.name, locale)}
        sizes="(min-width:768px) 42vw, 100vw"
        placeholderLabel={placeholder}
      />
    ),
  }));

  return (
    <section aria-labelledby="drinks-title" className="section-pad relative overflow-hidden bg-bg text-fg">
      <div aria-hidden="true" className="only-day absolute inset-y-0 left-0 w-full bg-blush md:w-[46%]" />
      <div aria-hidden="true" className="only-night absolute inset-y-0 left-0 w-full bg-espresso/60 md:w-[46%]" />
      <div className="wrap relative">
        <Eyebrow className="mb-8 max-md:mb-5 lg:mb-10">{t("label")}</Eyebrow>
        <div data-draw aria-hidden="true" className="pointer-events-none absolute left-0 top-[64px] hidden w-[150px] md:block lg:w-[190px] xl:left-[4%]">
          <CocktailArt className="art-hover h-auto w-full" />
        </div>
        <h2 id="drinks-title" data-reveal className="t-display mb-10 max-w-[16ch] max-md:mb-5 md:ml-[40%] lg:mb-12">
          {t("titleA")}
          <br />
          <span className="font-serif font-normal not-italic">{t("titleB")}</span>
        </h2>

        {options.length > 0 ? (
          <DrinksSelector
            drinks={options}
            label={t("selector")}
            ingredientsLabel={tm("ingredients")}
            demoLabel={tc("demoBadge")}
            note={t("note")}
          />
        ) : (
          <div className="grid-12">
            <Photo className="col-span-12 aspect-[3/4] md:col-span-5" src={cms.src("home.drinks.fallback")} art="cocktail-pink" alt={cms.alt("home.drinks.fallback") ?? ""} placeholderLabel={placeholder} />
          </div>
        )}

        <div className="mt-12 grid-12 max-md:mt-5">
          <div className="col-span-12 md:col-span-6 md:col-start-7">
            <p className="t-body-lg max-w-[34ch] font-serif text-[24px] italic leading-snug max-md:text-[18px]">{t("body")}</p>
            <CmsLink href={cms.href("home.drinks.cta", "/menu?c=cocktails")} className="btn mt-8 max-md:mt-4">
              {t("cta")} <Arrow />
            </CmsLink>
          </div>
        </div>
      </div>
    </section>
  );
}
