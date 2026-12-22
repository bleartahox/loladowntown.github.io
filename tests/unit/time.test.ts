import { describe, expect, it } from "vitest";
import { addDays, isDateString, isPastInstant, isTimeString, suggestedMode, todayLocal, weekdayOf, zonedTimeToUtc } from "@/lib/time";

describe("time helpers (Europe/Belgrade)", () => {
  it("converts Prishtina wall-clock time to UTC in winter (CET, UTC+1)", () => {
    expect(zonedTimeToUtc("2026-12-19", "20:00").toISOString()).toBe("2026-12-19T19:00:00.000Z");
  });
  it("converts Prishtina wall-clock time to UTC in summer (CEST, UTC+2)", () => {
    expect(zonedTimeToUtc("2027-07-10", "20:00").toISOString()).toBe("2027-07-10T18:00:00.000Z");
  });
  it("handles the spring-forward day", () => {
    // 2027-03-28: clocks jump 02:00 → 03:00
    expect(zonedTimeToUtc("2027-03-28", "12:00").toISOString()).toBe("2027-03-28T10:00:00.000Z");
  });
  it("knows 'today' in Prishtina, not UTC", () => {
    // 23:30 UTC on Dec 31 is already Jan 1 in Prishtina
    expect(todayLocal(new Date("2026-12-31T23:30:00Z"))).toBe("2027-01-01");
  });
  it("validates dates and times strictly", () => {
    expect(isDateString("2026-02-29")).toBe(false);
    expect(isDateString("2028-02-29")).toBe(true);
    expect(isDateString("2026-13-01")).toBe(false);
    expect(isTimeString("24:00")).toBe(false);
    expect(isTimeString("09:30")).toBe(true);
    expect(isTimeString("9:30")).toBe(false);
  });
  it("does calendar math without drift", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(weekdayOf("2026-12-20")).toBe(0); // Sunday
  });
  it("suggests day 06–18 and night otherwise (Prishtina time)", () => {
    expect(suggestedMode(new Date("2026-12-19T05:30:00Z"))).toBe("day"); // 06:30 local
    expect(suggestedMode(new Date("2026-12-19T16:59:00Z"))).toBe("day"); // 17:59 local
    expect(suggestedMode(new Date("2026-12-19T17:00:00Z"))).toBe("night"); // 18:00 local
    expect(suggestedMode(new Date("2026-12-19T04:00:00Z"))).toBe("night"); // 05:00 local
  });
  it("detects past instants with a grace period", () => {
    const now = Date.parse("2026-12-19T20:00:00Z");
    expect(isPastInstant("2026-12-19T19:00:00Z", 0, now)).toBe(true);
    expect(isPastInstant("2026-12-19T19:00:00Z", 2 * 3600_000, now)).toBe(false);
  });
});
