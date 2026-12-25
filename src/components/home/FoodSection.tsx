import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { CmsLink } from "@/components/ui/CmsLink";
import { getCms, type CmsView } from "@/lib/cms/public";
import { Photo } from "@/components/ui/Photo";
import { Arrow, DemoBadge, Eyebrow } from "@/components/ui/Eyebrow";
import { Fork } from "@/components/brand/Illustrations";
import type { Locale, MenuCategory, MenuItem } from "@/types/content";
import { formatPrice, l } from "@/lib/format";

const LAYOUT = [
  "col-span-6 md:col-span-7",
  "col-span-6 md:col-span-5 md:mt-16",
  "col-span-12 max-md:hidden sm:col-span-6 md:col-span-4 md:col-start-2 md:-mt-6",
  "col-span-12 max-md:hidden sm:col-span-6 md:col-span-5 md:col-start-7 md:mt-8",
];
const ASPECT = ["aspect-[4/3]", "aspect-[4/5]", "aspect-square", "aspect-[5/4]"];

type SectionPhoto = { src: string; alt: Record<Locale, string> };
const P = {
  burrataSun: { src: "/images/food/burrata-sun.jpg", alt: { sq: "Burrata me shegë në një tavolinë me diell, pranë një martini", en: "Burrata with pomegranate on a sunny table, next to a martini" } },
  pasta: { src: "/images/food/pasta-tongs.jpg", alt: { sq: "Pasta kremoze që shërbehet nga tigani në pjatë", en: "Creamy pasta served from the pan onto a plate" } },
  burrataServed: { src: "/images/food/burrata-served.jpg", alt: { sq: "Dy pjata me burrata që shërbehen në tavolinë", en: "Two plates of burrata being served" } },
  shrimpNight: { src: "/images/food/shrimp-martini-night.jpg", alt: { sq: "Një mysafire shijon një karkalec me martini nën dritë të ngrohtë", en: "A guest enjoying a shrimp with a martini in warm light" } },
} satisfies Record<string, SectionPhoto>;

/** The four section photos, replaceable in the dashboard (Home → The Food → Photo 1–4). */
function sectionPhotos(cms: CmsView): Record<keyof typeof P, SectionPhoto> {
  const slot = (id: string, base: SectionPhoto): SectionPhoto => {
    const img = cms.image(id);
    return { src: img.src ?? base.src, alt: img.alt ? { sq: img.alt, en: img.alt } : base.alt };
  };
  return {
    burrataSun: slot("home.food.photo1", P.burrataSun),
    pasta: slot("home.food.photo2", P.pasta),
    burrataServed: slot("home.food.photo3", P.burrataServed),
    shrimpNight: slot("home.food.photo4", P.shrimpNight),
  };
}

/** Photos for the four tiles, by position: sunny ones first by day, the dark ones first by night. */
const dayPhotos = (p: Record<keyof typeof P, SectionPhoto>) => [p.burrataSun, p.shrimpNight, p.pasta, p.burrataServed];
const nightPhotos = (p: Record<keyof typeof P, SectionPhoto>) => [p.shrimpNight, p.burrataServed, p.pasta, p.burrataSun];

