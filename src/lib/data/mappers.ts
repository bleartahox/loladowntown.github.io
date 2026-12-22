import type {
  Allergen,
  BusinessSettings,
  DietaryTag,
  GalleryImage,
  LolaEvent,
  MenuCategory,
  MenuItem,
  OpeningHoursRow,
  ReservationSettings,
  BookingWindow,
} from "@/types/content";
import { defaultBusiness } from "@/config/site";

/* Database rows (snake_case) → app types (camelCase). */

type Row = Record<string, unknown>;
const s = (v: unknown) => (typeof v === "string" ? v : "");
const ns = (v: unknown) => (typeof v === "string" && v.length ? v : null);
const loc = (sq: unknown, en: unknown) => (ns(sq) || ns(en) ? { sq: s(sq) || s(en), en: s(en) || s(sq) } : null);
const hhmm = (v: unknown) => (typeof v === "string" && v.length >= 5 ? v.slice(0, 5) : null);

export function mapCategory(r: Row): MenuCategory {
  return {
    id: s(r.id),
    slug: s(r.slug),
    kind: r.kind === "drinks" ? "drinks" : "food",
    name: { sq: s(r.name_sq), en: s(r.name_en) },
    description: loc(r.description_sq, r.description_en),
    sortOrder: Number(r.sort_order ?? 0),
    published: Boolean(r.published),
    highlight: r.highlight === "day" || r.highlight === "night" ? r.highlight : null,
  };
}

export function mapItem(r: Row): MenuItem {
  return {
    id: s(r.id),
    slug: s(r.slug),
    categoryId: s(r.category_id),
    name: { sq: s(r.name_sq), en: s(r.name_en) },
    description: loc(r.description_sq, r.description_en),
    ingredients: loc(r.ingredients_sq, r.ingredients_en),
    priceCents: typeof r.price_cents === "number" ? r.price_cents : null,
    imageUrl: ns(r.image_url),
    imageArt: null,
    available: Boolean(r.available),
    dietaryTags: (Array.isArray(r.dietary_tags) ? r.dietary_tags : []) as DietaryTag[],
    allergens: (Array.isArray(r.allergens) ? r.allergens : []) as Allergen[],
    allergensVerified: Boolean(r.allergens_verified),
    featured: Boolean(r.featured),
    sortOrder: Number(r.sort_order ?? 0),
    published: Boolean(r.published),
    isDemo: false,
  };
}

export function mapEvent(r: Row): LolaEvent {
  return {
    id: s(r.id),
    slug: s(r.slug),
    title: { sq: s(r.title_sq), en: s(r.title_en) },
    description: { sq: s(r.description_sq), en: s(r.description_en) },
    category: (s(r.category) || "live-music") as LolaEvent["category"],
    startsAt: s(r.starts_at),
    endsAt: ns(r.ends_at),
    performer: ns(r.performer),
    posterUrl: ns(r.poster_url),
    posterArt: null,
    ticketInfo: loc(r.ticket_info_sq, r.ticket_info_en),
    reservationEnabled: Boolean(r.reservation_enabled),
    status: (s(r.status) || "scheduled") as LolaEvent["status"],
    featured: Boolean(r.featured),
    published: Boolean(r.published),
    archived: Boolean(r.archived),
    isDemo: false,
  };
}

export function mapGallery(r: Row): GalleryImage {
  return {
    id: s(r.id),
    src: ns(r.src),
    art: null,
    alt: { sq: s(r.alt_sq), en: s(r.alt_en) },
    caption: loc(r.caption_sq, r.caption_en),
    category: (s(r.category) || "interior") as GalleryImage["category"],
    mode: (s(r.mode) || "both") as GalleryImage["mode"],
    width: Number(r.width ?? 1200),
    height: Number(r.height ?? 900),
    sortOrder: Number(r.sort_order ?? 0),
    published: Boolean(r.published),
  };
}

export function mapBusiness(r: Row | null): BusinessSettings {
  if (!r) return defaultBusiness;
  return {
    name: s(r.name) || defaultBusiness.name,
    phone: ns(r.phone),
    phoneVerified: Boolean(r.phone_verified),
    email: ns(r.email),
    addressStreet: s(r.address_street) || defaultBusiness.addressStreet,
    addressCity: s(r.address_city) || defaultBusiness.addressCity,
    addressCountry: s(r.address_country) || defaultBusiness.addressCountry,
    mapsUrl: s(r.maps_url) || defaultBusiness.mapsUrl,
    instagramUrl: s(r.instagram_url) || defaultBusiness.instagramUrl,
    instagramHandle: s(r.instagram_handle) || defaultBusiness.instagramHandle,
    deliveryUrl: ns(r.delivery_url),
    deliveryVerified: Boolean(r.delivery_verified),
    heroDayImage: ns(r.hero_day_image),
    heroNightImage: ns(r.hero_night_image),
  };
}

export function mapHours(r: Row): OpeningHoursRow {
  return {
    weekday: Number(r.weekday),
    closed: Boolean(r.closed),
    opensAt: hhmm(r.opens_at),
    closesAt: hhmm(r.closes_at),
    closesLate: Boolean(r.closes_late),
  };
}

export function mapReservationSettings(r: Row | null, blockedDates: string[], closedDates: string[]): ReservationSettings {
  const windows = (Array.isArray(r?.windows) ? r!.windows : []) as BookingWindow[];
  return {
    enabled: r ? Boolean(r.enabled) : false,
    timezone: s(r?.timezone) || "Europe/Belgrade",
    minPartySize: Number(r?.min_party_size ?? 1),
    maxPartySize: Number(r?.max_party_size ?? 10),
    slotIntervalMinutes: Number(r?.slot_interval_minutes ?? 30),
    minNoticeMinutes: Number(r?.min_notice_minutes ?? 120),
    maxDaysAhead: Number(r?.max_days_ahead ?? 60),
    windows: windows.filter(
      (w) => typeof w?.weekday === "number" && /^\d{2}:\d{2}$/.test(w.start) && /^\d{2}:\d{2}$/.test(w.end),
    ),
    blockedDates,
    closedDates,
  };
}
