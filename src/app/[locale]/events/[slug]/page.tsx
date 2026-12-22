import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getEvent } from "@/lib/data/public";
import { EventPoster } from "@/components/events/EventPoster";
import { EventJsonLd } from "@/components/seo/JsonLd";
import { Arrow, DemoBadge } from "@/components/ui/Eyebrow";
import { dayParts, formatEventDate, formatTime, l } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { isPastInstant } from "@/lib/time";
import type { Locale } from "@/types/content";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const event = await getEvent(slug);
  if (!event) return {};
  const meta = await pageMetadata({
    locale,
    path: `/events/${slug}`,
    title: l(event.title, locale),
    description: l(event.description, locale).slice(0, 160),
    image: event.posterUrl,
  });
  return event.isDemo ? { ...meta, robots: { index: false } } : meta;
}

export default async function EventPage({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const event = await getEvent(slug);
  if (!event) notFound();
  const t = await getTranslations("events");
  const tc = await getTranslations("common");
  const parts = dayParts(event.startsAt, locale);
  const title = l(event.title, locale);
  const time = formatTime(event.startsAt, locale);
  const past = isPastInstant(event.startsAt, 6 * 3600_000);
  const bookable = !past && event.reservationEnabled && event.status !== "sold_out" && event.status !== "cancelled";

  return (
    <article className="scheme-event min-h-screen bg-bg text-fg">
      <div className="wrap pb-32 pt-[110px] max-md:pb-8 max-md:pt-[84px] lg:pt-[140px]">
        <Link href="/events" className="link-arrow mb-10 max-md:mb-5">
          {t("allEvents")}
        </Link>
        <div className="grid-12 gap-y-12 max-md:gap-y-5">
          <div className="col-span-12 max-md:mx-auto max-md:w-[min(56%,34svh)] short:w-[40%] md:col-span-6">
            <EventPoster
              event={event}
              title={title}
              day={parts.day}
              month={parts.month}
              time={time}
              hand={event.category === "dj" ? t("tonight") : t("live")}
              demoLabel={tc("demoBadge")}
              placeholderLabel={tc("photoPlaceholder")}
            />
          </div>
          <div className="col-span-12 md:col-span-5 md:col-start-8">
            <p className="t-label text-accent-text">{t(`category.${event.category}`)}</p>
            <h1 className="italic-display mt-4 text-[clamp(52px,7vw,110px)] max-md:mt-2 max-md:text-[clamp(40px,12vw,48px)] leading-[0.86] tracking-[-0.035em]">{title}</h1>
            {event.isDemo && <DemoBadge label={tc("demoBadge")} className="mt-4" />}
            <dl className="mt-8 grid gap-5 max-md:mt-4 max-md:gap-2.5">
              <div className="flex justify-between gap-6">
                <dt className="t-label">{t("starts")}</dt>
                <dd className="text-right font-semibold">
                  {formatEventDate(event.startsAt, locale)} · {time}
                </dd>
              </div>
              {event.performer && (
                <div className="flex justify-between gap-6">
                  <dt className="t-label">{t("performer")}</dt>
                  <dd className="text-right">{event.performer}</dd>
                </div>
              )}
              {event.ticketInfo && (
                <div className="flex justify-between gap-6">
                  <dt className="t-label">{t("tickets")}</dt>
                  <dd className="text-right">{l(event.ticketInfo, locale)}</dd>
                </div>
              )}
              <div className="flex justify-between gap-6">
                <dt className="t-label">Status</dt>
                <dd className="text-right font-semibold">{past ? t("past") : t(`status.${event.status}`)}</dd>
              </div>
            </dl>
            <p className="t-body-lg mt-8 whitespace-pre-line max-md:mt-4">{l(event.description, locale)}</p>
            {bookable && (
              <Link href={`/reservations?event=${event.slug}`} className="btn mt-10 max-md:mt-6">
                {t("book")} <Arrow />
              </Link>
            )}
          </div>
        </div>
      </div>
      <EventJsonLd event={event} locale={locale} />
    </article>
  );
}
