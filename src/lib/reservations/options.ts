import type { Locale, ReservationSettings } from "@/types/content";
import { getSlotsForDate, upcomingBookableDates } from "./slots";
import { formatDateString } from "@/lib/format";

/** Precomputes bookable dates and their slots on the server (no hydration drift). */
export function bookingOptions(settings: ReservationSettings, locale: Locale, count = 21, now = new Date()) {
  const dates = upcomingBookableDates(settings, count, now);
  const slots: Record<string, string[]> = {};
  for (const d of dates) slots[d] = getSlotsForDate(d, settings, now);
  return {
    dates: dates.map((d) => ({ value: d, label: formatDateString(d, locale, { weekday: "short", day: "numeric", month: "short" }) })),
    slots,
  };
}
