/** Shared content types. Field names mirror the Supabase schema (camelCased). */

export type Locale = "sq" | "en";
export type Mode = "day" | "night";

export interface Localized {
  sq: string;
  en: string;
}

/**
 * Keys of the art-directed SVG placeholder scenes (src/components/art).
 * Used wherever an original photograph has not been supplied yet.
 */
export const ART_KEYS = [
  "arch-day",
  "arch-night",
  "door-day",
  "door-night",
  "cocktail-pink",
  "cocktail-red",
  "food-flash",
  "food-brunch",
  "food-plate",
  "mosaic",
  "speaker",
  "takeaway",
  "checker",
  "event-sax",
  "event-dj",
  "event-live",
] as const;
export type ArtKey = (typeof ART_KEYS)[number];

export type MenuKind = "food" | "drinks";

export const DIETARY_TAGS = ["vegetarian", "vegan", "gluten-free", "spicy"] as const;
export type DietaryTag = (typeof DIETARY_TAGS)[number];

/** The 14 allergens of EU Regulation 1169/2011 */
export const ALLERGENS = [
  "gluten",
  "crustaceans",
  "eggs",
  "fish",
  "peanuts",
  "soy",
  "milk",
  "nuts",
  "celery",
  "mustard",
  "sesame",
  "sulphites",
  "lupin",
  "molluscs",
] as const;
export type Allergen = (typeof ALLERGENS)[number];

export interface MenuCategory {
  id: string;
  slug: string;
  kind: MenuKind;
  name: Localized;
  description: Localized | null;
  sortOrder: number;
  published: boolean;
  /** Visual emphasis in day or night mode (presentation only) */
  highlight: Mode | null;
}

export interface MenuItem {
  id: string;
  slug: string;
  categoryId: string;
  name: Localized;
  description: Localized | null;
  ingredients: Localized | null;
  /** Integer cents (EUR). null = price not yet verified */
  priceCents: number | null;
  imageUrl: string | null;
  imageArt: ArtKey | null;
  available: boolean;
  dietaryTags: DietaryTag[];
  allergens: Allergen[];
  /** Only show allergen information when the owner has verified it */
  allergensVerified: boolean;
  featured: boolean;
  sortOrder: number;
  published: boolean;
  isDemo: boolean;
}

export type EventStatus = "scheduled" | "few_tables" | "sold_out" | "cancelled";
export type EventCategory = "live-music" | "saxophone" | "dj" | "special" | "cocktails" | "seasonal";

export interface LolaEvent {
  id: string;
  slug: string;
  title: Localized;
  description: Localized;
  category: EventCategory;
  /** ISO timestamp (UTC) */
  startsAt: string;
  endsAt: string | null;
  performer: string | null;
  posterUrl: string | null;
  posterArt: ArtKey | null;
  ticketInfo: Localized | null;
  reservationEnabled: boolean;
  status: EventStatus;
  featured: boolean;
  published: boolean;
  archived: boolean;
  isDemo: boolean;
}

export type GalleryCategory = "interior" | "entrance" | "drinks" | "food" | "details" | "people" | "night";

export interface GalleryImage {
  id: string;
  src: string | null;
  art: ArtKey | null;
  alt: Localized;
  caption: Localized | null;
  category: GalleryCategory;
  mode: Mode | "both";
  width: number;
  height: number;
  sortOrder: number;
  published: boolean;
}

export interface OpeningHoursRow {
  /** 0 = Sunday … 6 = Saturday */
  weekday: number;
  closed: boolean;
  opensAt: string | null;
  /** null with closesLate=true means "Till late" (no invented closing time) */
  closesAt: string | null;
  closesLate: boolean;
}

export interface SpecialHours {
  date: string;
  closed: boolean;
  opensAt: string | null;
  closesAt: string | null;
  note: Localized | null;
}

export interface BusinessSettings {
  name: string;
  phone: string | null;
  phoneVerified: boolean;
  email: string | null;
  addressStreet: string;
  addressCity: string;
  addressCountry: string;
  mapsUrl: string;
  instagramUrl: string;
  instagramHandle: string;
  deliveryUrl: string | null;
  deliveryVerified: boolean;
  /** Optional original photographs for the hero (admin: Settings) */
  heroDayImage: string | null;
  heroNightImage: string | null;
}

export interface BookingWindow {
  weekday: number;
  /** HH:MM local time (Europe/Belgrade) */
  start: string;
  /** HH:MM local time, last bookable slot. Same day only. */
  end: string;
}

export interface ReservationSettings {
  enabled: boolean;
  timezone: string;
  minPartySize: number;
  maxPartySize: number;
  slotIntervalMinutes: number;
  minNoticeMinutes: number;
  maxDaysAhead: number;
  windows: BookingWindow[];
  blockedDates: string[];
  /** Dates closed via special opening hours (holiday exceptions) */
  closedDates: string[];
}

export type ReservationStatus = "pending" | "confirmed" | "declined" | "cancelled" | "completed" | "no_show";

export const OCCASIONS = ["birthday", "anniversary", "date", "business", "celebration", "other"] as const;
export type Occasion = (typeof OCCASIONS)[number];
