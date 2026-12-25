import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import path from "node:path";
import en from "../../messages/en.json";
import sq from "../../messages/sq.json";
import { PAGES, allSections } from "@/lib/cms/registry";
import { getPath, linkProblem } from "@/lib/cms/content";

const fields = allSections().flatMap((s) => s.fields.map((f) => ({ section: s.id, f })));

describe("CMS registry", () => {
  it("has unique, well-formed section ids", () => {
    const ids = allSections().map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+\.[a-z0-9-]+$/);
  });

  it("covers the eleven Home subsections and the five Place subsections", () => {
    expect(PAGES.find((p) => p.slug === "home")!.sections.map((s) => s.slug)).toEqual([
      "hero", "intro", "place", "food", "drinks", "night", "events", "gallery", "takeaway", "reserve", "location",
    ]);
    expect(PAGES.find((p) => p.slug === "about")!.sections).toHaveLength(5);
  });

  it("points every text field at an existing string in BOTH languages", () => {
    for (const { section, f } of fields) {
      if (f.type !== "text") continue;
      expect(typeof getPath(sq, f.key), `${section}: sq ${f.key}`).toBe("string");
      expect(typeof getPath(en, f.key), `${section}: en ${f.key}`).toBe("string");
    }
  });

  it("points list and sections fields at arrays in both languages", () => {
    for (const { f } of fields) {
      if (f.type !== "list" && f.type !== "sections") continue;
      for (const m of [sq, en]) expect(Array.isArray(getPath(m, f.key)), f.key).toBe(true);
    }
  });

  it("never edits the same key, link or image from two places", () => {
    const seen = new Map<string, string>();
    for (const { section, f } of fields) {
      const id = f.type === "text" || f.type === "list" || f.type === "sections" ? `t:${f.key}` : f.type === "link" ? `l:${f.id}` : f.type === "image" ? `i:${f.id}` : null;
      if (!id) continue;
      expect(seen.get(id), `${id} in ${section} and ${seen.get(id)}`).toBeUndefined();
      seen.set(id, section);
    }
  });

  it("has valid default links and existing default images", () => {
    for (const { f } of fields) {
      if (f.type === "link") expect(linkProblem(f.default), f.id).toBeNull();
      if (f.type === "image" && f.default) expect(existsSync(path.join("public", f.default)), f.default).toBe(true);
      if (f.type === "image" && f.altKey) expect(typeof getPath(en, f.altKey), f.altKey).toBe("string");
    }
  });
});
