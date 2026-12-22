import { getTranslations } from "next-intl/server";
import { Photo } from "@/components/ui/Photo";
import { Arrow } from "@/components/ui/Eyebrow";

/** Lola, to go. Only rendered when the delivery link is verified (or in demo preview). */
export async function TakeawaySection({ deliveryUrl, needsVerification, placeholder }: { deliveryUrl: string; needsVerification: boolean; placeholder?: string }) {
  const t = await getTranslations("takeaway");
  const tc = await getTranslations("common");

  return (
    <section aria-labelledby="takeaway-title" className="grain relative overflow-hidden bg-[#ece2d0] text-ink" data-mode="day">
      <div className="wrap grid-12 items-center gap-y-12 py-[clamp(80px,10vw,160px)] max-md:gap-y-7 max-md:py-[clamp(40px,7svh,64px)] short:gap-y-5 short:py-7">
        <div className="col-span-12 md:col-span-5 md:col-start-2" data-reveal="mask">
          <Photo className="aspect-[3/4]" art="takeaway" alt={t("kicker")} sizes="(min-width:768px) 40vw, 100vw" placeholderLabel={placeholder} />
        </div>
        <div className="col-span-12 md:col-span-5 md:col-start-8">
          <p className="t-hand -rotate-[4deg] text-[34px] short:text-[26px]">{t("kicker")}</p>
          <h2 id="takeaway-title" className="t-editorial mt-4" data-reveal>
            {t("titleA")}
            <br />
            <em className="relative">
              {t("titleB")}
              <span aria-hidden="true" className="absolute -bottom-1 left-0 h-[10px] w-full bg-lola/80 -z-10" />
            </em>
          </h2>
          <p className="t-body-lg mt-8 max-w-[30ch] short:mt-3">{t("body")}</p>
          <a href={deliveryUrl} target="_blank" rel="noopener noreferrer" className="btn mt-9 short:mt-4">
            {t("cta")} <Arrow />
            <span className="sr-only">{tc("opensNewTab")}</span>
          </a>
          {needsVerification && <p className="mt-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#6b5a3f]">Wolt link {tc("toVerify")}</p>}
        </div>
      </div>
    </section>
  );
}
