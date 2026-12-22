import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { pageMetadata } from "@/lib/seo";
import type { Locale } from "@/types/content";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/privacy", titleKey: "privacyTitle", descriptionKey: "privacyDescription" });
}

const CONTENT = {
  sq: [
    ["Kush jemi", "Lola Downtown, Rr. Ali Pashë Tepelena, Prishtinë, Kosovë, është përgjegjëse për të dhënat e mbledhura përmes kësaj faqeje."],
    ["Çka mbledhim", "Kur kërkon një tavolinë: emrin, numrin e telefonit, email-in, datën, orën, numrin e personave dhe kërkesat e veçanta që na i shkruan vetë. Për mbrojtje nga spami ruajmë një hash të adresës IP, jo vetë adresën."],
    ["Pse", "Vetëm për ta trajtuar kërkesën tënde për tavolinë: për ta konfirmuar, për të të kontaktuar nëse diçka ndryshon dhe për të na mbrojtur nga abuzimi. Nuk i shesim dhe nuk i përdorim për marketing."],
    ["Sa gjatë", "Kërkesat për tavolinë i ruajmë deri në 12 muaj pas datës së rezervimit, pastaj i fshijmë."],
    ["Me kë i ndajmë", "Me ofruesit që e mbajnë faqen në punë: Supabase (baza e të dhënave), Resend (email-et) dhe Vercel (hostimi). Ata i përpunojnë të dhënat vetëm sipas udhëzimeve tona."],
    ["Preferencat në shfletues", "Ruajmë në shfletuesin tënd zgjedhjen Lola/Lolita dhe gjuhën. Nuk përdorim cookie reklamash apo gjurmues të palëve të treta."],
    ["Të drejtat e tua", "Mund të kërkosh qasje, korrigjim ose fshirje të të dhënave të tua duke na shkruar në Instagram (@lola.downtown) ose në adresën e email-it të publikuar nga Lola."],
  ],
  en: [
    ["Who we are", "Lola Downtown, Rr. Ali Pashë Tepelena, Prishtina, Kosovo, is responsible for data collected through this website."],
    ["What we collect", "When you request a table: your name, phone number, email, date, time, party size and any special requests you write. For spam protection we store a hash of your IP address, not the address itself."],
    ["Why", "Only to handle your table request: to confirm it, to contact you if something changes and to protect us from abuse. We don't sell it or use it for marketing."],
    ["How long", "Table requests are kept for up to 12 months after the reservation date, then deleted."],
    ["Who we share it with", "The providers that run this website: Supabase (database), Resend (email) and Vercel (hosting). They process data only on our instructions."],
    ["Browser preferences", "Your Lola/Lolita choice and language are stored in your browser. We use no advertising cookies or third-party trackers."],
    ["Your rights", "You can ask to access, correct or delete your data by messaging us on Instagram (@lola.downtown) or at the email address published by Lola."],
  ],
} as const;

export default async function PrivacyPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("privacy");
  return (
    <article className="wrap max-w-[900px] pb-32 pt-[120px] max-md:pb-14 max-md:pt-[88px] lg:pt-[150px]">
      <h1 className="t-editorial">{t("title")}</h1>
      <p className="mt-6 border-l-4 border-lola pl-4 text-[14px] font-semibold">{t("draft")}</p>
      <div className="mt-12 grid gap-10">
        {CONTENT[locale].map(([h, p]) => (
          <section key={h}>
            <h2 className="font-serif text-[28px]">{h}</h2>
            <p className="t-body-lg mt-3 text-fg-2">{p}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
