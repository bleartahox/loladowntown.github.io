"use client";

import { useState, type ReactNode } from "react";
import { Link } from "@/i18n/navigation";

export interface ShowcaseEvent {
  slug: string;
  title: string;
  dateLabel: string;
  time: string;
  category: string;
  performer: string | null;
  statusLabel: string;
  status: string;
  bookable: boolean;
  isDemo: boolean;
  description: string;
  poster: ReactNode;
}

/**
 * Desktop: large poster + fine-lined list; hovering/focusing an event
 * updates the poster. Mobile: vertical list with expandable details.
 */
export function EventShowcase({
  events,
  labels,
}: {
  events: ShowcaseEvent[];
  labels: { upcoming: string; details: string; book: string; demo: string };
}) {
  const [active, setActive] = useState(0);

  return (
    <>
      {/* desktop */}
      <div className="hidden grid-cols-12 gap-x-[clamp(14px,2vw,32px)] lg:grid">
        <div className="relative col-span-6">
          {events.map((e, i) => (
            <div
              key={e.slug}
              aria-hidden={i !== active}
              className={`transition-[opacity,transform,clip-path] duration-700 ${i === 0 ? "relative" : "absolute inset-0"}`}
              style={{
                opacity: i === active ? 1 : 0,
                clipPath: i === active ? "inset(0)" : "inset(0 0 0 100%)",
              }}
            >
              {e.poster}
            </div>
          ))}
        </div>
        <div className="col-span-6 col-start-7 pl-[4%]">
          <p className="t-label mb-5 text-accent-text">{labels.upcoming}</p>
          <ol>
            {events.map((e, i) => (
              <li key={e.slug} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}>
                <Link href={`/events/${e.slug}`} className="group grid grid-cols-[7.5rem_1fr_auto] items-baseline gap-5 py-6">
                  <span className="text-[13px] font-semibold uppercase tracking-[0.1em] text-fg-2">
                    {e.dateLabel}
                    <span className="mt-1 block text-fg">{e.time}</span>
                  </span>
                  <span>
                    <span className={`italic-display block text-[clamp(30px,2.8vw,46px)] leading-[0.95] tracking-[-0.02em] transition-transform duration-300 ${i === active ? "translate-x-2" : ""}`}>
                      {e.title}
                    </span>
                    <span className="mt-2 block text-[14px] text-fg-2">
                      {e.category}
                      {e.performer ? ` · ${e.performer}` : ""}
                      {e.isDemo && <span className="ml-2 border border-current px-1 text-[10px] font-bold uppercase tracking-[0.12em]">{labels.demo}</span>}
                    </span>
                  </span>
                  <span className="text-right text-[12px] font-bold uppercase tracking-[0.12em]">
                    <span className={e.status === "sold_out" || e.status === "cancelled" ? "text-fg-2 line-through" : ""}>{e.statusLabel}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* mobile */}
      <ol className="lg:hidden">
        {events.map((e) => (
          <li key={e.slug}>
            <details className="group">
              <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4 py-5 short:py-3 [&::-webkit-details-marker]:hidden">
                <span>
                  <span className="block text-[12px] font-semibold uppercase tracking-[0.12em] text-fg-2">
                    {e.dateLabel} · {e.time}
                  </span>
                  <span className="italic-display mt-1 block text-[34px] leading-none tracking-[-0.02em] short:text-[28px]">{e.title}</span>
                  <span className="mt-1 block text-[13px] text-fg-2">
                    {e.statusLabel}
                    {e.isDemo ? ` · ${labels.demo}` : ""}
                  </span>
                </span>
                <span aria-hidden="true" className="text-[26px] transition-transform duration-300 group-open:rotate-45">
                  +
                </span>
              </summary>
              <div className="pb-6">
                <div className="mb-4">{e.poster}</div>
                <p className="text-[16px] text-fg-2">{e.description}</p>
                <div className="mt-5 flex flex-wrap gap-4">
                  <Link href={`/events/${e.slug}`} className="link-arrow">
                    {labels.details}
                  </Link>
                  {e.bookable && (
                    <Link href={`/reservations?event=${e.slug}`} className="btn btn-sm">
                      {labels.book}
                    </Link>
                  )}
                </div>
              </div>
            </details>
          </li>
        ))}
      </ol>
    </>
  );
}
