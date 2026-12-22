"use client";

import { useState } from "react";
import { Select } from "@/components/ui/Select";

export interface QuickReserveProps {
  action: string;
  dates: { value: string; label: string }[];
  slots: Record<string, string[]>;
  minParty: number;
  maxParty: number;
  labels: { date: string; time: string; guests: string; cta: string; noTimes: string; noDates: string; note: string };
  guestLabels: string[];
}

/**
 * Minimal date / time / guests selector. Submits (GET) to the full
 * reservation flow with the values pre-filled. Only configured,
 * bookable dates and times are offered. Works without JavaScript.
 */
export function QuickReserve({ action, dates, slots, minParty, maxParty, labels, guestLabels }: QuickReserveProps) {
  const [date, setDate] = useState(dates[0]?.value ?? "");
  const times = slots[date] ?? [];

  if (!dates.length) {
    return <p className="t-body-lg max-w-[40ch]">{labels.noDates}</p>;
  }

  return (
    <form action={action} method="get" className="grid gap-8">
      <div className="grid gap-8 sm:grid-cols-3">
        <label className="field">
          <span className="field-label">{labels.date}</span>
          <Select name="date" className="input" value={date} onChange={(e) => setDate(e.target.value)}>
            {dates.map((d) => (
              <option key={d.value} value={d.value}>
                {d.label}
              </option>
            ))}
          </Select>
        </label>
        <label className="field">
          <span className="field-label">{labels.time}</span>
          <Select name="time" className="input" key={date} defaultValue={times[0]} disabled={!times.length}>
            {times.length ? (
              times.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))
            ) : (
              <option value="">{labels.noTimes}</option>
            )}
          </Select>
        </label>
        <label className="field">
          <span className="field-label">{labels.guests}</span>
          <Select name="guests" className="input" defaultValue={String(Math.max(minParty, 2))}>
            {Array.from({ length: maxParty - minParty + 1 }, (_, i) => minParty + i).map((n) => (
              <option key={n} value={n}>
                {guestLabels[n - minParty]}
              </option>
            ))}
          </Select>
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="submit" className="btn" disabled={!times.length}>
          {labels.cta}
        </button>
        <p className="max-w-[44ch] text-[14px]">{labels.note}</p>
      </div>
    </form>
  );
}
