import type { ReservationSettings } from "@/types/content";
import { addDays, minutesToTime, timeToMinutes, todayLocal, weekdayOf, zonedTimeToUtc } from "@/lib/time";

/**
 * Pure booking-availability rules, shared by the browser (to offer
 * times) and the server (to re-validate every request).
 * Only times explicitly configured in reservation settings are offered.
 * The public "Till late" opening hours are never used to invent slots.
 */

export type DateUnavailableReason = "past" | "too-far" | "blocked" | "closed" | "no-windows" | "disabled";

export function dateUnavailableReason(
  dateStr: string,
  settings: ReservationSettings,
  now: Date = new Date(),
): DateUnavailableReason | null {
  if (!settings.enabled) return "disabled";
  const today = todayLocal(now, settings.timezone);
  if (dateStr < today) return "past";
  if (dateStr > addDays(today, settings.maxDaysAhead)) return "too-far";
  if (settings.blockedDates.includes(dateStr)) return "blocked";
  if (settings.closedDates.includes(dateStr)) return "closed";
  const weekday = weekdayOf(dateStr);
  if (!settings.windows.some((w) => w.weekday === weekday)) return "no-windows";
  return null;
}

export function getSlotsForDate(dateStr: string, settings: ReservationSettings, now: Date = new Date()): string[] {
  if (dateUnavailableReason(dateStr, settings, now)) return [];
  const weekday = weekdayOf(dateStr);
  const step = Math.max(5, settings.slotIntervalMinutes);
  const earliest = now.getTime() + settings.minNoticeMinutes * 60_000;
  const slots = new Set<string>();

  for (const window of settings.windows.filter((w) => w.weekday === weekday)) {
    const start = timeToMinutes(window.start);
    const end = timeToMinutes(window.end);
    for (let t = start; t <= end; t += step) {
      const time = minutesToTime(t);
      if (zonedTimeToUtc(dateStr, time, settings.timezone).getTime() >= earliest) slots.add(time);
    }
  }
  return [...slots].sort();
}

export function isSlotAvailable(
  dateStr: string,
  time: string,
  settings: ReservationSettings,
  now: Date = new Date(),
): boolean {
  return getSlotsForDate(dateStr, settings, now).includes(time);
}

/** Next N dates (from today) that have at least one bookable slot */
export function upcomingBookableDates(settings: ReservationSettings, count: number, now: Date = new Date()): string[] {
  const out: string[] = [];
  const today = todayLocal(now, settings.timezone);
  for (let i = 0; i <= settings.maxDaysAhead && out.length < count; i++) {
    const d = addDays(today, i);
    if (getSlotsForDate(d, settings, now).length > 0) out.push(d);
  }
  return out;
}
