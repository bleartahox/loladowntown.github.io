export const NAV_ITEMS = [
  { href: "/menu", key: "menu" },
  { href: "/about", key: "place" },
  { href: "/events", key: "whatsOn" },
  { href: "/gallery", key: "gallery" },
  { href: "/contact", key: "findUs" },
] as const;

export type NavKey = (typeof NAV_ITEMS)[number]["key"] | "book";
/** Destinations changed in the dashboard (Global settings → Header & navigation). */
export type NavHrefs = Partial<Record<NavKey, string>>;

export const navHref = (key: NavKey, fallback: string, hrefs?: NavHrefs) => hrefs?.[key] || fallback;
