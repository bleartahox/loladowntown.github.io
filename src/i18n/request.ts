import { getRequestConfig } from "next-intl/server";
import { isLocale, routing } from "./routing";
import { getCmsBundle } from "@/lib/cms/public";
import { applyTextOverrides } from "@/lib/cms/content";

type Messages = Record<string, unknown>;

/**
 * Bundled translations (messages/*.json) are the defaults. Text published
 * in the dashboard (CMS) is applied on top; an override that would not
 * format safely is skipped, so the original text shows instead.
 */
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = requested && isLocale(requested) ? requested : routing.defaultLocale;
  const base = (await import(`../../messages/${locale}.json`)).default as Messages;
  const bundle = await getCmsBundle().catch(() => null);
  return {
    locale,
    timeZone: "Europe/Belgrade",
    messages: bundle ? applyTextOverrides(base, bundle.text, locale) : base,
  };
});
