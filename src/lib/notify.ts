import "server-only";
import { Resend } from "resend";
import { hasEmail, siteUrl } from "@/lib/env";
import type { Locale } from "@/types/content";

export interface ReservationNotice {
  reference: string;
  date: string;
  time: string;
  partySize: number;
  name: string;
  phone: string;
  email: string;
  occasion?: string | null;
  notes?: string | null;
  eventTitle?: string | null;
  locale: Locale;
}

export interface NotifyResult {
  recipient: "restaurant" | "guest";
  status: "sent" | "failed" | "skipped";
  providerId?: string;
  error?: string;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function rows(n: ReservationNotice): [string, string][] {
  return [
    ["Reference", n.reference],
    ["Date", n.date],
    ["Time", n.time],
    ["Guests", String(n.partySize)],
    ["Name", n.name],
    ["Phone", n.phone],
    ["Email", n.email],
    ...(n.eventTitle ? ([["Event", n.eventTitle]] as [string, string][]) : []),
    ...(n.occasion ? ([["Occasion", n.occasion]] as [string, string][]) : []),
    ...(n.notes ? ([["Requests", n.notes]] as [string, string][]) : []),
    ["Language", n.locale.toUpperCase()],
  ];
}

function table(r: [string, string][]) {
  return `<table cellpadding="6" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:15px">${r
    .map(([k, v]) => `<tr><td style="border-bottom:1px solid #ddd;color:#555">${esc(k)}</td><td style="border-bottom:1px solid #ddd;font-weight:600">${esc(v)}</td></tr>`)
    .join("")}</table>`;
}

const GUEST_COPY = {
  sq: {
    subject: (ref: string) => `Kërkesa jote për tavolinë te Lola (${ref})`,
    intro: "Faleminderit! E kemi pranuar kërkesën tënde për tavolinë. Ekipi ynë do të të kontaktojë së shpejti për ta konfirmuar.",
    note: "Kjo NUK është ende konfirmim. Tavolina konfirmohet vetëm pasi të të kontaktojmë.",
    sign: "Shihemi te Lola.",
  },
  en: {
    subject: (ref: string) => `Your table request at Lola (${ref})`,
    intro: "Thank you! We've received your table request. Our team will contact you shortly to confirm.",
    note: "This is NOT a confirmation yet. Your table is confirmed only once we get back to you.",
    sign: "See you at Lola.",
  },
} as const;

/** Sends restaurant + guest emails. Never throws: every outcome is reported. */
export async function notifyReservation(n: ReservationNotice): Promise<NotifyResult[]> {
  const restaurantTo = (process.env.RESERVATION_NOTIFY_EMAIL ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const guestAck = process.env.RESERVATION_SEND_GUEST_ACK !== "false";

  if (!hasEmail()) {
    return [
      { recipient: "restaurant", status: "skipped", error: "email not configured" },
      { recipient: "guest", status: "skipped", error: "email not configured" },
    ];
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const from = process.env.RESEND_FROM_EMAIL!;
  const results: NotifyResult[] = [];

  if (restaurantTo.length) {
    try {
      const { data, error } = await resend.emails.send({
        from,
        to: restaurantTo,
        replyTo: n.email,
        subject: `New table request ${n.reference}: ${n.date} ${n.time}, ${n.partySize} guests`,
        html: `<h2 style="font-family:Georgia,serif">New table request</h2>${table(rows(n))}<p style="font-family:Arial,sans-serif">Confirm or decline in the dashboard: <a href="${siteUrl()}/admin/reservations">${siteUrl()}/admin/reservations</a></p>`,
      });
      results.push(error ? { recipient: "restaurant", status: "failed", error: error.message } : { recipient: "restaurant", status: "sent", providerId: data?.id });
    } catch (e) {
      results.push({ recipient: "restaurant", status: "failed", error: (e as Error).message });
    }
  } else {
    results.push({ recipient: "restaurant", status: "skipped", error: "RESERVATION_NOTIFY_EMAIL not set" });
  }

  if (guestAck) {
    const c = GUEST_COPY[n.locale];
    try {
      const { data, error } = await resend.emails.send({
        from,
        to: [n.email],
        subject: c.subject(n.reference),
        html: `<div style="font-family:Arial,sans-serif;font-size:15px;max-width:560px"><p>${esc(c.intro)}</p><p><strong>${esc(c.note)}</strong></p>${table(rows(n))}<p style="font-family:Georgia,serif;font-style:italic;font-size:20px">${esc(c.sign)}</p></div>`,
      });
      results.push(error ? { recipient: "guest", status: "failed", error: error.message } : { recipient: "guest", status: "sent", providerId: data?.id });
    } catch (e) {
      results.push({ recipient: "guest", status: "failed", error: (e as Error).message });
    }
  } else {
    results.push({ recipient: "guest", status: "skipped", error: "guest acknowledgement disabled" });
  }
  return results;
}

export interface ContactNotice {
  name: string;
  email: string;
  phone?: string | null;
  message: string;
  locale: Locale;
}

/**
 * Tells the restaurant about a new contact message (CONTACT_NOTIFY_EMAIL,
 * falling back to RESERVATION_NOTIFY_EMAIL). The message is already stored
 * before this runs; email is a convenience and never throws.
 */
export async function notifyContact(n: ContactNotice): Promise<NotifyResult> {
  const to = (process.env.CONTACT_NOTIFY_EMAIL || process.env.RESERVATION_NOTIFY_EMAIL || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!hasEmail() || !to.length) return { recipient: "restaurant", status: "skipped", error: "email not configured" };
  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL!,
      to,
      replyTo: n.email,
      subject: `New message from ${n.name}`,
      html: `<h2 style="font-family:Georgia,serif">New message</h2>${table([
        ["Name", n.name],
        ["Email", n.email],
        ...(n.phone ? ([["Phone", n.phone]] as [string, string][]) : []),
        ["Language", n.locale.toUpperCase()],
      ])}<p style="font-family:Arial,sans-serif;font-size:15px;white-space:pre-wrap">${esc(n.message)}</p><p style="font-family:Arial,sans-serif">Read it in the dashboard: <a href="${siteUrl()}/admin/messages">${siteUrl()}/admin/messages</a></p>`,
    });
    return error ? { recipient: "restaurant", status: "failed", error: error.message } : { recipient: "restaurant", status: "sent", providerId: data?.id };
  } catch (e) {
    return { recipient: "restaurant", status: "failed", error: (e as Error).message };
  }
}
