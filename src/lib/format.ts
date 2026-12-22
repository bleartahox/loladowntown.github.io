import type { Locale, Localized, OpeningHoursRow } from "@/types/content";
import { LOLA_TZ } from "@/lib/time";

export function l(value: Localized | null | undefined, locale: Locale): string {
  if (!value) return "";
  return value[locale] || value.sq || value.en || "";
}

const intlLocale = (locale: Locale) => (locale === "sq" ? "sq-XK" : "en-GB");

export function formatPrice(cents: number | null, locale: Locale): string | null {
  if (cents === null || cents === undefined) return null;
  return new Intl.NumberFormat(intlLocale(locale), {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export function formatEventDate(iso: string, locale: Locale, opts: Intl.DateTimeFormatOptions = {}): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    timeZone: LOLA_TZ,
    weekday: "long",
    day: "numeric",
    month: "long",
    ...opts,
  }).format(new Date(iso));
}

export function formatTime(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    timeZone: LOLA_TZ,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(iso));
}

/** Formats a calendar date string (YYYY-MM-DD) without time-zone drift */
export function formatDateString(dateStr: string, locale: Locale, opts: Intl.DateTimeFormatOptions = {}): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Intl.DateTimeFormat(intlLocale(locale), {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    ...opts,
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function dayParts(iso: string, locale: Locale): { day: string; month: string; weekday: string } {
  const date = new Date(iso);
  const f = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(intlLocale(locale), { timeZone: LOLA_TZ, ...o }).format(date);
  return { day: f({ day: "2-digit" }), month: f({ month: "short" }).replace(".", ""), weekday: f({ weekday: "short" }) };
}

export interface HoursGroup {
  /** translation key for the day range */
  days: "monSat" | "sunday" | "weekday";
  weekdays: number[];
  opensAt: string | null;
  closesAt: string | null;
  closesLate: boolean;
  closed: boolean;
}

/**
 * Groups consecutive identical weekdays (Mon–Sat, then Sun) for display.
 * Week order: Monday first.
 */
export function groupOpeningHours(rows: OpeningHoursRow[]): HoursGroup[] {
  const order = [1, 2, 3, 4, 5, 6, 0];
  const byDay = new Map(rows.map((r) => [r.weekday, r]));
  const groups: HoursGroup[] = [];
  for (const wd of order) {
    const r = byDay.get(wd);
    if (!r) continue;
    const last = groups[groups.length - 1];
    if (
      last &&
      last.opensAt === r.opensAt &&
      last.closesAt === r.closesAt &&
      last.closesLate === r.closesLate &&
      last.closed === r.closed
    ) {
      last.weekdays.push(wd);
    } else {
      groups.push({ days: "weekday", weekdays: [wd], opensAt: r.opensAt, closesAt: r.closesAt, closesLate: r.closesLate, closed: r.closed });
    }
  }
  return groups;
}

/** Diacritic-insensitive normalisation for search (ë → e, ç → c) */
export function normalizeSearch(value: string): string {
  return value
    .toLocaleLowerCase("sq")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
