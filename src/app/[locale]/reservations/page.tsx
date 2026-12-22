import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getBusiness, getOpeningHours, getReservationSettings, getUpcomingEvents } from "@/lib/data/public";
import { bookingOptions } from "@/lib/reservations/options";
import { ReservationForm } from "@/components/reservations/ReservationForm";
import { Muse } from "@/components/brand/Artwork";
import { Sprig } from "@/components/brand/Ornaments";
import { HoursList, hoursLines } from "@/components/layout/HoursList";
import { formatEventDate, l } from "@/lib/format";
import { isDemoMode } from "@/lib/env";
import { pageMetadata } from "@/lib/seo";
import type { Locale } from "@/types/content";

// Slots depend on "now": render per request.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/reservations", titleKey: "reservationsTitle", descriptionKey: "reservationsDescription" });
}

type Search = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function ReservationsPage({ params, searchParams }: { params: Promise<{ locale: Locale }>; searchParams: Search }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const [t, th, hours, { settings }, business, events] = await Promise.all([
    getTranslations("reserve"),
    getTranslations("hours"),
    getOpeningHours(),
    getReservationSettings(),
    getBusiness(),
    getUpcomingEvents(),
  ]);
  const { dates, slots } = bookingOptions(settings, locale, 45);
  const ta = await getTranslations("art");
  const bookableEvents = events.upcoming
    .filter((e) => e.reservationEnabled && e.status !== "cancelled" && e.status !== "sold_out" && !e.isDemo)
    .map((e) => ({ slug: e.slug, label: `${l(e.title, locale)} · ${formatEventDate(e.startsAt, locale)}` }));
  const guests = Number(one(sp.guests));

  return (
    <div className="scheme-yellow min-h-screen bg-bg text-fg">
      <div className="wrap grid-12 gap-y-14 pb-32 pt-[120px] max-md:gap-y-6 max-md:pb-14 max-md:pt-[88px] lg:pt-[150px]">
        <header className="col-span-12 lg:col-span-4">
          <Sprig className="sway mb-5 h-10 w-10" />
          <h1 className="t-editorial">
            {t("titleA")}
            <br />
            <em>{t("titleB")}</em>
          </h1>
          <p className="mt-6 font-serif text-[clamp(22px,2vw,30px)] leading-snug max-md:mt-3 max-md:text-[19px]">
            {t("lineA")}
            <br />
            {t("lineB")}
          </p>
          <div className="mt-10 hidden w-[200px] lg:block xl:w-[230px]" data-reveal>
            <Muse dayTitle={ta("lola")} nightTitle={ta("lolita")} />
          </div>
          <div className="mt-10 hidden lg:block">
            <HoursList lines={hoursLines(hours, th as never)} />
          </div>
        </header>
        <div className="col-span-12 lg:col-span-7 lg:col-start-6">
          <ReservationForm
            dates={dates}
            slots={slots}
            minParty={settings.minPartySize}
            maxParty={settings.maxPartySize}
            events={bookableEvents}
            initial={{ date: one(sp.date), time: one(sp.time), guests: Number.isFinite(guests) ? guests : undefined, event: one(sp.event) }}
            instagramHandle={business.instagramHandle}
            instagramUrl={business.instagramUrl}
            demo={isDemoMode()}
          />
        </div>
      </div>
    </div>
  );
}
