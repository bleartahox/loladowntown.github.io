import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import sq from "../../messages/sq.json";
import { getSection } from "@/lib/cms/registry";
import {
  applyTextOverrides,
  isAllowedImageSrc,
  linkProblem,
  mergeContents,
  messageProblem,
  parseRichText,
  parseSectionForm,
  readContent,
  sameContent,
} from "@/lib/cms/content";

const DEFAULTS = { sq, en };
const SUPA = "https://abc.supabase.co";

describe("messageProblem (translation safety)", () => {
  it("accepts plain text, apostrophes and Albanian letters", () => {
    expect(messageProblem("Kafja e parë, s'ka nxitim.", "Coffee first.")).toBeNull();
    expect(messageProblem("Don't wait", "x")).toBeNull();
  });
  it("rejects stray braces and unknown placeholders", () => {
    expect(messageProblem("Hello {", "Hello")).not.toBeNull();
    expect(messageProblem("Hi {name}", "Hi")).not.toBeNull();
    expect(messageProblem("© {year} Lola", "© {year} Lola Downtown")).toBeNull();
    expect(messageProblem("© {yr}", "© {year} Lola")).not.toBeNull();
  });
  it("keeps plural structures working", () => {
    const def = "{count, plural, one {# guest} other {# guests}}";
    expect(messageProblem("{count, plural, one {# mysafir} other {# mysafirë}}", def)).toBeNull();
  });
  it("rejects markup tags", () => {
    expect(messageProblem("<b>Bold</b>", "Bold")).not.toBeNull();
  });
});

describe("linkProblem", () => {
  it.each(["/menu", "/menu?c=cocktails", "/#reserve", "https://wolt.com/x", "mailto:hi@lola.com", "tel:+383 43 000 000"])("accepts %s", (l) => expect(linkProblem(l)).toBeNull());
  it.each(["javascript:alert(1)", "//evil.com", "http://insecure.com", "menu", "data:text/html,x"])("rejects %s", (l) => expect(linkProblem(l)).not.toBeNull());
});

describe("isAllowedImageSrc", () => {
  it("allows site files and this project's storage only", () => {
    expect(isAllowedImageSrc("/images/food/burrata-sun.jpg", SUPA)).toBe(true);
    expect(isAllowedImageSrc(`${SUPA}/storage/v1/object/public/media/cms-home/1.jpg`, SUPA)).toBe(true);
    expect(isAllowedImageSrc("https://evil.com/x.jpg", SUPA)).toBe(false);
    expect(isAllowedImageSrc(`${SUPA}/storage/v1/object/public/media/a.jpg") ;x`, SUPA)).toBe(false);
    expect(isAllowedImageSrc("/images/../../etc", SUPA)).toBe(false);
  });
});

