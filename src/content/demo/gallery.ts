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
  src: string | null = null,
): GalleryImage => ({ id, src, art, alt, caption: null, category, mode, width, height, sortOrder, published: true });

export const demoGallery: GalleryImage[] = [
  g("g1", "door-day", { sq: "Dera e verdhë e Lolës në diell", en: "Lola's yellow door in the sun" }, "entrance", "day", 1600, 1000, 10),
  g("g2", "arch-night", { sq: "Harku i ndriçuar i barit natën", en: "The illuminated bar arch at night" }, "interior", "night", 900, 1200, 20),
  g("g3", "cocktail-pink", { sq: "Koktej rozë në gotë kristali", en: "Pink cocktail in crystal glass" }, "drinks", "day", 900, 1200, 30),
  g("g4", "arch-night", { sq: "Bar me mur oniksi të ndriçuar dhe karrige të larta", en: "A backlit onyx bar with high stools" }, "interior", "night", 736, 981, 40, "/images/interior/onyx-bar.jpg"),
  g("g5", "checker", { sq: "Dy kapuçino në një tavolinë të verdhë", en: "Two cappuccinos on a yellow table" }, "details", "day", 736, 981, 50, "/images/day/yellow-table-coffee.jpg"),
  g("g6", "speaker", { sq: "Altoparlanti i kuq vintage", en: "The vintage red speaker" }, "details", "both", 900, 1200, 60),
  g("g7", "door-night", { sq: "Hyrja e verdhë natën", en: "The yellow entrance at night" }, "night", "night", 1200, 900, 70),
  g("g8", "takeaway", { sq: "Qesja e letrës së Lolës", en: "Lola's paper takeaway bag" }, "details", "day", 900, 1200, 80),
];
