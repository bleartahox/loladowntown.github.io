import { z } from "zod";

/** Minimum time (ms) between showing the form and sending it: faster = a bot. */
export const CONTACT_MIN_FILL_MS = 3000;

export type ContactField = "name" | "email" | "phone" | "message";

const len = (s: string) => [...s].length;

/**
 * Contact form rules. The browser checks the same rules first
 * (src/components/contact/ContactForm.tsx); the server always re-checks.
 */
export const contactSchema = z.object({
  name: z.string().trim().refine((s) => len(s) >= 2 && len(s) <= 100, "name"),
  email: z.string().trim().max(190, "email").regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "email"),
  phone: z
    .string()
    .trim()
    .refine((s) => s === "" || /^\+?[0-9 ()-]{6,25}$/.test(s), "phone")
    .default(""),
  message: z.string().trim().refine((s) => len(s) >= 10 && len(s) <= 2000, "message"),
  lang: z.enum(["sq", "en"]).catch("sq"),
  /** Honeypot: hidden from people, bots fill it in */
  website: z.string().max(500).default(""),
  elapsedMs: z.number().int().nonnegative().catch(0),
});

export type ContactInput = z.infer<typeof contactSchema>;

/** Fields that failed validation, in form order. */
export function invalidFields(error: z.ZodError): ContactField[] {
  const order: ContactField[] = ["name", "email", "phone", "message"];
  const bad = new Set(error.issues.map((i) => String(i.path[0])));
  return order.filter((f) => bad.has(f));
}
