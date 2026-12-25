import { getLocale, getTranslations } from "next-intl/server";
import { CmsLink } from "@/components/ui/CmsLink";
import { getCms } from "@/lib/cms/public";
import { GalleryView } from "@/components/gallery/gallery-view";
import { Arrow } from "@/components/ui/Eyebrow";
import type { GalleryImage, Locale } from "@/types/content";

export async function GallerySection({ images, isDemo, instagram }: { images: GalleryImage[]; isDemo: boolean; instagram: { handle: string; url: string } }) {
  const t = await getTranslations("homeGallery");
  const locale = (await getLocale()) as Locale;
  const cms = await getCms(locale);
  if (!images.length) return null;

  return (
    <section aria-labelledby="gallery-title" className="section-pad relative bg-bg text-fg">
      <div className="wrap">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6 max-md:mb-5 max-md:gap-3 lg:mb-12">
          <h2 id="gallery-title" data-reveal className="t-editorial">
            {t("titleA")}
            <br />
            <em className="ml-[1.2em]">{t("titleB")}</em>
          </h2>
          <div className="flex flex-wrap items-center gap-6">
            <CmsLink href={cms.href("home.gallery.cta", "/gallery")} className="link-arrow">
              {t("cta")} <Arrow />
            </CmsLink>
            <a href={instagram.url} target="_blank" rel="noopener noreferrer" className="link-arrow">
              {instagram.handle} <Arrow />
            </a>
          </div>
        </div>
        {/* Phones show the first three photos so the section fits one screen */}
        <div className="max-md:[&_li:nth-child(n+4)]:hidden">
          <GalleryView images={images} locale={locale} limit={5} isDemo={isDemo} />
        </div>
      </div>
    </section>
  );
}
