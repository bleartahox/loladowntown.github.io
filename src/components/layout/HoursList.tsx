import type { OpeningHoursRow } from "@/types/content";
import { groupOpeningHours } from "@/lib/format";

export interface HoursLine {
  days: string;
  time: string;
}

type T = (key: string, values?: Record<string, string>) => string;

/** Builds display lines ("Monday – Saturday", "08:00 – Till late"). */
export function hoursLines(rows: OpeningHoursRow[], t: T): HoursLine[] {
  return groupOpeningHours(rows).map((g) => {
    const first = t(`days.${g.weekdays[0]}`);
    const last = t(`days.${g.weekdays[g.weekdays.length - 1]}`);
    const days =
      g.weekdays.length === 6 && g.weekdays[0] === 1 && g.weekdays[5] === 6
        ? t("monSat")
        : g.weekdays.length > 1
          ? `${first} – ${last}`
          : first;
    let time: string;
    if (g.closed) time = t("closed");
    else if (g.closesLate) time = `${g.opensAt} — ${t("tillLate")}`;
    else if (g.closesAt) time = t("range", { from: g.opensAt ?? "", to: g.closesAt });
    else time = t("from", { time: g.opensAt ?? "" });
    return { days, time };
  });
}

export function HoursList({ lines, className = "" }: { lines: HoursLine[]; className?: string }) {
  return (
    <dl className={`grid gap-3 ${className}`}>
      {lines.map((line) => (
        <div key={line.days}>
          <dt className="text-fg-2 text-[13px] tracking-[0.04em]">{line.days}</dt>
          <dd className="font-serif text-[22px] leading-tight">{line.time}</dd>
        </div>
      ))}
    </dl>
  );
}