describe("parseSectionForm", () => {
  const hero = getSection("home.hero")!.section;

  it("stores only values that differ from the original", () => {
    const fd = new FormData();
    fd.set("t:hero.dayLine1:en", "Coffee, then everything.");
    fd.set("t:hero.dayLine1:sq", (sq as { hero: { dayLine1: string } }).hero.dayLine1);
    fd.set("l:home.hero.dayCta", "/menu");
    const { content, errors } = parseSectionForm(hero, fd, DEFAULTS, SUPA);
    expect(errors).toEqual({});
    expect(content.t).toEqual({ "hero.dayLine1": { en: "Coffee, then everything." } });
    expect(content.l).toBeUndefined();
  });

  it("ignores keys that are not part of the section", () => {
    const fd = new FormData();
    fd.set("t:footer.statement:en", "Injected");
    fd.set("t:hero.unknownKey:en", "Injected");
    expect(parseSectionForm(hero, fd, DEFAULTS, SUPA).content).toEqual({});
  });

  it("reports unsafe text and links per field", () => {
    const fd = new FormData();
    fd.set("t:hero.dayLine2:sq", "Gjithçka {tjetër");
    fd.set("l:home.hero.dayCta2", "javascript:alert(1)");
    const { errors, content } = parseSectionForm(hero, fd, DEFAULTS, SUPA);
    expect(Object.keys(errors).sort()).toEqual(["l:home.hero.dayCta2", "t:hero.dayLine2:sq"]);
    expect(content).toEqual({});
  });

  it("handles images: library pick, alt text, foreign hosts and going back to the original", () => {
    const fd = new FormData();
    fd.set("i:home.hero.day:library", `${SUPA}/storage/v1/object/public/media/cms-home/a.jpg`);
    fd.set("i:home.hero.day:libraryWidth", "1600");
    fd.set("i:home.hero.day:libraryHeight", "2000");
    fd.set("i:home.hero.day:alt:en", "The bar in the morning");
    fd.set("i:home.hero.night:src", "https://evil.com/x.jpg");
    const r = parseSectionForm(hero, fd, DEFAULTS, SUPA);
    expect(r.content.i?.["home.hero.day"]).toEqual({ src: `${SUPA}/storage/v1/object/public/media/cms-home/a.jpg`, width: 1600, height: 2000, alt: { en: "The bar in the morning" } });
    expect(r.errors["i:home.hero.night"]).toBeTruthy();

    const back = new FormData();
    back.set("i:home.hero.day:src", `${SUPA}/storage/v1/object/public/media/cms-home/a.jpg`);
    back.set("i:home.hero.day:remove", "on");
    expect(parseSectionForm(hero, back, DEFAULTS, SUPA).content).toEqual({});
  });

  it("queues uploads", () => {
    const fd = new FormData();
    fd.set("i:home.hero.day:file", new File([new Uint8Array([0xff, 0xd8, 0xff])], "a.jpg", { type: "image/jpeg" }));
    const r = parseSectionForm(hero, fd, DEFAULTS, SUPA);
    expect(Object.keys(r.uploads)).toEqual(["home.hero.day"]);
  });

  it("reads lists and privacy sections", () => {
    const details = getSection("about.details")!.section;
    const fd = new FormData();
    fd.append("t:about.details:en[]", "The yellow door");
    fd.append("t:about.details:en[]", "  ");
    fd.append("t:about.details:en[]", "A red speaker");
    expect(parseSectionForm(details, fd, DEFAULTS, SUPA).content.t).toEqual({ "about.details": { en: ["The yellow door", "A red speaker"] } });

    const policy = getSection("privacy.policy")!.section;
    const p = new FormData();
    p.append("t:privacy.sections:sq:title[]", "Kush jemi");
    p.append("t:privacy.sections:sq:body[]", "");
    expect(parseSectionForm(policy, p, DEFAULTS, SUPA).errors["t:privacy.sections:sq"]).toBeTruthy();
  });
});

describe("applyTextOverrides", () => {
  it("replaces strings and lists, and skips anything unsafe", () => {
    const out = applyTextOverrides(
      en as Record<string, unknown>,
      {
        "hero.dayLine1": { en: "Coffee, then everything." },
        "hero.dayLine2": { en: "Broken {" },
        "footer.rights": { en: "© {year} Lola" },
        "about.details": { en: ["One", "Two"] },
        "about.details.0": { en: "nested" },
        "nope.missing": { en: "x" },
        "privacy.sections": { en: ["not an object"] },
      },
      "en",
    ) as typeof en;
    expect(out.hero.dayLine1).toBe("Coffee, then everything.");
    expect(out.hero.dayLine2).toBe(en.hero.dayLine2);
    expect(out.footer.rights).toBe("© {year} Lola");
    expect(out.about.details).toEqual(["One", "Two"]);
    expect(out.privacy.sections).toEqual(en.privacy.sections);
    expect(en.hero.dayLine1).not.toBe("Coffee, then everything."); // original untouched
  });
  it("only uses the requested language", () => {
    const out = applyTextOverrides(sq as Record<string, unknown>, { "hero.dayLine1": { en: "English only" } }, "sq") as typeof sq;
    expect(out.hero.dayLine1).toBe(sq.hero.dayLine1);
  });
});

describe("content helpers", () => {
  it("merges sections, later wins", () => {
    const b = mergeContents([{ t: { a: { en: "1" } }, l: { x: "/a" } }, { t: { a: { sq: "2" } }, l: { x: "/b" } }]);
    expect(b.text.a).toEqual({ en: "1", sq: "2" });
    expect(b.links.x).toBe("/b");
  });
  it("reads malformed stored JSON as empty", () => {
    expect(readContent({ t: "nope" })).toEqual({});
    expect(readContent(null)).toEqual({});
  });
  it("compares documents ignoring key order", () => {
    expect(sameContent({ t: { a: { en: "x", sq: "y" } } }, { t: { a: { sq: "y", en: "x" } } })).toBe(true);
  });
  it("renders privacy paragraphs and only safe links", () => {
    const parts = parseRichText("Write to [us](mailto:hi@lola.com).\n\n[bad](javascript:alert(1))");
    expect(parts).toHaveLength(2);
    expect(parts[0][1]).toEqual({ text: "us", href: "mailto:hi@lola.com" });
    expect("href" in parts[1][0]).toBe(false);
  });
});
