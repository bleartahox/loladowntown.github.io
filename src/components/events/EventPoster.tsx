import Image from "next/image";
import { artPhoto } from "@/components/ui/Photo";
import type { LolaEvent } from "@/types/content";

/**
 * Editorial event poster: duotone image, oversized italic title,
 * yellow starburst with the date and a handwritten label.
 */
export function EventPoster({
  event,
  title,
  day,
  month,
  time,
  hand,
  demoLabel,
  placeholderLabel,
  size = "lg",
}: {
  event: LolaEvent;
  title: string;
  day: string;
  month: string;
  time: string;
  hand: string;
  demoLabel?: string;
  placeholderLabel?: string;
  size?: "lg" | "sm";
}) {
  return (
    <div className="relative aspect-[4/5] overflow-hidden bg-event-blue text-paper-white">
      <div className="duotone absolute inset-0">
        <Image src={event.posterUrl || artPhoto(event.posterArt ?? "event-sax")} alt="" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
      </div>
      <div className="absolute inset-0 flex flex-col justify-between p-[6%]">
        <div className="flex items-start justify-between gap-4">
          <span className="t-hand -rotate-[6deg] text-[clamp(26px,3vw,44px)] text-poster-yellow">{hand}</span>
          <div className={`burst grid shrink-0 place-items-center bg-poster-yellow text-poster-black ${size === "lg" ? "h-28 w-28 md:h-36 md:w-36" : "h-20 w-20"}`}>
            <span className="text-center leading-none">
              <span className={`italic-display block ${size === "lg" ? "text-[34px] md:text-[44px]" : "text-[26px]"}`}>{day}</span>
              <span className="block text-[11px] font-bold uppercase tracking-[0.16em]">{month}</span>
            </span>
          </div>
        </div>
        <div>
          <p
            className={`italic-display break-words leading-[0.84] tracking-[-0.035em] ${size === "lg" ? "text-[clamp(56px,8vw,132px)]" : "text-[48px]"}`}
            style={{ textShadow: "0 2px 0 rgb(16 16 16 / .25)" }}
          >
            {title}
          </p>
          <p className="mt-3 flex items-center gap-3 text-[13px] font-bold uppercase tracking-[0.18em]">
            <span className="bg-poster-black px-2 py-1 text-paper-white">{time}</span>
            {event.performer && <span>{event.performer}</span>}
          </p>
        </div>
      </div>
      {event.isDemo && (
        <span className="placeholder-tag">{event.isDemo ? demoLabel : placeholderLabel}</span>
      )}
    </div>
  );
}
