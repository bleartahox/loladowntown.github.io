import "server-only";
import { cache } from "react";
import type {
  BusinessSettings,
  GalleryImage,
  LolaEvent,
  MenuCategory,
  MenuItem,
  OpeningHoursRow,
  ReservationSettings,
} from "@/types/content";
import { hasSupabase } from "@/lib/env";
import { publicClient } from "@/lib/supabase/clients";
import { defaultBusiness, defaultOpeningHours } from "@/config/site";
import { demoCategories, demoItems } from "@/content/demo/menu";
import { demoEvents } from "@/content/demo/events";
import { demoGallery } from "@/content/demo/gallery";
import { demoReservationSettings } from "@/content/demo/reservation-settings";
import {
  mapBusiness,
  mapCategory,
  mapEvent,
  mapGallery,
  mapHours,
  mapItem,
  mapReservationSettings,
} from "./mappers";
import { todayLocal } from "@/lib/time";

/**
 * Public data access. Demo content is used ONLY when Supabase is not
 * configured. With Supabase configured, a failed query returns an empty
 * result (pages show their empty states); demo data never leaks into
 * production.
 */

function logError(scope: string, error: unknown) {
  console.error(`[data:${scope}]`, error instanceof Error ? error.message : error);
}

export const getBusiness = cache(async (): Promise<BusinessSettings> => {
  if (!hasSupabase()) return defaultBusiness;
  const { data, error } = await publicClient().from("business_settings").select("*").eq("id", 1).maybeSingle();
  if (error) logError("business", error);
  return mapBusiness(data);
});

export const getOpeningHours = cache(async (): Promise<OpeningHoursRow[]> => {
  if (!hasSupabase()) return defaultOpeningHours;
  const { data, error } = await publicClient().from("opening_hours").select("*").order("weekday");
  if (error || !data?.length) {
    if (error) logError("hours", error);
    return defaultOpeningHours;
  }
  return data.map(mapHours);
});

export interface MenuData {
  categories: MenuCategory[];
  items: MenuItem[];
  isDemo: boolean;
}

export const getMenu = cache(async (): Promise<MenuData> => {
  if (!hasSupabase()) {
    const used = new Set(demoItems.map((i) => i.categoryId));
    return { categories: demoCategories.filter((c) => used.has(c.id)), items: demoItems, isDemo: true };
  }
  const db = publicClient();
  const [cats, items] = await Promise.all([
    db.from("menu_categories").select("*").eq("published", true).order("sort_order"),
    db.from("menu_items").select("*").eq("published", true).order("sort_order"),
  ]);
  if (cats.error) logError("menu_categories", cats.error);
  if (items.error) logError("menu_items", items.error);
  const mappedItems = (items.data ?? []).map(mapItem);
  const used = new Set(mappedItems.map((i) => i.categoryId));
  // Only show categories that contain published items
  const categories = (cats.data ?? []).map(mapCategory).filter((c) => used.has(c.id));
  return { categories, items: mappedItems.filter((i) => categories.some((c) => c.id === i.categoryId)), isDemo: false };
});

export async function getMenuItem(slug: string): Promise<{ item: MenuItem; category: MenuCategory } | null> {
  const menu = await getMenu();
  const item = menu.items.find((i) => i.slug === slug);
  if (!item) return null;
  const category = menu.categories.find((c) => c.id === item.categoryId);
  return category ? { item, category } : null;
}

export interface EventsData {
  upcoming: LolaEvent[];
  isDemo: boolean;
}

/** Upcoming published events only: past events are never shown as upcoming. */
export const getUpcomingEvents = cache(async (): Promise<EventsData> => {
  const now = new Date();
  if (!hasSupabase()) {
    return { upcoming: demoEvents(now).filter((e) => new Date(e.startsAt) >= now), isDemo: true };
  }
  // Include events that started within the last 4 hours (still on tonight)
  const from = new Date(now.getTime() - 4 * 3600_000).toISOString();
  const { data, error } = await publicClient()
    .from("events")
    .select("*")
    .eq("published", true)
    .eq("archived", false)
    .gte("starts_at", from)
    .order("starts_at")
    .limit(30);
  if (error) logError("events", error);
  return { upcoming: (data ?? []).map(mapEvent), isDemo: false };
});

export async function getEvent(slug: string): Promise<LolaEvent | null> {
  if (!hasSupabase()) return demoEvents().find((e) => e.slug === slug) ?? null;
  const { data, error } = await publicClient()
    .from("events")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) logError("event", error);
  return data ? mapEvent(data) : null;
}

export const getGallery = cache(async (): Promise<{ images: GalleryImage[]; isDemo: boolean }> => {
  if (!hasSupabase()) return { images: demoGallery, isDemo: true };
  const { data, error } = await publicClient()
    .from("gallery_images")
    .select("*")
    .eq("published", true)
    .order("sort_order")
    .limit(60);
  if (error) logError("gallery", error);
  return { images: (data ?? []).map(mapGallery), isDemo: false };
});

export const getReservationSettings = cache(async (): Promise<{ settings: ReservationSettings; isDemo: boolean }> => {
  if (!hasSupabase()) return { settings: demoReservationSettings, isDemo: true };
  const db = publicClient();
  const today = todayLocal();
  const [settings, blocked, special] = await Promise.all([
    db.from("reservation_settings").select("*").eq("id", 1).maybeSingle(),
    db.from("blocked_dates").select("date").gte("date", today),
    db.from("special_opening_hours").select("date, closed").gte("date", today).eq("closed", true),
  ]);
  if (settings.error) logError("reservation_settings", settings.error);
  return {
    settings: mapReservationSettings(
      settings.data,
      (blocked.data ?? []).map((r) => String(r.date)),
      (special.data ?? []).map((r) => String(r.date)),
    ),
    isDemo: false,
  };
});

/** Editable homepage copy (content_sections). Returns key → {sq,en} */
export const getContentOverrides = cache(async (): Promise<Record<string, { sq: string; en: string }>> => {
  if (!hasSupabase()) return {};
  const { data, error } = await publicClient().from("content_sections").select("*").eq("published", true);
  if (error) logError("content", error);
  const out: Record<string, { sq: string; en: string }> = {};
  for (const r of data ?? []) out[String(r.key)] = { sq: String(r.value_sq ?? ""), en: String(r.value_en ?? "") };
  return out;
});

/** Whether contact/delivery links may be shown (verified, or demo preview). */
export function linkVisibility(business: BusinessSettings) {
  const demo = !hasSupabase();
  return {
    phone: Boolean(business.phone) && (business.phoneVerified || demo),
    phoneNeedsVerification: !business.phoneVerified,
    delivery: Boolean(business.deliveryUrl) && (business.deliveryVerified || demo),
    deliveryNeedsVerification: !business.deliveryVerified,
  };
}
