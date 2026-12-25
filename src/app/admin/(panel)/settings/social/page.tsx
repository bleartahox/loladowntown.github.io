import { requireAdmin } from "@/lib/admin/auth";
import { AField, Btn, Flash, PageTitle, Section, inputCls } from "@/components/admin/ui";
import { Breadcrumbs } from "@/components/admin/cms/Status";
import { saveSocial } from "../../../actions";

export const metadata = { title: "Social media" };

export default async function SocialSettings({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams;
  const { db } = await requireAdmin();
  const { data: b } = await db.from("business_settings").select("instagram_url, instagram_handle").eq("id", 1).maybeSingle();
  return (
    <>
      <Breadcrumbs items={[{ label: "Global settings", href: "/admin/content/global" }, { label: "Social media" }]} />
      <PageTitle title="Social media">Used in the header menu, footer, Find Us, gallery and events. Instagram is the only social profile the website shows.</PageTitle>
      <Flash ok={sp.ok} error={sp.error} />
      <Section title="Instagram">
        <form action={saveSocial} className="grid max-w-[760px] gap-5 md:grid-cols-2">
          <AField label="Instagram link" hint="Starts with https://">
            <input name="instagram_url" type="url" required defaultValue={b?.instagram_url ?? ""} className={inputCls} />
          </AField>
          <AField label="Instagram handle" hint="As shown on the site, e.g. @lola.downtown">
            <input name="instagram_handle" required pattern="@?[A-Za-z0-9._]{1,30}" defaultValue={b?.instagram_handle ?? ""} className={inputCls} />
          </AField>
          <div className="md:col-span-2">
            <Btn type="submit">Save social media</Btn>
          </div>
        </form>
      </Section>
    </>
  );
}
