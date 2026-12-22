import { describe, expect, it } from "vitest";
import { createReference, normalizePhone, reservationRequestSchema } from "@/lib/reservations/schema";

const valid = {
  date: "2026-12-19",
  time: "19:30",
  partySize: "4",
  eventSlug: "",
  name: "Arta Krasniqi",
  phone: "044 123 456",
  email: "arta@example.com",
  occasion: "",
  notes: "",
  consent: true,
  locale: "sq",
  company: "",
  startedAt: 1766170000000,
  idempotencyKey: "4b6f0c1e-8f1a-4b9e-9a65-0c3a2f6f9d11",
};

describe("reservation request validation", () => {
  it("accepts a complete request", () => {
    const r = reservationRequestSchema.safeParse(valid);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.partySize).toBe(4);
  });
  it("supports Kosovo and international phone numbers", () => {
    expect(normalizePhone("044 123 456")).toBe("+38344123456");
    expect(normalizePhone("+383 43 843 481")).toBe("+38343843481");
    expect(normalizePhone("+49 30 901820")).toBe("+4930901820");
    expect(normalizePhone("12")).toBeNull();
  });
  it("returns i18n keys as error messages", () => {
    const r = reservationRequestSchema.safeParse({ ...valid, phone: "123", email: "nope", consent: false, name: "A" });
    expect(r.success).toBe(false);
    if (!r.success) {
      const msgs = Object.fromEntries(r.error.issues.map((i) => [i.path[0], i.message]));
      expect(msgs).toMatchObject({ phone: "phone", email: "email", consent: "consent", name: "name" });
    }
  });
  it("rejects a filled honeypot", () => {
    expect(reservationRequestSchema.safeParse({ ...valid, company: "ACME" }).success).toBe(false);
  });
  it("rejects malformed dates, times and idempotency keys", () => {
    expect(reservationRequestSchema.safeParse({ ...valid, date: "19/12/2026" }).success).toBe(false);
    expect(reservationRequestSchema.safeParse({ ...valid, time: "7pm" }).success).toBe(false);
    expect(reservationRequestSchema.safeParse({ ...valid, idempotencyKey: "abc" }).success).toBe(false);
  });
  it("creates readable references without ambiguous characters", () => {
    for (let i = 0; i < 200; i++) expect(createReference()).toMatch(/^LOLA-[A-HJKMNP-Z2-9]{6}$/);
  });
});
