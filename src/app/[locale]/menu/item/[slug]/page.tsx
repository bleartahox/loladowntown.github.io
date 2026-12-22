import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getMenu, getMenuItem } from "@/lib/data/public";
import { Photo } from "@/components/ui/Photo";
import { DemoBadge } from "@/components/ui/Eyebrow";
import { formatPrice, l } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { isDemoMode } from "@/lib/env";
import { locales } from "@/i18n/routing";
import type { Locale } from "@/types/content";

export const revalidate = 120;

export async function generateStaticParams() {
  const menu = await getMenu();
  return locales.flatMap((locale) => menu.items.map((i) => ({ locale, slug: i.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const found = await getMenuItem(slug);
  if (!found) return {};
  return pageMetadata({
    locale,
    path: `/menu/item/${slug}`,
    title: l(found.item.name, locale),
    description: found.item.description ? l(found.item.description, locale) : l(found.category.name, locale),
    image: found.item.imageUrl,
  });
}

export default async function MenuItemPage({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const found = await getMenuItem(slug);
  if (!found) notFound();
  const { item, category } = found;
  const t = await getTranslations("menu");
  const tc = await getTranslations("common");
  const price = formatPrice(item.priceCents, locale);

  return (
    <article className="wrap pb-32 pt-[110px] max-md:pb-8 max-md:pt-[84px] lg:pt-[140px]">
      <Link href={`/menu?c=${category.slug}`} className="link-arrow mb-10 max-md:mb-5">
        {t("backToMenu")}
      </Link>
      <div className="grid-12 gap-y-10 max-md:gap-y-5">
        <div className="col-span-12 md:col-span-6">
          <Photo
            className="aspect-[4/5]"
            src={item.imageUrl}
            art={item.imageArt ?? (category.kind === "drinks" ? "cocktail-pink" : "food-plate")}
            alt={l(item.name, locale)}
            priority
            sizes="(min-width:768px) 50vw, 100vw"
            placeholderLabel={isDemoMode() ? tc("photoPlaceholder") : undefined}
          />
        </div>
        <div className="col-span-12 md:col-span-5 md:col-start-8">
          <p className="t-label text-fg-2">{l(category.name, locale)}</p>
          <h1 className="t-editorial mt-4">{l(item.name, locale)}</h1>
          <div className="mt-6 flex items-center gap-4">
            {price && <p className="text-[24px] font-semibold">{price}</p>}
            {!item.available && <span className="border border-current px-2 py-1 text-[12px] font-bold uppercase tracking-[0.12em]">{t("unavailable")}</span>}
            {item.isDemo && <DemoBadge label={tc("demoBadge")} />}
          </div>
          {item.description && <p className="t-body-lg mt-6">{l(item.description, locale)}</p>}

          <dl className="mt-8 grid gap-6">
            {item.ingredients && (
              <div>
                <dt className="t-label mb-2">{t("ingredients")}</dt>
                <dd>{l(item.ingredients, locale)}</dd>
              </div>
            )}
            {item.dietaryTags.length > 0 && (
              <div>
                <dt className="t-label mb-2">{t("dietary")}</dt>
                <dd>{item.dietaryTags.map((tag) => t(`tags.${tag}`)).join(" · ")}</dd>
              </div>
            )}
            <div>
              <dt className="t-label mb-2">{t("allergens")}</dt>
              <dd className="text-fg-2">
                {item.allergensVerified
                  ? item.allergens.length
                    ? item.allergens.map((a) => t(`allergenNames.${a}`)).join(" · ")
                    : "—"
                  : t("allergensUnknown")}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </article>
  );
}
