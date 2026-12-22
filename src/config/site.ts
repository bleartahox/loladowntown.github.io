import type { BusinessSettings, OpeningHoursRow } from "@/types/content";

/**
 * ─────────────────────────────────────────────────────────────
 * CENTRAL BUSINESS CONFIGURATION
 * Default values used in demo mode and as fall-backs. In production
 * the admin dashboard (business_settings / opening_hours tables) is
 * the source of truth.
 *
 * ⚠ OWNER VERIFICATION REQUIRED before launch:
 *   - phone            (preliminary number from the brief)
 *   - deliveryUrl      (potential Wolt link from the brief)
 * Both stay hidden in production until marked verified.
 * ─────────────────────────────────────────────────────────────
 */

const ADDRESS_QUERY = "Lola Downtown, Rr. Ali Pashë Tepelena, Prishtina, Kosovo";

export const siteConfig = {
  name: "Lola Downtown",
  shortName: "Lola",
  timezone: "Europe/Belgrade",
  defaultLocale: "sq" as const,
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),

  /** Visual day/night theme rule (Prishtina local time). NOT business hours. */
  theme: {
    dayStartsAtHour: 6,
    nightStartsAtHour: 18,
  },

  brand: {
    /**
     * Path to the original KING lola. logo (SVG preferred), e.g.
     * "/brand/logo/king-lola.svg". While null, a temporary hand-lettered
     * placeholder is rendered (see ASSETS.md).
     */
    logoSrc: "/brand/logo/king-lola.png" as string | null,
    logoAspect: 0.917,
  },
} as const;

export const defaultBusiness: BusinessSettings = {
  name: "LOLA DOWNTOWN",
  phone: "+383 43 843 481", // ⚠ preliminary, verify with owner
  phoneVerified: process.env.NEXT_PUBLIC_PHONE_VERIFIED === "true",
  email: null,
  addressStreet: "Rr. Ali Pashë Tepelena",
  addressCity: "Prishtina",
  addressCountry: "Kosovo",
  // Encoded search link (no invented pin). Replace with the exact Google Maps place link when available.
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS_QUERY)}`,
  instagramUrl: "https://www.instagram.com/lola.downtown/",
  instagramHandle: "@lola.downtown",
  deliveryUrl: "https://wolt.com/en/xkx/pristina/restaurant/lola-2", // ⚠ verify with owner
  deliveryVerified: process.env.NEXT_PUBLIC_DELIVERY_VERIFIED === "true",
  heroDayImage: null,
  heroNightImage: null,
};

/**
 * Opening hours as published in the Instagram biography.
 * "Till late" is preserved; no closing time is invented.
 */
export const defaultOpeningHours: OpeningHoursRow[] = [
  { weekday: 0, closed: false, opensAt: "17:00", closesAt: null, closesLate: false }, // Sunday: "From 17:00"
  { weekday: 1, closed: false, opensAt: "08:00", closesAt: null, closesLate: true },
  { weekday: 2, closed: false, opensAt: "08:00", closesAt: null, closesLate: true },
  { weekday: 3, closed: false, opensAt: "08:00", closesAt: null, closesLate: true },
  { weekday: 4, closed: false, opensAt: "08:00", closesAt: null, closesLate: true },
  { weekday: 5, closed: false, opensAt: "08:00", closesAt: null, closesLate: true },
  { weekday: 6, closed: false, opensAt: "08:00", closesAt: null, closesLate: true },
];

export function directionsUrl(): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(ADDRESS_QUERY)}`;
}
