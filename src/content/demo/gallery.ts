import type { GalleryImage } from "@/types/content";

/**
 * DEMO GALLERY: art-directed placeholder scenes (no photographs yet).
 * Replace with original photography via the admin dashboard.
 */
const g = (
  id: string,
  art: GalleryImage["art"],
  alt: { sq: string; en: string },
  category: GalleryImage["category"],
  mode: GalleryImage["mode"],
  width: number,
  height: number,
  sortOrder: number,
): GalleryImage => ({ id, src: null, art, alt, caption: null, category, mode, width, height, sortOrder, published: true });

export const demoGallery: GalleryImage[] = [
  g("g1", "door-day", { sq: "Dera e verdhë e Lolës në diell", en: "Lola's yellow door in the sun" }, "entrance", "day", 1600, 1000, 10),
  g("g2", "arch-night", { sq: "Harku i ndriçuar i barit natën", en: "The illuminated bar arch at night" }, "interior", "night", 900, 1200, 20),
  g("g3", "cocktail-pink", { sq: "Koktej rozë në gotë kristali", en: "Pink cocktail in crystal glass" }, "drinks", "day", 900, 1200, 30),
  g("g4", "mosaic", { sq: "Detaj i mozaikut art nouveau", en: "Art nouveau mosaic detail" }, "details", "both", 1000, 1000, 40),
  g("g5", "food-flash", { sq: "Tako dhe hell mbi inoks", en: "Tacos and skewers on stainless steel" }, "food", "both", 1200, 900, 50),
  g("g6", "speaker", { sq: "Altoparlanti i kuq vintage", en: "The vintage red speaker" }, "details", "both", 900, 1200, 60),
  g("g7", "door-night", { sq: "Hyrja e verdhë natën", en: "The yellow entrance at night" }, "night", "night", 1200, 900, 70),
  g("g8", "takeaway", { sq: "Qesja e letrës së Lolës", en: "Lola's paper takeaway bag" }, "details", "day", 900, 1200, 80),
];
