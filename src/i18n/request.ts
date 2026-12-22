import { getRequestConfig } from "next-intl/server";
import { isLocale, routing } from "./routing";
import { getContentOverrides } from "@/lib/data/public";

type Messages = Record<string, unknown>;

/**
 * Applies copy edited in the dashboard (content_sections, key = message
 * path such as "hero.dayLine1") on top of the bundled translations.
 * Only existing string messages can be overridden.
 */
function applyOverrides(messages: Messages, overrides: Record<string, { sq: string; en: string }>, locale: "sq" | "en") {
  const out: Messages = structuredClone(messages);
  for (const [key, value] of Object.entries(overrides)) {
    const text = value[locale]?.trim();
    if (!text) continue;
    const path = key.split(".");
    let node: Messages | undefined = out;
    for (const part of path.slice(0, -1)) node = node?.[part] as Messages | undefined;
    const leaf = path[path.length - 1];
    if (node && typeof node[leaf] === "string") node[leaf] = text;
  }
  return out;
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = requested && isLocale(requested) ? requested : routing.defaultLocale;
  const base = (await import(`../../messages/${locale}.json`)).default as Messages;
  const overrides = await getContentOverrides().catch(() => ({}));
  return {
    locale,
    timeZone: "Europe/Belgrade",
    messages: Object.keys(overrides).length ? applyOverrides(base, overrides, locale) : base,
  };
});
