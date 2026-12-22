import type { ReservationSettings } from "@/types/content";

/**
 * DEMO BOOKING RULES: for previewing the reservation flow only.
 * In production these come from the reservation_settings table and
 * start EMPTY until the owner defines bookable windows. The public
 * opening hours ("Till late") are never used to invent slots.
 */
const days = [1, 2, 3, 4, 5, 6];

export const demoReservationSettings: ReservationSettings = {
  enabled: true,
  timezone: "Europe/Belgrade",
  minPartySize: 1,
  maxPartySize: 10,
  slotIntervalMinutes: 30,
  minNoticeMinutes: 120,
  maxDaysAhead: 60,
  windows: [
    ...days.map((weekday) => ({ weekday, start: "09:00", end: "22:00" })),
    { weekday: 0, start: "17:30", end: "22:00" },
  ],
  blockedDates: [],
  closedDates: [],
};
