import type { BusinessSettings, Locale, LolaEvent, OpeningHoursRow } from "@/types/content";
import { siteUrl } from "@/lib/env";
import { l } from "@/lib/format";

const DAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function Script({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify + escaping "<" prevents breaking out of the script tag
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/**
 * Restaurant structured data. Uses only published facts: no ratings,
 * no reviews. "Till late" has no published closing time, so `closes`
 * is omitted rather than invented.
 */
export function RestaurantJsonLd({
  business,
  hours,
  locale,
}: {
  business: BusinessSettings;
  hours: OpeningHoursRow[];
  locale: Locale;
}) {
  const base = siteUrl();
  const data = {
    "@context": "https://schema.org",
    "@type": ["Restaurant", "BarOrPub", "CafeOrCoffeeShop"],
    "@id": `${base}/#restaurant`,
    name: "Lola Downtown",
    url: `${base}/${locale}`,
    servesCuisine: ["Mediterranean", "Tapas", "Brunch", "Cocktails"],
    address: {
      "@type": "PostalAddress",
      streetAddress: business.addressStreet,
      addressLocality: business.addressCity,
      addressCountry: "XK",
    },
    sameAs: [business.instagramUrl],
    hasMenu: `${base}/${locale}/menu`,
    acceptsReservations: true,
    ...(business.phoneVerified && business.phone ? { telephone: business.phone } : {}),
    openingHoursSpecification: hours
      .filter((h) => !h.closed && h.opensAt)
      .map((h) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: `https://schema.org/${DAY[h.weekday]}`,
        opens: h.opensAt,
        ...(h.closesAt ? { closes: h.closesAt } : {}),
      })),
  };
  return <Script data={data} />;
}

/** Event structured data: only for verified (non-demo) published events. */
export function EventJsonLd({ event, locale }: { event: LolaEvent; locale: Locale }) {
  if (event.isDemo) return null;
  const base = siteUrl();
  const data = {
    "@context": "https://schema.org",
    "@type": "MusicEvent",
    name: l(event.title, locale),
    description: l(event.description, locale),
    startDate: event.startsAt,
    ...(event.endsAt ? { endDate: event.endsAt } : {}),
    eventStatus:
      event.status === "cancelled" ? "https://schema.org/EventCancelled" : "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: "Lola Downtown",
      address: { "@type": "PostalAddress", streetAddress: "Rr. Ali Pashë Tepelena", addressLocality: "Prishtina", addressCountry: "XK" },
    },
    ...(event.performer ? { performer: { "@type": "PerformingGroup", name: event.performer } } : {}),
    ...(event.posterUrl ? { image: [event.posterUrl] } : {}),
    url: `${base}/${locale}/events/${event.slug}`,
    organizer: { "@type": "Organization", name: "Lola Downtown", url: base },
  };
  return <Script data={data} />;
}
