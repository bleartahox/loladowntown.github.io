import { z } from "zod";
import { isValidPhoneNumber, parsePhoneNumberFromString } from "libphonenumber-js";
import { isDateString, isTimeString } from "@/lib/time";
import { OCCASIONS } from "@/types/content";

/**
 * Validation for table requests. Error messages are i18n keys
 * (resolved in the UI under "reserve.errors.*").
 */

export const MIN_FILL_MS = 2500; // humans take longer than this to fill the form

export function normalizePhone(raw: string): string | null {
  const parsed = parsePhoneNumberFromString(raw, "XK");
  if (!parsed || !parsed.isValid()) return null;
  return parsed.number; // E.164
}

export const stepOneSchema = z.object({
  date: z.string().refine(isDateString, "date"),
  time: z.string().refine(isTimeString, "time"),
  partySize: z.coerce.number().int("party").min(1, "party").max(100, "party"),
  eventSlug: z.string().max(120).optional().or(z.literal("")),
});

export const stepTwoSchema = z.object({
  name: z.string().trim().min(2, "name").max(80, "name"),
  phone: z
    .string()
    .trim()
    .min(6, "phone")
    .max(24, "phone")
    .refine((v) => isValidPhoneNumber(v, "XK"), "phone"),
  email: z.string().trim().max(160, "email").pipe(z.email("email")),
  occasion: z.enum(OCCASIONS).optional().or(z.literal("")),
  notes: z.string().trim().max(500, "notes").optional().or(z.literal("")),
  consent: z.literal(true, { error: "consent" }),
});

export const reservationRequestSchema = stepOneSchema.extend(stepTwoSchema.shape).extend({
  locale: z.enum(["sq", "en"]),
  /** honeypot: must stay empty */
  company: z.string().max(0, "spam").optional().or(z.literal("")),
  /** client timestamp when the form was opened (ms) */
  startedAt: z.coerce.number().int().positive(),
  /** duplicate-submission protection */
  idempotencyKey: z.uuid("idempotency"),
});

export type StepOne = z.infer<typeof stepOneSchema>;
export type StepTwo = z.infer<typeof stepTwoSchema>;
export type ReservationRequest = z.infer<typeof reservationRequestSchema>;

/** Human-friendly reference, e.g. LOLA-7KQ2MX (no ambiguous characters) */
export function createReference(random: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = random(6);
  let out = "";
  for (const b of bytes) out += alphabet[b % alphabet.length];
  return `LOLA-${out}`;
}
