import { describe, expect, it } from "vitest";
import { contactSchema, invalidFields } from "@/lib/contact/schema";
import { sniffImage } from "@/lib/admin/media";

const ok = { name: "Arta Berisha", email: "arta@example.com", phone: "", message: "A table for eight on Friday?", lang: "sq", website: "", elapsedMs: 5000 };

describe("contact schema", () => {
  it("accepts a normal message", () => {
    expect(contactSchema.safeParse(ok).success).toBe(true);
  });
  it("names the invalid fields in form order", () => {
    const r = contactSchema.safeParse({ ...ok, name: "A", email: "nope", phone: "abc", message: "short" });
    expect(r.success).toBe(false);
    if (!r.success) expect(invalidFields(r.error)).toEqual(["name", "email", "phone", "message"]);
  });
  it("counts ë and ç as single characters", () => {
    expect(contactSchema.safeParse({ ...ok, name: "Ëç" }).success).toBe(true);
  });
  it("falls back to Albanian for an unknown language", () => {
    const r = contactSchema.parse({ ...ok, lang: "de" });
    expect(r.lang).toBe("sq");
  });
});

describe("sniffImage", () => {
  const bytes = (...b: number[]) => new Uint8Array([...b, ...Array(16).fill(0)].slice(0, 16));
  it("recognises real image signatures", () => {
    expect(sniffImage(bytes(0xff, 0xd8, 0xff, 0xe0))).toBe("image/jpeg");
    expect(sniffImage(bytes(0x89, 0x50, 0x4e, 0x47))).toBe("image/png");
    expect(sniffImage(new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 "))).toBe("image/webp");
    expect(sniffImage(new TextEncoder().encode("\0\0\0\x1cftypavif\0\0\0\0"))).toBe("image/avif");
  });
  it("rejects anything else", () => {
    expect(sniffImage(new TextEncoder().encode("<svg onload=x>    "))).toBeNull();
  });
});
