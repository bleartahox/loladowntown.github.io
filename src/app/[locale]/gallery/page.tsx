import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getBusiness, getGallery } from "@/lib/data/public";
import { GalleryView } from "@/components/gallery/gallery-view";
import { Arrow } from "@/components/ui/Eyebrow";
import { Star } from "@/components/brand/Ornaments";
import { pageMetadata } from "@/lib/seo";
import type { Locale } from "@/types/content";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/gallery", titleKey: "galleryTitle", descriptionKey: "galleryDescription" });
}

export default async function GalleryPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, gallery, business] = await Promise.all([getTranslations("gallery"), getGallery(), getBusiness()]);
  const day = gallery.images.filter((i) => i.mode !== "night");
  const night = gallery.images.filter((i) => i.mode !== "day");

  return (
    <div className="wrap pb-40 pt-[120px] max-md:pb-14 max-md:pt-[88px] lg:pt-[150px]">
      <header className="mb-16 flex flex-wrap items-end justify-between gap-6 max-md:mb-6 max-md:gap-3">
        <h1 className="t-hero relative">
          {t("titleA")}
          <br />
          <em className="ml-[1em]">{t("titleB")}</em>
          <Star className="twinkle absolute -left-1 bottom-[0.9em] h-6 w-6 text-lola max-md:-right-8 max-md:bottom-auto max-md:left-auto max-md:top-1 sm:h-8 sm:w-8" />
        </h1>
        <a href={business.instagramUrl} target="_blank" rel="noopener noreferrer" className="link-arrow">
          {business.instagramHandle} <Arrow />
        </a>
      </header>
      {/* Day mode leads with daytime photography, night mode with evening scenes */}
      <div className="only-day">
        <GalleryView images={[...day, ...gallery.images.filter((i) => i.mode === "night")]} locale={locale} isDemo={gallery.isDemo} />
      </div>
      <div className="only-night">
        <GalleryView images={[...night, ...gallery.images.filter((i) => i.mode === "day")]} locale={locale} isDemo={gallery.isDemo} />
      </div>
    </div>
  );
}
