/**
 * Timezone utilities for Prishtina (IANA: Europe/Belgrade).
 * Dates are handled as local calendar strings ("YYYY-MM-DD", "HH:MM")
 * and converted to UTC only when an absolute instant is needed.
 * No dependencies: uses Intl with explicit time zones.
 */

export const LOLA_TZ = "Europe/Belgrade";

/** Whether an ISO instant lies before now (minus an optional grace period). */
export function isPastInstant(iso: string, graceMs = 0, now: number = Date.now()): boolean {
  return new Date(iso).getTime() < now - graceMs;
}

export interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  /** 0 = Sunday */
  weekday: number;
}

const WEEKDAYS: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
const formatterCache = new Map<string, Intl.DateTimeFormat>();

function formatter(tz: string): Intl.DateTimeFormat {
  let f = formatterCache.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      weekday: "short",
      hourCycle: "h23",
    });
    formatterCache.set(tz, f);
  }
  return f;
}

export function zonedParts(date: Date, tz: string = LOLA_TZ): ZonedParts {
  const parts = formatter(tz).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "0";
  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    hour: Number(get("hour")) % 24,
    minute: Number(get("minute")),
    second: Number(get("second")),
    weekday: WEEKDAYS[get("weekday")] ?? 0,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

export function toDateString(p: Pick<ZonedParts, "year" | "month" | "day">): string {
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

/** Today's calendar date in Prishtina */
export function todayLocal(now: Date = new Date(), tz: string = LOLA_TZ): string {
  return toDateString(zonedParts(now, tz));
}

export function isDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function isTimeString(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

/** Weekday (0 = Sunday) of a calendar date, independent of time zones */
export function weekdayOf(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function minutesToTime(total: number): string {
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

/** Offset (ms) of the zone relative to UTC at the given instant */
function offsetAt(instant: number, tz: string): number {
  const p = zonedParts(new Date(instant), tz);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(instant / 1000) * 1000;
}

/**
 * Converts a wall-clock time in `tz` to the absolute UTC instant.
 * Handles DST changes (two-pass offset correction).
 */
export function zonedTimeToUtc(dateStr: string, timeStr: string, tz: string = LOLA_TZ): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const first = guess - offsetAt(guess, tz);
  const second = guess - offsetAt(first, tz);
  return new Date(second);
}

/** Initial visual theme suggestion based on Prishtina local time */
export function suggestedMode(now: Date, dayStartsAtHour = 6, nightStartsAtHour = 18): "day" | "night" {
  const { hour } = zonedParts(now);
  return hour >= dayStartsAtHour && hour < nightStartsAtHour ? "day" : "night";
}
