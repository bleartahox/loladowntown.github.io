import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { pageMetadata } from "@/lib/seo";
import { parseRichText, type PrivacySection } from "@/lib/cms/content";
import type { Locale } from "@/types/content";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/privacy", titleKey: "privacyTitle", descriptionKey: "privacyDescription" });
}

/** Policy text lives in messages (privacy.sections) and is editable in the dashboard (Privacy Policy). */
export default async function PrivacyPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("privacy");
  const sections = (t.raw("sections") as PrivacySection[]).filter((s) => s?.title && s?.body);
  const draft = t("draft").trim();
  return (
    <article className="wrap max-w-[900px] pb-32 pt-[120px] max-md:pb-14 max-md:pt-[88px] lg:pt-[150px]">
      <h1 className="t-editorial">{t("title")}</h1>
      {draft && <p className="mt-6 border-l-4 border-lola pl-4 text-[14px] font-semibold">{draft}</p>}
      <div className="mt-12 grid gap-10">
        {sections.map((s, i) => (
          <section key={i}>
            <h2 className="font-serif text-[28px]">{s.title}</h2>
            {parseRichText(s.body).map((paragraph, j) => (
              <p key={j} className="t-body-lg mt-3 text-fg-2">
                {paragraph.map((part, k) =>
                  "href" in part ? (
                    <a key={k} href={part.href} className="link-u" {...(part.href.startsWith("https://") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                      {part.text}
                    </a>
                  ) : (
                    <span key={k}>{part.text}</span>
                  ),
                )}
              </p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}
