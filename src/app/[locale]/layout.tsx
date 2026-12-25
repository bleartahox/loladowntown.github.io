import type { Metadata, Viewport } from "next";
import type { CSSProperties, ReactNode } from "react";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { fontVariables } from "../fonts";
import { isLocale, locales } from "@/i18n/routing";
import { themeScript } from "@/lib/theme-script";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileBar } from "@/components/layout/MobileBar";
import { DemoBanner, Intro } from "@/components/layout/Intro";
import { RevealObserver } from "@/components/layout/RevealObserver";
import { hoursLines } from "@/components/layout/HoursList";
import { getBusiness, getOpeningHours, linkVisibility } from "@/lib/data/public";
import { isDemoMode, siteUrl } from "@/lib/env";
import { RestaurantJsonLd } from "@/components/seo/JsonLd";
import { getCms, isPreview } from "@/lib/cms/public";
import { PreviewBar } from "@/components/layout/PreviewBar";
import type { NavHrefs } from "@/components/layout/nav-items";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

/**
 * Every public page re-reads published CMS content at least once a minute.
 * Publishing in the admin also revalidates at once, but only on the server
 * that handled it: a change published from localhost (same database) would
 * otherwise never reach the cached pages on Vercel. The lowest value across
 * layout and page wins, so pages with their own `revalidate` keep working.
 */
export const revalidate = 60;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f1e8" },
    { media: "(prefers-color-scheme: dark)", color: "#111110" },
  ],
  viewportFit: "cover",
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: isLocale(locale) ? locale : "sq", namespace: "meta" });
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: t("homeTitle"), template: "%s | Lola Downtown" },
    description: t("homeDescription"),
    applicationName: "Lola Downtown",
    formatDetection: { telephone: false },
  };
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const [business, hours, t, tc] = await Promise.all([
    getBusiness(),
    getOpeningHours(),
    getTranslations({ locale, namespace: "hours" }),
    getTranslations({ locale, namespace: "common" }),
  ]);
  const tn = await getTranslations({ locale, namespace: "nav" });
  const [cms, preview] = await Promise.all([getCms(locale), isPreview()]);
  const navHrefs: NavHrefs = {};
  for (const key of ["menu", "place", "whatsOn", "gallery", "findUs", "book"] as const) {
    const href = cms.href(`nav.${key}`, "");
    if (href) navHrefs[key] = href;
  }
  // Logo uploaded in the dashboard: picked up by <Logo /> through CSS variables
  const logo = cms.image("global.brand.logo");
  const logoVars = logo.src
    ? ({ "--logo-url": `url("${logo.src}")`, ...(logo.width && logo.height ? { "--logo-aspect": String(logo.width / logo.height) } : {}) } as CSSProperties)
    : undefined;
  const lines = hoursLines(hours, t as never);
  const links = linkVisibility(business);

  return (
    <html lang={locale} className={fontVariables} style={logoVars} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript() }} />
      </head>
      <body id="top" className="min-h-dvh">
        <a href="#main" className="sr-only-focusable fixed left-3 top-3 z-[100] bg-lola px-4 py-3 font-semibold text-ink">
          {tn("skip")}
        </a>
        <NextIntlClientProvider>
          <Intro />
          <Header hours={lines} instagramUrl={business.instagramUrl} navHrefs={navHrefs} />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          {isDemoMode() && <DemoBanner text={tc("demoBanner")} />}
          <Footer business={business} hours={lines} showPhone={links.phone} phoneNeedsVerification={links.phoneNeedsVerification} showDelivery={links.delivery} navHrefs={navHrefs} />
          <MobileBar navHrefs={navHrefs} />
          {preview && <PreviewBar locale={locale} />}
          <RevealObserver />
        </NextIntlClientProvider>
        <div className="mode-sweep" aria-hidden="true" />
        <RestaurantJsonLd business={business} hours={hours} locale={locale} />
      </body>
    </html>
  );
}
