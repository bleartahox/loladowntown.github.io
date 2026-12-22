import { getTranslations } from "next-intl/server";
import { Photo } from "@/components/ui/Photo";
import type { GalleryImage, Locale } from "@/types/content";
import { l } from "@/lib/format";
import { Gallery, type GalleryEntry } from "./Gallery";

// Irregular but balanced editorial rhythm (repeats every 5 images)
const PATTERN = [
  { layout: "col-span-12 md:col-span-8", aspect: "aspect-[16/10]" },
  { layout: "col-span-6 md:col-span-4 md:mt-24", aspect: "aspect-[3/4]" },
  { layout: "col-span-6 md:col-span-4", aspect: "aspect-[3/4]" },
  { layout: "col-span-6 md:col-span-3 md:mt-32", aspect: "aspect-square" },
  { layout: "col-span-6 md:col-span-5 md:translate-y-16", aspect: "aspect-[4/3]" },
];

export async function GalleryView({ images, locale, limit, isDemo }: { images: GalleryImage[]; locale: Locale; limit?: number; isDemo: boolean }) {
  const t = await getTranslations({ locale, namespace: "gallery" });
  const tc = await getTranslations({ locale, namespace: "common" });
  const list = typeof limit === "number" ? images.slice(0, limit) : images;
  const items: GalleryEntry[] = list.map((img, i) => ({
    id: img.id,
    alt: l(img.alt, locale),
    mode: img.mode,
    ...PATTERN[i % PATTERN.length],
    node: (
      <Photo
        className="absolute inset-0"
        src={img.src}
        art={img.art}
        alt={l(img.alt, locale)}
        sizes="(min-width:768px) 60vw, 100vw"
        placeholderLabel={isDemo ? tc("photoPlaceholder") : undefined}
      />
    ),
  }));

  return (
    <Gallery
      items={items}
      labels={{
        open: t.raw("open") as string,
        dialog: t("dialog"),
        close: t("close"),
        prev: t("prev"),
        next: t("next"),
        counter: t.raw("counter") as string,
      }}
    />
  );
}
