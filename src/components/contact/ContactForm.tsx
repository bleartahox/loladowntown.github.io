"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Arrow } from "@/components/ui/Eyebrow";

/**
 * Contact form on /contact. It sends to /api/contact, which validates again
 * and stores the message in Supabase (Admin → Messages). Success is only
 * shown once the server confirms the message was stored. Without the
 * database the form says plainly that it can't send yet.
 */
const ENDPOINT = "/api/contact";

type Field = "name" | "email" | "phone" | "message";
type Status = "idle" | "sending" | "sent" | "rate" | "server" | "offline";

const ERROR_KEY: Record<Field, "eName" | "eEmail" | "ePhone" | "eMessage"> = {
  name: "eName",
  email: "eEmail",
  phone: "ePhone",
  message: "eMessage",
};

/** Same rules as src/lib/contact/schema.ts (checked again on the server) */
function validate(v: Record<Field, string>): Field[] {
  const bad: Field[] = [];
  const len = (s: string) => [...s].length;
  if (len(v.name) < 2 || len(v.name) > 100) bad.push("name");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email) || len(v.email) > 190) bad.push("email");
  if (v.phone && !/^\+?[0-9 ()-]{6,25}$/.test(v.phone)) bad.push("phone");
  if (len(v.message) < 10 || len(v.message) > 2000) bad.push("message");
  return bad;
}

export function ContactForm({ enabled }: { enabled: boolean }) {
  const t = useTranslations("contactForm");
  const locale = useLocale();
  const [status, setStatus] = useState<Status>("idle");
  const [invalid, setInvalid] = useState<Field[]>([]);
  const mountedAt = useRef(0);
  const statusRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    mountedAt.current = Date.now();
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!enabled || status === "sending") return;
    const fd = new FormData(e.currentTarget);
    const values = Object.fromEntries(
      (["name", "email", "phone", "message"] as Field[]).map((k) => [k, String(fd.get(k) ?? "").trim()]),
    ) as Record<Field, string>;

    const bad = validate(values);
    setInvalid(bad);
    if (bad.length) {
      formRef.current?.querySelector<HTMLElement>(`[name="${bad[0]}"]`)?.focus();
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          lang: locale === "en" ? "en" : "sq",
          website: String(fd.get("website") ?? ""),
          elapsedMs: Date.now() - mountedAt.current,
        }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string; fields?: Field[] } | null;
      if (res.ok && data?.ok) {
        setStatus("sent");
        formRef.current?.reset();
      } else if (data?.error === "invalid" && data.fields?.length) {
        setInvalid(data.fields);
        setStatus("idle");
      } else {
        setStatus(data?.error === "rate" ? "rate" : data?.error === "offline" ? "offline" : "server");
      }
    } catch {
      setStatus("server");
    }
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  const fieldProps = (name: Field) => ({
    id: `c-${name}`,
    name,
    className: "input",
    "aria-invalid": invalid.includes(name) || undefined,
    "aria-describedby": invalid.includes(name) ? `c-${name}-err` : undefined,
    disabled: !enabled,
  });
  const err = (name: Field) =>
    invalid.includes(name) && (
      <p id={`c-${name}-err`} className="field-error">
        {t(ERROR_KEY[name])}
      </p>
    );

  if (status === "sent") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="outline-none">
        <p className="font-serif text-[clamp(22px,2vw,30px)] leading-snug">{t("sent")}</p>
        <button type="button" className="link-arrow mt-6" onClick={() => { mountedAt.current = Date.now(); setStatus("idle"); }}>
          {t("another")} <Arrow />
        </button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-7 max-md:gap-5">
      {(!enabled || status === "offline") && <p className="border-l-2 border-lola pl-4 text-[15px] text-fg-2">{t("offline")}</p>}

      {/* Honeypot: hidden from people, bots fill it in */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="c-website">Website</label>
        <input id="c-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-7 md:grid-cols-2 max-md:gap-5">
        <div className="field">
          <label htmlFor="c-name" className="field-label">{t("name")}</label>
          <input {...fieldProps("name")} type="text" autoComplete="name" required maxLength={100} />
          {err("name")}
        </div>
        <div className="field">
          <label htmlFor="c-email" className="field-label">{t("email")}</label>
          <input {...fieldProps("email")} type="email" autoComplete="email" required maxLength={190} />
          {err("email")}
        </div>
      </div>
      <div className="field">
        <label htmlFor="c-phone" className="field-label">{t("phone")}</label>
        <input {...fieldProps("phone")} type="tel" autoComplete="tel" maxLength={25} />
        {err("phone")}
      </div>
      <div className="field">
        <label htmlFor="c-message" className="field-label">{t("message")}</label>
        <textarea {...fieldProps("message")} rows={5} required maxLength={2000} />
        {err("message")}
      </div>

      <div ref={statusRef} tabIndex={-1} role="status" className="outline-none empty:hidden">
        {status === "rate" && <p className="field-error">{t("eRate")}</p>}
        {status === "server" && <p className="field-error">{t("eServer")}</p>}
      </div>

      <div>
        <button type="submit" className="btn" disabled={!enabled || status === "sending"} aria-disabled={!enabled || status === "sending"}>
          {status === "sending" ? t("sending") : t("send")} <Arrow />
        </button>
      </div>
    </form>
  );
}
