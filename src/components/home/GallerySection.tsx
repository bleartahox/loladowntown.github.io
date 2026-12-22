import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { GalleryView } from "@/components/gallery/gallery-view";
import { Arrow } from "@/components/ui/Eyebrow";
import type { GalleryImage, Locale } from "@/types/content";

export async function GallerySection({ images, isDemo, instagram }: { images: GalleryImage[]; isDemo: boolean; instagram: { handle: string; url: string } }) {
  const t = await getTranslations("gallery");
  const locale = (await getLocale()) as Locale;
  if (!images.length) return null;

  return (
    <section aria-labelledby="gallery-title" className="section-pad relative bg-bg pb-[clamp(120px,14vw,240px)] text-fg max-md:pb-[clamp(36px,6svh,56px)]">
      <div className="wrap">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-6 max-md:mb-5 max-md:gap-3 lg:mb-20">
          <h2 id="gallery-title" data-reveal className="t-editorial">
            {t("titleA")}
            <br />
            <em className="ml-[1.2em]">{t("titleB")}</em>
          </h2>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/gallery" className="link-arrow">
              {t("cta")} <Arrow />
            </Link>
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
