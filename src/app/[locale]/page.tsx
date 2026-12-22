import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/home/Hero";
import { IntroSection } from "@/components/home/IntroSection";
import { PlaceSection } from "@/components/home/PlaceSection";
import { FoodSection } from "@/components/home/FoodSection";
import { DrinksSection } from "@/components/home/DrinksSection";
import { NightSection } from "@/components/home/NightSection";
import { EventsSection } from "@/components/home/EventsSection";
import { GallerySection } from "@/components/home/GallerySection";
import { TakeawaySection } from "@/components/home/TakeawaySection";
import { ReserveSection } from "@/components/home/ReserveSection";
import { LocationSection } from "@/components/home/LocationSection";
import { hoursLines } from "@/components/layout/HoursList";
import {
  getBusiness,
  getGallery,
  getMenu,
  getOpeningHours,
  getReservationSettings,
  getUpcomingEvents,
  linkVisibility,
} from "@/lib/data/public";
import { isDemoMode } from "@/lib/env";
import { pageMetadata } from "@/lib/seo";
import type { Locale, MenuItem } from "@/types/content";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "", absoluteTitle: true });
}

export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [business, hours, menu, events, gallery, booking, th, tc] = await Promise.all([
    getBusiness(),
    getOpeningHours(),
    getMenu(),
    getUpcomingEvents(),
    getGallery(),
    getReservationSettings(),
    getTranslations({ locale, namespace: "hours" }),
    getTranslations({ locale, namespace: "common" }),
  ]);

  const demo = isDemoMode();
  const placeholder = demo ? tc("photoPlaceholder") : undefined;
  const lines = hoursLines(hours, th as never);
  const links = linkVisibility(business);

  const catById = new Map(menu.categories.map((c) => [c.id, c]));
  const featuredFood = menu.items.filter((i) => i.featured && catById.get(i.categoryId)?.kind === "food");
  const byHighlight = (h: "day" | "night") => featuredFood.filter((i) => catById.get(i.categoryId)?.highlight === h);
  const fill = (primary: MenuItem[], rest: MenuItem[]) => [...primary, ...rest.filter((r) => !primary.includes(r))].slice(0, 4);
  const dayItems = fill(byHighlight("day"), featuredFood.filter((i) => catById.get(i.categoryId)?.highlight !== "night"));
  const nightItems = fill(byHighlight("night"), featuredFood.filter((i) => catById.get(i.categoryId)?.highlight !== "day"));
  const drinks = menu.items
    .filter((i) => i.featured && catById.get(i.categoryId)?.kind === "drinks" && (i.imageUrl || i.imageArt))
    .sort((a, b) => Number(catById.get(b.categoryId)?.slug === "cocktails") - Number(catById.get(a.categoryId)?.slug === "cocktails"));

  const instagram = { handle: business.instagramHandle, url: business.instagramUrl };

  return (
    <>
      <Hero hours={lines} heroDay={business.heroDayImage} heroNight={business.heroNightImage} placeholder={placeholder} />
      <IntroSection />
      <PlaceSection placeholder={placeholder} />
      {(dayItems.length > 0 || nightItems.length > 0) && (
        <FoodSection dayItems={dayItems} nightItems={nightItems} categories={menu.categories} placeholder={placeholder} />
      )}
      <DrinksSection drinks={drinks} placeholder={placeholder} />
      <NightSection placeholder={placeholder} />
      <EventsSection events={events.upcoming} isDemo={events.isDemo} instagram={instagram} />
      <GallerySection images={gallery.images} isDemo={gallery.isDemo} instagram={instagram} />
      {links.delivery && business.deliveryUrl && (
        <TakeawaySection deliveryUrl={business.deliveryUrl} needsVerification={links.deliveryNeedsVerification} placeholder={placeholder} />
      )}
      <ReserveSection settings={booking.settings} />
      <LocationSection business={business} hours={lines} links={links} />
    </>
  );
}
