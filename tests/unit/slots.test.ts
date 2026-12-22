import { describe, expect, it } from "vitest";
import { dateUnavailableReason, getSlotsForDate, isSlotAvailable, upcomingBookableDates } from "@/lib/reservations/slots";
import type { ReservationSettings } from "@/types/content";

const base: ReservationSettings = {
  enabled: true,
  timezone: "Europe/Belgrade",
  minPartySize: 1,
  maxPartySize: 8,
  slotIntervalMinutes: 30,
  minNoticeMinutes: 120,
  maxDaysAhead: 30,
  windows: [
    { weekday: 6, start: "12:00", end: "14:00" }, // Saturday
    { weekday: 6, start: "19:00", end: "20:00" },
  ],
  blockedDates: ["2026-12-26"],
  closedDates: ["2027-01-02"],
};
// Saturday 2026-12-19, 10:00 in Prishtina
const now = new Date("2026-12-19T09:00:00Z");

describe("reservation slots", () => {
  it("offers only configured times, respecting minimum notice", () => {
    // 12:00 is exactly 2h after 10:00 → allowed
    expect(getSlotsForDate("2026-12-19", base, now)).toEqual(["12:00", "12:30", "13:00", "13:30", "14:00", "19:00", "19:30", "20:00"]);
    const later = new Date("2026-12-19T11:15:00Z"); // 12:15 local → earliest 14:15
    expect(getSlotsForDate("2026-12-19", base, later)).toEqual(["19:00", "19:30", "20:00"]);
  });
  it("never offers times on days without windows (no invented 'till late' slots)", () => {
    expect(getSlotsForDate("2026-12-21", base, now)).toEqual([]);
    expect(dateUnavailableReason("2026-12-21", base, now)).toBe("no-windows");
  });
  it("rejects past, too-far, blocked and closed dates", () => {
    expect(dateUnavailableReason("2026-12-18", base, now)).toBe("past");
    expect(dateUnavailableReason("2027-02-27", base, now)).toBe("too-far");
    expect(dateUnavailableReason("2026-12-26", base, now)).toBe("blocked");
    expect(dateUnavailableReason("2027-01-02", base, now)).toBe("closed");
  });
  it("is fully disabled when online requests are paused", () => {
    expect(dateUnavailableReason("2026-12-19", { ...base, enabled: false }, now)).toBe("disabled");
  });
  it("validates a submitted slot", () => {
    expect(isSlotAvailable("2026-12-19", "19:30", base, now)).toBe(true);
    expect(isSlotAvailable("2026-12-19", "19:15", base, now)).toBe(false);
    expect(isSlotAvailable("2026-12-19", "23:00", base, now)).toBe(false);
  });
  it("lists upcoming bookable dates, skipping blocked ones", () => {
    expect(upcomingBookableDates(base, 3, now)).toEqual(["2026-12-19", "2027-01-09", "2027-01-16"]);
  });
  it("starts empty in production defaults (no windows → no dates)", () => {
    expect(upcomingBookableDates({ ...base, windows: [] }, 5, now)).toEqual([]);
  });
});
