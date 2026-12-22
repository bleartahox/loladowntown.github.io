import type { LolaEvent } from "@/types/content";
import { addDays, todayLocal, zonedTimeToUtc } from "@/lib/time";

/**
 * DEMO EVENTS: clearly marked as examples (isDemo = true).
 * Dates are generated relative to "today" so the layout can be
 * previewed. They are never shown when Supabase is configured.
 */
export function demoEvents(now: Date = new Date()): LolaEvent[] {
  const today = todayLocal(now);
  const at = (days: number, time: string) => zonedTimeToUtc(addDays(today, days), time).toISOString();

  return [
    {
      id: "demo-sax",
      slug: "example-sax-night",
      title: { sq: "Sax Night", en: "Sax Night" },
      description: {
        sq: "Shembull eventi. Një mbrëmje me saksofon live, kokteje dhe drita të ulëta. Eventet e vërteta publikohen nga ekipi i Lolës.",
        en: "Example event. An evening of live saxophone, cocktails and low lights. Real events are published by the Lola team.",
      },
      category: "saxophone",
      startsAt: at(3, "21:00"),
      endsAt: null,
      performer: "Example performer",
      posterUrl: null,
      posterArt: "event-sax",
      ticketInfo: { sq: "Hyrja e lirë (shembull)", en: "Free entry (example)" },
      reservationEnabled: true,
      status: "scheduled",
      featured: true,
      published: true,
      archived: false,
      isDemo: true,
    },
    {
      id: "demo-dj",
      slug: "example-dj-night",
      title: { sq: "Lolita DJ Night", en: "Lolita DJ Night" },
      description: {
        sq: "Shembull eventi. Vinyl, disko dhe ajo ndjenja që ‘edhe një’ është ide shumë e mirë.",
        en: "Example event. Vinyl, disco and the feeling that ‘one more’ is a very good idea.",
      },
      category: "dj",
      startsAt: at(6, "22:00"),
      endsAt: null,
      performer: "Example DJ",
      posterUrl: null,
      posterArt: "event-dj",
      ticketInfo: null,
      reservationEnabled: true,
      status: "few_tables",
      featured: false,
      published: true,
      archived: false,
      isDemo: true,
    },
    {
      id: "demo-live",
      slug: "example-live-acoustic",
      title: { sq: "Live Acoustic", en: "Live Acoustic" },
      description: {
        sq: "Shembull eventi. Kitarë, zë dhe tavolina plot shokë.",
        en: "Example event. Guitar, voice and tables full of friends.",
      },
      category: "live-music",
      startsAt: at(10, "20:30"),
      endsAt: null,
      performer: "Example duo",
      posterUrl: null,
      posterArt: "event-live",
      ticketInfo: null,
      reservationEnabled: true,
      status: "scheduled",
      featured: false,
      published: true,
      archived: false,
      isDemo: true,
    },
  ];
}
