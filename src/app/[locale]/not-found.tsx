import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Photo } from "@/components/ui/Photo";
import { Arrow } from "@/components/ui/Eyebrow";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <section className="wrap grid-12 min-h-[90vh] items-center gap-y-10 pb-24 pt-[120px]">
      <div className="col-span-12 md:col-span-6">
        <p className="t-label text-fg-2">404</p>
        <h1 className="italic-display mt-4 text-[clamp(64px,10vw,170px)] leading-[0.85] tracking-[-0.04em]">{t("title")}</h1>
        <p className="t-body-lg mt-6 max-w-[32ch] font-serif text-[26px]">{t("body")}</p>
        <div className="mt-10 flex flex-wrap gap-6">
          <Link href="/" className="btn">
            {t("home")} <Arrow />
          </Link>
          <Link href="/menu" className="link-arrow">
            {t("menu")} <Arrow />
          </Link>
        </div>
      </div>
      <div className="col-span-12 md:col-span-5 md:col-start-8">
        <Photo className="aspect-[4/5]" art="door-day" alt="" />
      </div>
    </section>
  );
}
