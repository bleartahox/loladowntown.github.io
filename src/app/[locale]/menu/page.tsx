import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getMenu } from "@/lib/data/public";
import { MenuBrowser } from "@/components/menu/MenuBrowser";
import { StaticMenu } from "@/components/menu/StaticMenu";
import { CocktailArt, EspressoSun } from "@/components/brand/Artwork";
import { pageMetadata } from "@/lib/seo";
import type { Locale } from "@/types/content";

export const revalidate = 120;

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/menu", titleKey: "menuTitle", descriptionKey: "menuDescription" });
}

export default async function MenuPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("menu");
  const menu = await getMenu();

  return (
    <div className="wrap pb-32 pt-[110px] max-md:pb-14 max-md:pt-[88px] lg:pt-[140px]">
      <header className="relative mb-10 grid-12 items-end gap-y-6 max-md:mb-5 max-md:gap-y-3">
        <div className="col-span-12 md:col-span-8">
          <h1 className="t-hero">
            <em>{t("title")}</em>
          </h1>
          <p className="t-body-lg mt-5 text-fg-2">{t("intro")}</p>
        </div>
        {/* Espresso by day, a cocktail by night */}
        <div className="col-span-12 hidden justify-end md:col-span-4 md:flex" data-draw>
          <EspressoSun className="only-day h-auto w-[170px] lg:w-[200px]" />
          <CocktailArt className="only-night h-auto w-[150px] lg:w-[175px]" />
        </div>
      </header>

      <Suspense fallback={<StaticMenu categories={menu.categories} items={menu.items} locale={locale} />}>
        <MenuBrowser categories={menu.categories} items={menu.items} isDemo={menu.isDemo} />
      </Suspense>
    </div>
  );
}
