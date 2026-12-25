import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { siteUrl } from "@/lib/env";
import { locales } from "@/i18n/routing";
import type { Locale } from "@/types/content";
import { getCms } from "@/lib/cms/public";

/** Localized metadata with canonical + hreflang alternates. */
export async function pageMetadata({
  locale,
  path,
  titleKey,
  descriptionKey,
  title,
  description,
  absoluteTitle = false,
  image,
}: {
  locale: Locale;
  path: string; // without locale, e.g. "/menu" or ""
  titleKey?: string;
  descriptionKey?: string;
  title?: string;
  description?: string;
  absoluteTitle?: boolean;
  image?: string | null;
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "meta" });
  const resolvedTitle = title ?? (titleKey ? t(titleKey) : t("homeTitle"));
  const resolvedDescription = description ?? (descriptionKey ? t(descriptionKey) : t("homeDescription"));
  const base = siteUrl();
  // Sharing image: the page's own photo, else one set in the dashboard (SEO / Brand assets), else the designed card
  if (!image) {
    const cms = await getCms(locale);
    const page = path.split("/")[1] || "home";
    image = cms.src(`seo.${page}`) ?? cms.src("global.brand.share");
  }
  const languages: Record<string, string> = {};
  for (const l of locales) languages[l === "sq" ? "sq-XK" : "en"] = `${base}/${l}${path}`;
  languages["x-default"] = `${base}/sq${path}`;

  return {
    title: absoluteTitle ? { absolute: resolvedTitle } : resolvedTitle,
    description: resolvedDescription,
    alternates: { canonical: `${base}/${locale}${path}`, languages },
    openGraph: {
      type: "website",
      siteName: "Lola Downtown",
      title: resolvedTitle,
      description: resolvedDescription,
      url: `${base}/${locale}${path}`,
      locale: locale === "sq" ? "sq_XK" : "en_US",
      // Every page gets a share image: its own photo, else the site's default card
      images: [image ? { url: image } : { url: `${base}/${locale}/opengraph-image`, width: 1200, height: 630, alt: "Lola Downtown, Prishtina: Lola by day, Lolita by night" }],
    },
    twitter: { card: "summary_large_image", title: resolvedTitle, description: resolvedDescription },
  };
}
