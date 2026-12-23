"use client";

import { useEffect, useRef, useState } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import type { z } from "zod";
import { stepOneSchema, stepTwoSchema } from "@/lib/reservations/schema";
import { Link } from "@/i18n/navigation";
import { OCCASIONS, type Locale } from "@/types/content";
import { Select } from "@/components/ui/Select";

const formSchema = stepOneSchema.extend(stepTwoSchema.shape);
type FormIn = z.input<typeof formSchema>;
type FormOut = z.output<typeof formSchema>;

export interface ReservationFormProps {
  dates: { value: string; label: string }[];
  slots: Record<string, string[]>;
  minParty: number;
  maxParty: number;
  events: { slug: string; label: string }[];
  initial: { date?: string; time?: string; guests?: number; event?: string };
  instagramHandle: string;
  instagramUrl: string;
  demo: boolean;
}

type Result =
  | { kind: "success"; reference: string; email: string }
  | { kind: "demo" }
  | { kind: "error"; code: string; reference?: string; max?: number };

const STEP_FIELDS: FieldPath<FormIn>[][] = [
  ["date", "time", "partySize", "eventSlug"],
  ["name", "phone", "email", "occasion", "notes", "consent"],
];

export function ReservationForm(props: ReservationFormProps) {
  const { dates, slots, minParty, maxParty, events, initial, instagramHandle, instagramUrl, demo } = props;
  const t = useTranslations("reserve");
  const locale = useLocale() as Locale;
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const startedAt = useRef(0);
  const idempotencyKey = useRef("");
  const honeypot = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const initialDate = initial.date && slots[initial.date]?.length ? initial.date : (dates[0]?.value ?? "");
  const initialTime = initial.time && slots[initialDate]?.includes(initial.time) ? initial.time : (slots[initialDate]?.[0] ?? "");
  const initialGuests = initial.guests && initial.guests >= minParty && initial.guests <= maxParty ? initial.guests : Math.max(minParty, 2);

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    setValue,
    getValues,
    formState: { errors, isDirty },
  } = useForm<FormIn, unknown, FormOut>({
    resolver: zodResolver(formSchema),
    mode: "onTouched",
    defaultValues: {
      date: initialDate,
      time: initialTime,
      partySize: initialGuests,
      eventSlug: initial.event && events.some((e) => e.slug === initial.event) ? initial.event : "",
      name: "",
      phone: "",
      email: "",
      occasion: "",
      notes: "",
      consent: false as unknown as true,
    },
  });

  useEffect(() => {
    startedAt.current = Date.now();
    idempotencyKey.current = crypto.randomUUID();
  }, []);

  const date = watch("date");
  const times = slots[date] ?? [];

  // Keep the selected time valid when the date changes
  useEffect(() => {
    const current = getValues("time");
    if (!times.includes(current)) setValue("time", times[0] ?? "");
  }, [date]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: false });
  }, [step]);

  const err = (name: keyof FormIn) => {
    const msg = errors[name]?.message;
    return msg ? t(`errors.${msg}` as never) : null;
  };

  async function next() {
    const ok = await trigger(STEP_FIELDS[step]);
    if (ok) setStep((s) => s + 1);
  }

  // Step tabs are tappable: back freely, forward only through valid steps
  async function goTo(target: number) {
    if (target <= step) return setStep(target);
    for (let s = step; s < target; s++) {
      if (!(await trigger(STEP_FIELDS[s]))) return setStep(s);
    }
    setStep(target);
  }

  async function onSubmit(values: FormOut) {
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          locale,
          company: honeypot.current?.value ?? "",
          startedAt: startedAt.current,
          idempotencyKey: idempotencyKey.current,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (res.ok && data.ok) {
        setResult({ kind: "success", reference: String(data.reference), email: String(data.email ?? "skipped") });
      } else if (data.code === "demo") {
        setResult({ kind: "demo" });
      } else {
        setResult({ kind: "error", code: String(data.code ?? "server"), reference: data.reference as string | undefined, max: data.max as number | undefined });
      }
    } catch {
      setResult({ kind: "error", code: "network" });
    } finally {
      setSubmitting(false);
    }
  }

  useEffect(() => {
    if (result) resultRef.current?.focus();
  }, [result]);

  const v = watch();
  const dateLabel = dates.find((d) => d.value === v.date)?.label ?? v.date;
  const eventLabel = events.find((e) => e.slug === v.eventSlug)?.label;

  if (!dates.length) {
    return (
      <div className="pt-2">
        <p className="t-body-lg max-w-[44ch]">{t("noDates")}</p>
        <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="link-arrow mt-6">
          {instagramHandle}
        </a>
      </div>
    );
  }

  if (result?.kind === "success") {
    return (
      <div ref={resultRef} tabIndex={-1} role="status" className="pt-2 outline-none">
        <h2 className="italic-display text-[clamp(44px,6vw,96px)] leading-[0.9]">{t("successTitle")}</h2>
        <p className="t-body-lg mt-6 max-w-[42ch]">{t("successBody")}</p>
        <dl className="mt-8 grid max-w-[520px] gap-3">
          <div className="flex justify-between gap-6">
            <dt className="t-label">{t("successRef")}</dt>
            <dd className="font-mono text-[20px] font-bold" data-testid="reservation-reference">
              {result.reference}
            </dd>
          </div>
          <div className="flex justify-between gap-6">
            <dt className="t-label">{t("date")}</dt>
            <dd>
              {dateLabel} · {v.time}
            </dd>
          </div>
          <div className="flex justify-between gap-6">
            <dt className="t-label">{t("guests")}</dt>
            <dd>{t("guestsCount", { count: Number(v.partySize) })}</dd>
          </div>
        </dl>
        <p className="mt-6 font-semibold">{t("successPending")}</p>
        {result.email === "sent" && <p className="mt-2 text-fg-2">{t("successEmail")}</p>}
        {result.email === "failed" && <p className="mt-2 text-fg-2">{t("successEmailFailed")}</p>}
      </div>
    );
  }

  const stepNames = [t("steps.one"), t("steps.two"), t("steps.three")];

  return (
    <form
      onSubmit={(e) => {
        // Only the Review step sends. Enter (or any submit) on steps 1–2 just moves on.
        if (step < 2) {
          e.preventDefault();
          void next();
          return;
        }
        void handleSubmit(onSubmit)(e);
      }}
      noValidate
      data-dirty={isDirty ? "true" : "false"}
      className="grid gap-10"
      aria-describedby="reserve-note"
    >
      {/* Progress */}
      <ol className="grid grid-cols-3 gap-2" aria-label={t("steps.label", { current: step + 1 })}>
        {stepNames.map((name, i) => (
          <li key={name} aria-current={i === step ? "step" : undefined}>
            <button type="button" onClick={() => goTo(i)} className="grid w-full gap-2 text-left">
              <span className={`block h-[3px] transition-colors duration-500 ${i <= step ? "bg-fg" : "bg-fg/20"}`} />
              <span className={`t-label ${i === step ? "" : "text-fg-2"}`}>
                {name}
              </span>
            </button>
          </li>
        ))}
      </ol>

      <h2 ref={headingRef} tabIndex={-1} className="t-title outline-none">
        <span className="sr-only">{t("steps.label", { current: step + 1 })}: </span>
        {stepNames[step]}
      </h2>

      {/* honeypot: hidden from people and assistive tech */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Company
          <input ref={honeypot} type="text" name="company" tabIndex={-1} autoComplete="off" defaultValue="" aria-hidden="true" />
        </label>
      </div>

      <div className="form-step" key={step}>
        {step === 0 && (
          <div className="grid gap-8 sm:grid-cols-2">
            <Field label={t("date")} error={err("date")} id="r-date">
              <Select id="r-date" className="input" aria-invalid={!!errors.date} {...register("date")}>
                {dates.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t("time")} error={err("time")} id="r-time">
              <Select id="r-time" className="input" aria-invalid={!!errors.time} disabled={!times.length} {...register("time")}>
                {times.length ? times.map((x) => <option key={x} value={x}>{x}</option>) : <option value="">{t("noTimes")}</option>}
              </Select>
            </Field>
            <Field label={t("guests")} error={err("partySize")} id="r-guests" hint={t("largeGroup", { max: maxParty })}>
              <Select id="r-guests" className="input" aria-invalid={!!errors.partySize} {...register("partySize")}>
                {Array.from({ length: maxParty - minParty + 1 }, (_, i) => minParty + i).map((n) => (
                  <option key={n} value={n}>
                    {t("guestsCount", { count: n })}
                  </option>
                ))}
              </Select>
            </Field>
            {events.length > 0 && (
              <Field label={t("event")} id="r-event">
                <Select id="r-event" className="input" {...register("eventSlug")}>
                  <option value="">{t("noEvent")}</option>
                  {events.map((e) => (
                    <option key={e.slug} value={e.slug}>
                      {e.label}
                    </option>
                  ))}
                </Select>
              </Field>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-8 sm:grid-cols-2">
            <Field label={t("name")} error={err("name")} id="r-name">
              <input id="r-name" className="input" autoComplete="name" placeholder={t("namePlaceholder")} aria-invalid={!!errors.name} {...register("name")} />
            </Field>
            <Field label={t("phone")} error={err("phone")} id="r-phone" hint={t("phoneHint")}>
              <input id="r-phone" type="tel" inputMode="tel" className="input" autoComplete="tel" placeholder={t("phonePlaceholder")} aria-invalid={!!errors.phone} {...register("phone")} />
            </Field>
            <Field label={t("email")} error={err("email")} id="r-email">
              <input id="r-email" type="email" className="input" autoComplete="email" placeholder={t("emailPlaceholder")} aria-invalid={!!errors.email} {...register("email")} />
            </Field>
            <Field label={t("occasion")} id="r-occasion">
              <Select id="r-occasion" className="input" {...register("occasion")}>
                <option value="">{t("occasions.none")}</option>
                {OCCASIONS.map((o) => (
                  <option key={o} value={o}>
                    {t(`occasions.${o}`)}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="sm:col-span-2">
              <Field label={t("notes")} error={err("notes")} id="r-notes" hint={t("notesHint")}>
                <textarea id="r-notes" className="input" maxLength={500} aria-invalid={!!errors.notes} {...register("notes")} />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <label className="flex items-start gap-3 text-[15px] leading-snug">
                <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-ink)]" aria-invalid={!!errors.consent} aria-describedby={errors.consent ? "r-consent-err" : undefined} {...register("consent")} />
                <span>
                  {t("consent")}{" "}
                  <Link href="/privacy" className="link-u font-semibold" target="_blank">
                    ({t("privacyLink")})
                  </Link>
                </span>
              </label>
              <p id="r-consent-err" className="field-error mt-2 min-h-[1.45em]" role={errors.consent ? "alert" : undefined}>
                {err("consent") ?? ""}
              </p>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <dl className="grid border-t border-line">
              {[
                [t("date"), `${dateLabel} · ${v.time}`, 0],
                [t("guests"), t("guestsCount", { count: Number(v.partySize) }), 0],
                ...(eventLabel ? [[t("event"), eventLabel, 0]] : []),
                [t("name"), v.name, 1],
                [t("phone"), v.phone, 1],
                [t("email"), v.email, 1],
                ...(v.occasion ? [[t("occasion"), t(`occasions.${v.occasion}` as never), 1]] : []),
                ...(v.notes ? [[t("notes"), v.notes, 1]] : []),
              ].map(([k, val, s]) => (
                <div key={String(k)} className="grid grid-cols-[1fr_2fr_auto] items-baseline gap-4 border-b border-line py-4">
                  <dt className="t-label">{k}</dt>
                  <dd className="break-words text-[17px]">{val}</dd>
                  <dd>
                    <button type="button" className="link-u text-[13px] font-semibold" onClick={() => setStep(Number(s))}>
                      {t("edit")}
                    </button>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>

      {result && (
        <div ref={resultRef} tabIndex={-1} role="alert" className="border-l-4 border-ink bg-paper p-5 text-ink outline-none">
          {result.kind === "demo" ? (
            <>
              <p className="font-bold">{t("demoTitle")}</p>
              <p className="mt-2">
                {t("demoBody", { handle: instagramHandle })}{" "}
                <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="link-u font-semibold">
                  {instagramHandle}
                </a>
              </p>
            </>
          ) : (
            <>
              <p className="font-bold">{t("errorTitle")}</p>
              <p className="mt-2">
                {result.code === "rate"
                  ? t("errorRate")
                  : result.code === "slot"
                    ? t("errorSlot")
                    : result.code === "duplicate"
                      ? `${t("errorDuplicate")}${result.reference ? ` (${result.reference})` : ""}`
                      : result.code === "party"
                        ? t("largeGroup", { max: result.max ?? maxParty })
                        : t("errorBody")}
              </p>
            </>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        {step > 0 && (
          <button type="button" className="btn btn-ghost" onClick={() => setStep((s) => s - 1)}>
            {t("back")}
          </button>
        )}
        {step < 2 ? (
          <button key="next" type="button" className="btn" onClick={next} disabled={step === 0 && !times.length}>
            {t("next")}
          </button>
        ) : (
          <button key="submit" type="submit" className="btn" disabled={submitting} aria-busy={submitting}>
            {submitting ? t("submitting") : t("submit")}
          </button>
        )}
        <p id="reserve-note" className="max-w-[44ch] text-[14px] text-fg-2">
          {t("requestNote")}
          {demo ? ` ${t("demoTitle")}` : ""}
        </p>
      </div>
    </form>
  );
}

function Field({ label, error, id, hint, children }: { label: string; error?: string | null; id: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {children}
      {hint && <p className="text-[13px] text-fg-2">{hint}</p>}
      {/* Reserved slot: showing/hiding an error never shifts the form under the pointer */}
      <p className="field-error min-h-[1.45em] leading-[1.45]" role={error ? "alert" : undefined}>
        {error ?? ""}
      </p>
    </div>
  );
}
