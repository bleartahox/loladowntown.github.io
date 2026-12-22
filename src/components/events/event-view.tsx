import { getTranslations } from "next-intl/server";
import type { Locale, LolaEvent } from "@/types/content";
import { dayParts, formatEventDate, formatTime, l } from "@/lib/format";
import { EventPoster } from "./EventPoster";
import type { ShowcaseEvent } from "./EventShowcase";

/** Server-side preparation of events for the showcase component. */
export async function toShowcase(events: LolaEvent[], locale: Locale): Promise<ShowcaseEvent[]> {
  const t = await getTranslations({ locale, namespace: "events" });
  const tc = await getTranslations({ locale, namespace: "common" });
  return events.map((e) => {
    const parts = dayParts(e.startsAt, locale);
    const title = l(e.title, locale);
    const time = formatTime(e.startsAt, locale);
    return {
      slug: e.slug,
      title,
      dateLabel: formatEventDate(e.startsAt, locale, { weekday: "short", day: "numeric", month: "short" }),
      time,
      category: t(`category.${e.category}`),
      performer: e.performer,
      statusLabel: t(`status.${e.status}`),
      status: e.status,
      bookable: e.reservationEnabled && e.status !== "sold_out" && e.status !== "cancelled",
      isDemo: e.isDemo,
      description: l(e.description, locale),
      poster: (
        <EventPoster
          event={e}
          title={title}
          day={parts.day}
          month={parts.month}
          time={time}
          hand={e.category === "dj" ? t("tonight") : t("live")}
          demoLabel={tc("demoBadge")}
          placeholderLabel={tc("photoPlaceholder")}
        />
      ),
    };
  });
}