function DishGrid({ items, photos, categories, locale, placeholder, demoLabel }: { items: MenuItem[]; photos: SectionPhoto[]; categories: MenuCategory[]; locale: Locale; placeholder?: string; demoLabel: string }) {
  return (
    <div className="grid-12 gap-y-10 max-md:gap-y-6">
      {items.slice(0, 4).map((item, i) => {
        const category = categories.find((c) => c.id === item.categoryId);
        const price = formatPrice(item.priceCents, locale);
        const photo = photos[i];
        return (
          <article key={item.id} className={`${LAYOUT[i]} group`} data-reveal style={{ ["--delay" as string]: `${i * 90}ms` }}>
            <Link href={`/menu/item/${item.slug}`} className="block">
              <Photo
                className={`${ASPECT[i]} max-md:aspect-[4/5]`}
                src={photo?.src ?? item.imageUrl}
                art={item.imageArt ?? "food-flash"}
                alt={photo ? photo.alt[locale] : l(item.name, locale)}
                sizes="(min-width:768px) 45vw, 100vw"
                placeholderLabel={placeholder}
                zoom
              />
              <div className="mt-4 flex items-start justify-between gap-6 max-md:mt-2 max-md:flex-col max-md:gap-1">
                <div>
                  <p className="t-label text-fg-2">{category ? l(category.name, locale) : ""}</p>
                  <h3 className="mt-2 font-serif text-[clamp(26px,2.4vw,36px)] leading-none max-md:mt-1 max-md:text-[20px]">
                    <span className="link-u">{l(item.name, locale)}</span>
                  </h3>
                  {item.description && <p className="mt-2 max-w-[38ch] text-[15px] text-fg-2 max-md:hidden">{l(item.description, locale)}</p>}
                </div>
                <div className="shrink-0 pt-1 text-right max-md:pt-0 max-md:text-left">
                  {price && <p className="text-[17px] font-semibold">{price}</p>}
                  {item.isDemo && <DemoBadge label={demoLabel} className="mt-1 text-fg-2" />}
                </div>
              </div>
            </Link>
          </article>
        );
      })}
    </div>
  );
}

/** 02 / The Food: "Sharing is optional. Ordering more isn't." */
export async function FoodSection({
  dayItems,
  nightItems,
  categories,
  placeholder,
}: {
  dayItems: MenuItem[];
  nightItems: MenuItem[];
  categories: MenuCategory[];
  placeholder?: string;
}) {
  const t = await getTranslations("food");
  const tc = await getTranslations("common");
  const locale = (await getLocale()) as Locale;
  const cms = await getCms(locale);
  const photos = sectionPhotos(cms);

  return (
    <section aria-labelledby="food-title" className="section-pad relative bg-bg text-fg">
      <div className="wrap">
        <Eyebrow className="mb-8 max-md:mb-5 lg:mb-10">{t("label")}</Eyebrow>
        <div className="grid-12 mb-10 items-end gap-y-8 max-md:mb-6 max-md:gap-y-3 lg:mb-14">
          <h2 id="food-title" data-reveal className="t-editorial col-span-12 lg:col-span-8">
            {t("titleA")} <em>{t("titleB")}</em>
            <span className="italic-display mt-3 block text-[0.52em] leading-none tracking-[-0.02em]">
              <span className="bg-[linear-gradient(transparent_62%,var(--color-lola)_62%,var(--color-lola)_90%,transparent_90%)] px-1">
                {t("titleC")}
              </span>
            </span>
          </h2>
          <div className="col-span-12 lg:col-span-4">
            <div className="flex items-end gap-5">
              <Fork className="h-20 w-10 shrink-0 max-md:hidden" />
              <p className="t-body-lg text-fg-2">{t("body")}</p>
            </div>
          </div>
        </div>

        <div className="only-day">
          <p className="t-label mb-8 text-accent-text max-md:mb-3">{t("dayPick")}</p>
          <DishGrid items={dayItems} photos={dayPhotos(photos)} categories={categories} locale={locale} placeholder={placeholder} demoLabel={tc("demoBadge")} />
        </div>
        <div className="only-night">
          <p className="t-label mb-8 text-accent-text max-md:mb-3">{t("nightPick")}</p>
          <DishGrid items={nightItems} photos={nightPhotos(photos)} categories={categories} locale={locale} placeholder={placeholder} demoLabel={tc("demoBadge")} />
        </div>

        <div className="mt-10 flex justify-center max-md:mt-6 lg:mt-14">
          <CmsLink href={cms.href("home.food.cta", "/menu")} className="btn">
            {t("cta")} <Arrow />
          </CmsLink>
        </div>
      </div>
    </section>
  );
}
