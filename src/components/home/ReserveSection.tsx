import { getLocale, getTranslations } from "next-intl/server";
import { QuickReserve } from "@/components/reservations/QuickReserve";
import { BistroTable } from "@/components/brand/Illustrations";
import type { Locale, ReservationSettings } from "@/types/content";
import { bookingOptions } from "@/lib/reservations/options";

/** The boldest colour moment: yellow, "Let's make plans." */
export async function ReserveSection({ settings }: { settings: ReservationSettings }) {
  const t = await getTranslations("reserve");
  const th = await getTranslations("homeReserve");
  const locale = (await getLocale()) as Locale;
  const { dates, slots } = bookingOptions(settings, locale);
  const guestLabels = Array.from({ length: settings.maxPartySize - settings.minPartySize + 1 }, (_, i) =>
    t("guestsCount", { count: settings.minPartySize + i }),
  );

  return (
    <section id="reserve" aria-labelledby="reserve-title" className="scheme-yellow relative overflow-hidden bg-bg text-fg">
      <div className="wrap grid-12 gap-y-12 py-[clamp(64px,7vw,112px)] max-md:gap-y-6 max-md:py-[clamp(40px,7svh,64px)] short:py-6">
        <div className="col-span-12 lg:col-span-5">
          <h2 id="reserve-title" className="t-editorial" data-reveal>
            {th("titleA")}
            <br />
            <em className="italic-display tracking-[-0.03em]">{th("titleB")}</em>
          </h2>
          <p className="mt-8 font-serif text-[clamp(22px,2vw,30px)] leading-tight max-md:mt-3 max-md:text-[19px]">
            {th("lineA")}
            <br />
            <em>{th("lineB")}</em>
          </p>
          <BistroTable className="mt-10 hidden h-24 w-32 lg:block" />
        </div>
        <div className="col-span-12 self-end lg:col-span-6 lg:col-start-7">
          <QuickReserve
            action={`/${locale}/reservations`}
            dates={dates}
            slots={slots}
            minParty={settings.minPartySize}
            maxParty={settings.maxPartySize}
            guestLabels={guestLabels}
            labels={{
              date: t("date"),
              time: t("time"),
              guests: t("guests"),
              cta: t("cta"),
              noTimes: t("noTimes"),
              noDates: t("noDates"),
              note: t("requestNote"),
            }}
          />
        </div>
      </div>
    </section>
  );
}
