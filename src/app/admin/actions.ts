"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { ALLERGENS, DIETARY_TAGS } from "@/types/content";
import { isDateString, isTimeString, zonedTimeToUtc } from "@/lib/time";

/* ─────────────────────────────────────────────────────────────
 * Every action starts with requireAdmin() (server-side check),
 * and RLS re-checks is_admin() in the database.
 * ───────────────────────────────────────────────────────────── */

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const opt = (fd: FormData, k: string) => str(fd, k) || null;
const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";
const int = (fd: FormData, k: string, fallback = 0) => {
  const n = Number.parseInt(str(fd, k), 10);
  return Number.isFinite(n) ? n : fallback;
};
const slugify = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/ë/g, "e")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

function done(path: string, message: string, ok = true): never {
  revalidatePath("/", "layout");
  redirect(`${path}${path.includes("?") ? "&" : "?"}${ok ? "ok" : "error"}=${encodeURIComponent(message)}`);
}
function failed(path: string, message: string): never {
  redirect(`${path}${path.includes("?") ? "&" : "?"}error=${encodeURIComponent(message)}`);
}

/** Euro string ("8,50" / "8.50" / "") → integer cents or null */
function priceToCents(raw: string): number | null | "invalid" {
  if (!raw) return null;
  const n = Number(raw.replace(",", ".").replace(/[€\s]/g, ""));
  if (!Number.isFinite(n) || n < 0 || n > 1000) return "invalid";
  return Math.round(n * 100);
}

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
async function uploadImage(file: FormDataEntryValue | null, folder: string): Promise<string | null> {
  if (!(file instanceof File) || file.size === 0) return null;
  if (!IMAGE_TYPES.includes(file.type)) throw new Error("Please upload a JPG, PNG, WebP or AVIF image.");
  if (file.size > 8 * 1024 * 1024) throw new Error("Images must be under 8 MB.");
  const { db } = await requireAdmin();
  const ext = file.type.split("/")[1].replace("jpeg", "jpg");
  const path = `${folder}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  const { error } = await db.storage.from("media").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) throw new Error(`Upload failed: ${error.message}`);
  return db.storage.from("media").getPublicUrl(path).data.publicUrl;
}

/* ── Auth ─────────────────────────────────────────────────── */
export async function signOut() {
  const { db } = await requireAdmin();
  await db.auth.signOut();
  redirect("/admin/login");
}

/* ── Reservations ─────────────────────────────────────────── */
const STATUSES = ["pending", "confirmed", "declined", "cancelled", "completed", "no_show"] as const;

export async function setReservationStatus(fd: FormData) {
  const { db, user } = await requireAdmin();
  const id = z.uuid().safeParse(str(fd, "id"));
  const status = z.enum(STATUSES).safeParse(str(fd, "status"));
  const back = str(fd, "back") || "/admin/reservations";
  if (!id.success || !status.success) failed(back, "Invalid request");
  const { error } = await db
    .from("reservations")
    .update({ status: status.data, status_changed_at: new Date().toISOString(), status_changed_by: user.id })
    .eq("id", id.data);
  if (error) failed(back, error.message);
  done(back, `Marked as ${status.data.replace("_", "-")}`);
}

export async function saveReservationNote(fd: FormData) {
  const { db } = await requireAdmin();
  const id = z.uuid().safeParse(str(fd, "id"));
  const back = str(fd, "back") || "/admin/reservations";
  if (!id.success) failed(back, "Invalid request");
  const { error } = await db.from("reservations").update({ internal_notes: str(fd, "internal_notes").slice(0, 2000) || null }).eq("id", id.data);
  if (error) failed(back, error.message);
  done(back, "Note saved");
}

/* ── Menu ─────────────────────────────────────────────────── */
export async function saveMenuItem(fd: FormData) {
  const { db } = await requireAdmin();
  const id = str(fd, "id");
  const back = id ? `/admin/menu/${id}` : "/admin/menu/new";
  const nameSq = str(fd, "name_sq");
  const nameEn = str(fd, "name_en");
  if (!nameSq || !nameEn) failed(back, "Both names (Albanian and English) are required.");
  const categoryId = z.uuid().safeParse(str(fd, "category_id"));
  if (!categoryId.success) failed(back, "Choose a category.");
  const price = priceToCents(str(fd, "price"));
  if (price === "invalid") failed(back, "Price must be a number in euro, e.g. 8.50");

  let imageUrl = opt(fd, "image_url");
  try {
    imageUrl = (await uploadImage(fd.get("image"), "menu")) ?? imageUrl;
  } catch (e) {
    failed(back, (e as Error).message);
  }
  if (bool(fd, "remove_image")) imageUrl = null;

  const allergens = fd.getAll("allergens").map(String).filter((a) => (ALLERGENS as readonly string[]).includes(a));
  const tags = fd.getAll("dietary_tags").map(String).filter((a) => (DIETARY_TAGS as readonly string[]).includes(a));

  const row = {
    slug: slugify(str(fd, "slug") || nameEn),
    category_id: categoryId.data,
    name_sq: nameSq.slice(0, 120),
    name_en: nameEn.slice(0, 120),
    description_sq: opt(fd, "description_sq"),
    description_en: opt(fd, "description_en"),
    ingredients_sq: opt(fd, "ingredients_sq"),
    ingredients_en: opt(fd, "ingredients_en"),
    price_cents: price,
    image_url: imageUrl,
    available: bool(fd, "available"),
    dietary_tags: tags,
    allergens,
    allergens_verified: bool(fd, "allergens_verified"),
    featured: bool(fd, "featured"),
    sort_order: int(fd, "sort_order"),
    published: bool(fd, "published"),
  };
  const res = id ? await db.from("menu_items").update(row).eq("id", id).select("id").single() : await db.from("menu_items").insert(row).select("id").single();
  if (res.error) failed(back, res.error.code === "23505" ? "That URL name (slug) is already used." : res.error.message);
  done(`/admin/menu/${res.data.id}`, "Dish saved");
}

export async function deleteMenuItem(fd: FormData) {
  const { db } = await requireAdmin();
  const id = str(fd, "id");
  const { error } = await db.from("menu_items").delete().eq("id", id);
  if (error) failed(`/admin/menu/${id}`, error.message);
  done("/admin/menu", "Dish deleted");
}

export async function quickToggleMenuItem(fd: FormData) {
  const { db } = await requireAdmin();
  const id = str(fd, "id");
  const field = str(fd, "field");
  if (!["available", "published", "featured"].includes(field)) failed("/admin/menu", "Invalid field");
  const { error } = await db.from("menu_items").update({ [field]: str(fd, "value") === "true" }).eq("id", id);
  if (error) failed("/admin/menu", error.message);
  done(str(fd, "back") || "/admin/menu", "Updated");
}

export async function moveMenuItem(fd: FormData) {
  const { db } = await requireAdmin();
  const id = str(fd, "id");
  const dir = str(fd, "dir") === "up" ? -1 : 1;
  const { data: item } = await db.from("menu_items").select("id, category_id, sort_order").eq("id", id).single();
  if (!item) failed("/admin/menu", "Not found");
  const { data: siblings } = await db.from("menu_items").select("id, sort_order").eq("category_id", item.category_id).order("sort_order").order("name_en");
  const list = siblings ?? [];
  const i = list.findIndex((s) => s.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) done(str(fd, "back") || "/admin/menu", "Already at the edge");
  [list[i], list[j]] = [list[j], list[i]];
  // Renumber the category so order is always explicit
  for (let k = 0; k < list.length; k++) {
    if (list[k].sort_order !== k * 10) await db.from("menu_items").update({ sort_order: k * 10 }).eq("id", list[k].id);
  }
  done(str(fd, "back") || "/admin/menu", "Order updated");
}

export async function saveCategory(fd: FormData) {
  const { db } = await requireAdmin();
  const id = str(fd, "id");
  const nameEn = str(fd, "name_en");
  const nameSq = str(fd, "name_sq");
  if (!nameEn || !nameSq) failed("/admin/menu/categories", "Both names are required.");
  const kind = str(fd, "kind") === "drinks" ? "drinks" : "food";
  const highlight = ["day", "night"].includes(str(fd, "highlight")) ? str(fd, "highlight") : null;
  const row = {
    slug: slugify(str(fd, "slug") || nameEn),
    kind,
    name_sq: nameSq,
    name_en: nameEn,
    description_sq: opt(fd, "description_sq"),
    description_en: opt(fd, "description_en"),
    highlight,
    sort_order: int(fd, "sort_order"),
    published: bool(fd, "published"),
  };
  const { error } = id ? await db.from("menu_categories").update(row).eq("id", id) : await db.from("menu_categories").insert(row);
  if (error) failed("/admin/menu/categories", error.code === "23505" ? "That slug is already used." : error.message);
  done("/admin/menu/categories", "Category saved");
}

export async function deleteCategory(fd: FormData) {
  const { db } = await requireAdmin();
  const { error } = await db.from("menu_categories").delete().eq("id", str(fd, "id"));
  if (error) failed("/admin/menu/categories", error.code === "23503" ? "Move or delete the dishes in this category first." : error.message);
  done("/admin/menu/categories", "Category deleted");
}

/* ── Events ───────────────────────────────────────────────── */
export async function saveEvent(fd: FormData) {
  const { db } = await requireAdmin();
  const id = str(fd, "id");
  const back = id ? `/admin/events/${id}` : "/admin/events/new";
  const titleSq = str(fd, "title_sq");
  const titleEn = str(fd, "title_en");
  if (!titleSq || !titleEn) failed(back, "Both titles are required.");
  const date = str(fd, "date");
  const time = str(fd, "time");
  if (!isDateString(date) || !isTimeString(time)) failed(back, "Choose a valid date and start time.");
  const endTime = str(fd, "end_time");
  const startsAt = zonedTimeToUtc(date, time);
  let endsAt: Date | null = null;
  if (endTime) {
    if (!isTimeString(endTime)) failed(back, "End time is not valid.");
    endsAt = zonedTimeToUtc(date, endTime);
    if (endsAt <= startsAt) endsAt = new Date(endsAt.getTime() + 24 * 3600_000); // ends after midnight
  }
  let posterUrl = opt(fd, "poster_url");
  try {
    posterUrl = (await uploadImage(fd.get("poster"), "events")) ?? posterUrl;
  } catch (e) {
    failed(back, (e as Error).message);
  }
  if (bool(fd, "remove_poster")) posterUrl = null;
  const categories = ["live-music", "saxophone", "dj", "special", "cocktails", "seasonal"];
  const statuses = ["scheduled", "few_tables", "sold_out", "cancelled"];
  const row = {
    slug: slugify(str(fd, "slug") || `${titleEn}-${date}`),
    title_sq: titleSq,
    title_en: titleEn,
    description_sq: str(fd, "description_sq"),
    description_en: str(fd, "description_en"),
    category: categories.includes(str(fd, "category")) ? str(fd, "category") : "live-music",
    starts_at: startsAt.toISOString(),
    ends_at: endsAt?.toISOString() ?? null,
    performer: opt(fd, "performer"),
    poster_url: posterUrl,
    ticket_info_sq: opt(fd, "ticket_info_sq"),
    ticket_info_en: opt(fd, "ticket_info_en"),
    reservation_enabled: bool(fd, "reservation_enabled"),
    status: statuses.includes(str(fd, "status")) ? str(fd, "status") : "scheduled",
    featured: bool(fd, "featured"),
    published: bool(fd, "published"),
    archived: bool(fd, "archived"),
  };
  const res = id ? await db.from("events").update(row).eq("id", id).select("id").single() : await db.from("events").insert(row).select("id").single();
  if (res.error) failed(back, res.error.code === "23505" ? "That URL name (slug) is already used." : res.error.message);
  done(`/admin/events/${res.data.id}`, "Event saved");
}

export async function eventQuickAction(fd: FormData) {
  const { db } = await requireAdmin();
  const id = str(fd, "id");
  const action = str(fd, "action");
  const patch: Record<string, unknown> =
    action === "cancel" ? { status: "cancelled" } : action === "archive" ? { archived: true, featured: false } : action === "unarchive" ? { archived: false } : action === "publish" ? { published: true } : action === "unpublish" ? { published: false } : {};
  if (!Object.keys(patch).length) failed("/admin/events", "Unknown action");
  const { error } = await db.from("events").update(patch).eq("id", id);
  if (error) failed("/admin/events", error.message);
  done(str(fd, "back") || "/admin/events", "Event updated");
}

export async function archivePastEvents() {
  const { db } = await requireAdmin();
  const cutoff = new Date(Date.now() - 12 * 3600_000).toISOString();
  const { error, count } = await db.from("events").update({ archived: true, featured: false }, { count: "exact" }).lt("starts_at", cutoff).eq("archived", false);
  if (error) failed("/admin/events", error.message);
  done("/admin/events", `${count ?? 0} past event(s) archived`);
}

export async function deleteEvent(fd: FormData) {
  const { db } = await requireAdmin();
  const { error } = await db.from("events").delete().eq("id", str(fd, "id"));
  if (error) failed("/admin/events", error.message);
  done("/admin/events", "Event deleted");
}

/* ── Gallery ──────────────────────────────────────────────── */
export async function addGalleryImage(fd: FormData) {
  const { db } = await requireAdmin();
  const altSq = str(fd, "alt_sq");
  const altEn = str(fd, "alt_en");
  if (altSq.length < 3 || altEn.length < 3) failed("/admin/gallery", "Describe the photo in both languages (alt text) so everyone can enjoy it.");
  const width = int(fd, "width");
  const height = int(fd, "height");
  let src: string | null = null;
  try {
    src = await uploadImage(fd.get("file"), "gallery");
  } catch (e) {
    failed("/admin/gallery", (e as Error).message);
  }
  if (!src) failed("/admin/gallery", "Choose a photo to upload.");
  const { data: last } = await db.from("gallery_images").select("sort_order").order("sort_order", { ascending: false }).limit(1);
  const { error } = await db.from("gallery_images").insert({
    src,
    alt_sq: altSq,
    alt_en: altEn,
    caption_sq: opt(fd, "caption_sq"),
    caption_en: opt(fd, "caption_en"),
    category: str(fd, "category") || "interior",
    mode: ["day", "night", "both"].includes(str(fd, "mode")) ? str(fd, "mode") : "both",
    width: width > 0 ? width : 1600,
    height: height > 0 ? height : 1200,
    sort_order: (last?.[0]?.sort_order ?? 0) + 10,
    published: bool(fd, "published"),
  });
  if (error) failed("/admin/gallery", error.message);
  done("/admin/gallery", "Photo added");
}

export async function updateGalleryImage(fd: FormData) {
  const { db } = await requireAdmin();
  const id = str(fd, "id");
  const altSq = str(fd, "alt_sq");
  const altEn = str(fd, "alt_en");
  if (altSq.length < 3 || altEn.length < 3) failed("/admin/gallery", "Alt text is required in both languages.");
  const { error } = await db
    .from("gallery_images")
    .update({
      alt_sq: altSq,
      alt_en: altEn,
      caption_sq: opt(fd, "caption_sq"),
      caption_en: opt(fd, "caption_en"),
      category: str(fd, "category") || "interior",
      mode: ["day", "night", "both"].includes(str(fd, "mode")) ? str(fd, "mode") : "both",
      sort_order: int(fd, "sort_order"),
      published: bool(fd, "published"),
    })
    .eq("id", id);
  if (error) failed("/admin/gallery", error.message);
  done("/admin/gallery", "Photo updated");
}

export async function deleteGalleryImage(fd: FormData) {
  const { db } = await requireAdmin();
  const id = str(fd, "id");
  const { data } = await db.from("gallery_images").select("src").eq("id", id).single();
  const { error } = await db.from("gallery_images").delete().eq("id", id);
  if (error) failed("/admin/gallery", error.message);
  const marker = "/storage/v1/object/public/media/";
  if (data?.src?.includes(marker)) await db.storage.from("media").remove([data.src.split(marker)[1]]);
  done("/admin/gallery", "Photo deleted");
}

/* ── Settings ─────────────────────────────────────────────── */
export async function saveBusiness(fd: FormData) {
  const { db } = await requireAdmin();
  const https = (v: string | null) => (v && !/^https:\/\//.test(v) ? "invalid" : v);
  const maps = https(opt(fd, "maps_url"));
  const ig = https(opt(fd, "instagram_url"));
  const delivery = https(opt(fd, "delivery_url"));
  if (maps === "invalid" || ig === "invalid" || delivery === "invalid" || !maps || !ig) failed("/admin/settings", "Links must start with https://");
  let heroDay = opt(fd, "hero_day_image");
  let heroNight = opt(fd, "hero_night_image");
  try {
    heroDay = (await uploadImage(fd.get("hero_day_file"), "hero")) ?? heroDay;
    heroNight = (await uploadImage(fd.get("hero_night_file"), "hero")) ?? heroNight;
  } catch (e) {
    failed("/admin/settings", (e as Error).message);
  }
  const { error } = await db
    .from("business_settings")
    .update({
      phone: opt(fd, "phone"),
      phone_verified: bool(fd, "phone_verified"),
      email: opt(fd, "email"),
      address_street: str(fd, "address_street"),
      address_city: str(fd, "address_city"),
      address_country: str(fd, "address_country"),
      maps_url: maps,
      instagram_url: ig,
      instagram_handle: str(fd, "instagram_handle"),
      delivery_url: delivery,
      delivery_verified: bool(fd, "delivery_verified"),
      hero_day_image: heroDay,
      hero_night_image: heroNight,
    })
    .eq("id", 1);
  if (error) failed("/admin/settings", error.message);
  done("/admin/settings", "Business details saved");
}

export async function saveOpeningHours(fd: FormData) {
  const { db } = await requireAdmin();
  const rows = [0, 1, 2, 3, 4, 5, 6].map((d) => {
    const closed = bool(fd, `closed_${d}`);
    const late = bool(fd, `late_${d}`);
    const opens = str(fd, `opens_${d}`);
    const closes = str(fd, `closes_${d}`);
    return {
      weekday: d,
      closed,
      opens_at: closed ? null : opens || null,
      closes_at: closed || late ? null : closes || null,
      closes_late: !closed && late,
    };
  });
  if (rows.some((r) => !r.closed && !r.opens_at)) failed("/admin/settings#hours", "Each open day needs an opening time.");
  const { error } = await db.from("opening_hours").upsert(rows);
  if (error) failed("/admin/settings#hours", error.message);
  done("/admin/settings#hours", "Opening hours saved");
}

export async function addSpecialHours(fd: FormData) {
  const { db } = await requireAdmin();
  const date = str(fd, "date");
  if (!isDateString(date)) failed("/admin/settings#special", "Choose a date.");
  const closed = bool(fd, "closed");
  const { error } = await db.from("special_opening_hours").upsert(
    { date, closed, opens_at: closed ? null : opt(fd, "opens_at"), closes_at: closed ? null : opt(fd, "closes_at"), note_sq: opt(fd, "note_sq"), note_en: opt(fd, "note_en") },
    { onConflict: "date" },
  );
  if (error) failed("/admin/settings#special", error.message);
  done("/admin/settings#special", "Exception saved");
}

export async function deleteSpecialHours(fd: FormData) {
  const { db } = await requireAdmin();
  await db.from("special_opening_hours").delete().eq("id", str(fd, "id"));
  done("/admin/settings#special", "Exception removed");
}

export async function saveBookingRules(fd: FormData) {
  const { db } = await requireAdmin();
  const windows: { weekday: number; start: string; end: string }[] = [];
  for (let d = 0; d < 7; d++) {
    for (const slot of [1, 2]) {
      const start = str(fd, `w${d}_${slot}_start`);
      const end = str(fd, `w${d}_${slot}_end`);
      if (!start && !end) continue;
      if (!isTimeString(start) || !isTimeString(end) || end <= start) failed("/admin/settings#booking", "Each booking window needs a start and a later end time (same day).");
      windows.push({ weekday: d, start, end });
    }
  }
  const min = int(fd, "min_party_size", 1);
  const max = int(fd, "max_party_size", 10);
  if (min < 1 || max < min || max > 100) failed("/admin/settings#booking", "Check the guest limits.");
  const { error } = await db
    .from("reservation_settings")
    .update({
      enabled: bool(fd, "enabled"),
      min_party_size: min,
      max_party_size: max,
      slot_interval_minutes: Math.min(240, Math.max(5, int(fd, "slot_interval_minutes", 30))),
      min_notice_minutes: Math.min(10080, Math.max(0, int(fd, "min_notice_minutes", 120))),
      max_days_ahead: Math.min(365, Math.max(1, int(fd, "max_days_ahead", 60))),
      windows,
    })
    .eq("id", 1);
  if (error) failed("/admin/settings#booking", error.message);
  done("/admin/settings#booking", "Booking rules saved");
}

export async function addBlockedDate(fd: FormData) {
  const { db } = await requireAdmin();
  const date = str(fd, "date");
  if (!isDateString(date)) failed("/admin/settings#blocked", "Choose a date.");
  const { error } = await db.from("blocked_dates").upsert({ date, reason: opt(fd, "reason") }, { onConflict: "date" });
  if (error) failed("/admin/settings#blocked", error.message);
  done("/admin/settings#blocked", "Date blocked for online requests");
}

export async function deleteBlockedDate(fd: FormData) {
  const { db } = await requireAdmin();
  await db.from("blocked_dates").delete().eq("id", str(fd, "id"));
  done("/admin/settings#blocked", "Date unblocked");
}

export async function saveContentSection(fd: FormData) {
  const { db } = await requireAdmin();
  const key = str(fd, "key");
  if (!/^[a-z0-9_.-]+$/.test(key)) failed("/admin/settings#content", "Invalid key");
  const valueSq = str(fd, "value_sq");
  const valueEn = str(fd, "value_en");
  const { error } =
    !valueSq && !valueEn
      ? await db.from("content_sections").delete().eq("key", key)
      : await db.from("content_sections").upsert({ key, value_sq: valueSq, value_en: valueEn, published: true });
  if (error) failed("/admin/settings#content", error.message);
  done("/admin/settings#content", !valueSq && !valueEn ? "Reset to default text" : "Homepage text saved");
}
