import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";
import { locales } from "@/i18n/routing";
import { getMenu, getUpcomingEvents } from "@/lib/data/public";

export const revalidate = 3600;

const PAGES = ["", "/menu", "/about", "/events", "/gallery", "/reservations", "/contact", "/privacy"];

function entry(path: string, priority: number, lastModified?: Date): MetadataRoute.Sitemap[number] {
  const base = siteUrl();
  return {
    url: `${base}/sq${path}`,
    lastModified,
    priority,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l === "sq" ? "sq-XK" : "en", `${base}/${l}${path}`])) },
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [menu, events] = await Promise.all([getMenu(), getUpcomingEvents()]);
  const out: MetadataRoute.Sitemap = [];
  for (const p of PAGES) {
    for (const l of locales) {
      const e = entry(p, p === "" ? 1 : p === "/menu" ? 0.9 : 0.7);
      out.push({ ...e, url: `${siteUrl()}/${l}${p}` });
    }
  }
  // Demo content is never listed.
  if (!events.isDemo) {
    for (const ev of events.upcoming) for (const l of locales) out.push({ ...entry(`/events/${ev.slug}`, 0.6), url: `${siteUrl()}/${l}/events/${ev.slug}` });
  }
  if (!menu.isDemo) {
    for (const item of menu.items) for (const l of locales) out.push({ ...entry(`/menu/item/${item.slug}`, 0.4), url: `${siteUrl()}/${l}/menu/item/${item.slug}` });
  }
  return out;
}
