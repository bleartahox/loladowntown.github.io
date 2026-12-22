import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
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

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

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
  const lines = hoursLines(hours, t as never);
  const links = linkVisibility(business);

  return (
    <html lang={locale} className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript() }} />
      </head>
      <body id="top" className="min-h-dvh">
        <a href="#main" className="sr-only-focusable fixed left-3 top-3 z-[100] bg-lola px-4 py-3 font-semibold text-ink">
          {tn("skip")}
        </a>
        <NextIntlClientProvider>
          <Intro />
          <Header hours={lines} instagramUrl={business.instagramUrl} />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          {isDemoMode() && <DemoBanner text={tc("demoBanner")} />}
          <Footer business={business} hours={lines} showPhone={links.phone} phoneNeedsVerification={links.phoneNeedsVerification} showDelivery={links.delivery} />
          <MobileBar />
          <RevealObserver />
        </NextIntlClientProvider>
        <div className="mode-sweep" aria-hidden="true" />
        <RestaurantJsonLd business={business} hours={hours} locale={locale} />
      </body>
    </html>
  );
}
