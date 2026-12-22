import { describe, expect, it } from "vitest";
import { formatPrice, groupOpeningHours, normalizeSearch } from "@/lib/format";
import { defaultOpeningHours, directionsUrl } from "@/config/site";

describe("formatting", () => {
  it("formats EUR prices from integer cents", () => {
    expect(formatPrice(null, "en")).toBeNull();
    expect(formatPrice(650, "en")).toMatch(/€\s?6\.50/);
    expect(formatPrice(800, "sq")).toMatch(/8\s?€/);
  });
  it("normalises Albanian characters for search", () => {
    expect(normalizeSearch("  Çokollatë  e NGROHTË ")).toBe("cokollate e ngrohte");
  });
  it("groups the published opening hours without inventing a closing time", () => {
    const groups = groupOpeningHours(defaultOpeningHours);
    expect(groups).toHaveLength(2);
    expect(groups[0]).toMatchObject({ weekdays: [1, 2, 3, 4, 5, 6], opensAt: "08:00", closesAt: null, closesLate: true });
    expect(groups[1]).toMatchObject({ weekdays: [0], opensAt: "17:00", closesAt: null, closesLate: false });
  });
  it("builds a properly encoded directions link", () => {
    const url = directionsUrl();
    expect(url.startsWith("https://www.google.com/maps/")).toBe(true);
    expect(decodeURIComponent(url)).toContain("Ali Pashë Tepelena");
  });
});
