import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { PageTitle } from "@/components/admin/ui";
import { Breadcrumbs, StatusPill } from "@/components/admin/cms/Status";
import { ActionButton, CmsForm } from "@/components/admin/cms/CmsForm";
import { FieldHeading, ImageField, LinkField, ListField, SectionsField, TextField } from "@/components/admin/cms/fields";
import { discardCmsDraft, restoreCmsRevision, saveCmsSection } from "../../../../cms-actions";
import { getPage } from "@/lib/cms/registry";
import { getPath, type PrivacySection, type SectionContent } from "@/lib/cms/content";
import { fmtDate, loadLibrary, loadRevisions, loadStatuses } from "@/lib/cms/admin";
import en from "../../../../../../../messages/en.json";
import sq from "../../../../../../../messages/sq.json";

export async function generateMetadata({ params }: { params: Promise<{ page: string; section: string }> }) {
  const { page, section } = await params;
  const p = getPage(page);
  return { title: `${p?.sections.find((s) => s.slug === section)?.title ?? "Section"} · ${p?.title ?? ""}` };
}

const MSG = { sq, en };
const str = (l: "sq" | "en", key: string) => {
  const v = getPath(MSG[l], key);
  return typeof v === "string" ? v : "";
};
const arr = <T,>(l: "sq" | "en", key: string) => {
  const v = getPath(MSG[l], key);
  return (Array.isArray(v) ? v : []) as T[];
};

export default async function SectionEditor({ params }: { params: Promise<{ page: string; section: string }> }) {
  const { page: pageSlug, section: sectionSlug } = await params;
  const page = getPage(pageSlug);
  const section = page?.sections.find((s) => s.slug === sectionSlug);
  if (!page || !section) notFound();
  if (section.redirect) redirect(section.redirect.href);

  const { db } = await requireAdmin();
  const hasImages = section.fields.some((f) => f.type === "image");
  const [statuses, revisions, library] = await Promise.all([loadStatuses(db, [section.id]), loadRevisions(db, section.id), hasImages ? loadLibrary(db) : Promise.resolve([])]);
  const st = statuses[section.id];
  const live: SectionContent = st.published ?? {};
  const start: SectionContent = st.draft ?? live;

  const fields = section.fields.map((f, i) => {
    switch (f.type) {
      case "heading":
        return <FieldHeading key={i} label={f.label} hint={f.hint} />;
      case "text": {
        const def = { sq: str("sq", f.key), en: str("en", f.key) };
        const pick = (c: SectionContent, l: "sq" | "en") => {
          const v = c.t?.[f.key]?.[l];
          return typeof v === "string" ? v : def[l];
        };
        return (
          <TextField
            key={i}
            name={f.key}
            label={f.label}
            hint={f.hint}
            defaults={def}
            values={{ sq: pick(start, "sq"), en: pick(start, "en") }}
            live={{ sq: pick(live, "sq"), en: pick(live, "en") }}
          />
        );
      }
      case "list": {
        const def = { sq: arr<string>("sq", f.key), en: arr<string>("en", f.key) };
        const pick = (l: "sq" | "en") => {
          const v = start.t?.[f.key]?.[l];
          return Array.isArray(v) ? (v as string[]) : def[l];
        };
        return <ListField key={i} name={f.key} label={f.label} hint={f.hint} defaults={def} values={{ sq: pick("sq"), en: pick("en") }} />;
      }
      case "sections": {
        const def = { sq: arr<PrivacySection>("sq", f.key), en: arr<PrivacySection>("en", f.key) };
        const pick = (l: "sq" | "en") => {
          const v = start.t?.[f.key]?.[l];
          return Array.isArray(v) ? (v as PrivacySection[]) : def[l];
        };
        return <SectionsField key={i} name={f.key} label={f.label} hint={f.hint} defaults={def} values={{ sq: pick("sq"), en: pick("en") }} />;
      }
      case "link":
        return <LinkField key={i} id={f.id} label={f.label} hint={f.hint} def={f.default} value={start.l?.[f.id] ?? f.default} live={live.l?.[f.id] ?? f.default} />;
      case "image": {
        const cur = start.i?.[f.id];
        return (
          <ImageField
            key={`${i}-${cur?.src ?? "original"}`}
            id={f.id}
            label={f.label}
            hint={f.hint}
            decorative={f.decorative}
            defaultSrc={f.default}
            defaultAlt={{ sq: f.altKey ? str("sq", f.altKey) : "", en: f.altKey ? str("en", f.altKey) : "" }}
            current={{ src: cur?.src ?? null, width: cur?.width ?? null, height: cur?.height ?? null, alt: { sq: cur?.alt?.sq ?? "", en: cur?.alt?.en ?? "" } }}
            liveSrc={live.i?.[f.id]?.src ?? null}
            library={library}
          />
        );
      }
    }
  });

  return (
    <>
      <Breadcrumbs items={[{ label: page.title, href: `/admin/content/${page.slug}` }, { label: section.title }]} />
      <PageTitle title={section.title} action={<StatusPill status={st} />}>
        {section.description ?? `Part of ${page.title}.`} Text is edited in Albanian and English; an empty box shows the original text.
      </PageTitle>

      <div className="grid gap-10 xl:grid-cols-[1fr_280px]">
        <div className="min-w-0">
          <CmsForm
            action={saveCmsSection}
            sectionId={section.id}
            footer={
              <>
                <button type="submit" name="intent" value="draft" className="inline-flex min-h-11 items-center border border-ink px-5 py-2 text-[14px] font-bold hover:bg-ink hover:text-paper">
                  Save draft
                </button>
                {page.slug !== "global" || section.slug !== "seo" ? (
                  <button type="submit" name="intent" value="preview" className="inline-flex min-h-11 items-center border border-ink px-5 py-2 text-[14px] font-bold hover:bg-ink hover:text-paper">
                    Preview
                  </button>
                ) : null}
                <button type="submit" name="intent" value="publish" className="inline-flex min-h-11 items-center border border-lola bg-lola px-5 py-2 text-[14px] font-bold hover:border-ink hover:bg-ink hover:text-lola">
                  Publish
                </button>
              </>
            }
          >
            {fields}
          </CmsForm>
        </div>

        <aside className="grid content-start gap-8 xl:sticky xl:top-8 xl:order-none">
          <section>
            <h2 className="mb-3 text-[13px] font-bold uppercase tracking-[0.16em]">Status</h2>
            <dl className="grid gap-2 text-[14px]">
              <div>
                <dt className="text-ink/60">On the website</dt>
                <dd className="font-semibold">{st.publishedVersion ? `Version ${st.publishedVersion}, ${fmtDate(st.publishedAt)}` : "Original text and images"}</dd>
              </div>
              <div>
                <dt className="text-ink/60">Draft</dt>
                <dd className="font-semibold">{st.hasDraft ? `Saved ${fmtDate(st.draftAt)}` : "None"}</dd>
              </div>
            </dl>
            {st.draft && (
              <div className="mt-4">
                <ActionButton action={discardCmsDraft} fields={{ section: section.id }} label="Discard draft" variant="danger" confirm="Throw away the draft? The published version stays as it is." />
              </div>
            )}
            <p className="mt-4 text-[13px] text-ink/60">
              Publishing changes only this section. Other drafts stay drafts.{" "}
              <Link href={`/admin/content/${page.slug}`} className="underline">
                All {page.title} sections
              </Link>
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-[13px] font-bold uppercase tracking-[0.16em]">Published versions</h2>
            {revisions.length ? (
              <ol className="grid gap-2 border-t border-transparent pt-2 text-[14px]">
                {revisions.map((r) => (
                  <li key={r.id} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-transparent pb-2">
                    <span>
                      <strong>v{r.version}</strong> <span className="text-ink/60">{fmtDate(r.published_at)}</span>
                      {r.version === st.publishedVersion && <span className="ml-2 text-[12px] font-bold uppercase text-[#2f3d1c]">live</span>}
                    </span>
                    {r.version !== st.publishedVersion && (
                      <ActionButton action={restoreCmsRevision} fields={{ revision: r.id }} label="Restore as draft" variant="link" confirm={`Load version ${r.version} into the draft? Your current draft is replaced.`} />
                    )}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-[14px] text-ink/60">Not published yet. Each publish is kept here so you can go back.</p>
            )}
          </section>
        </aside>
      </div>
    </>
  );
}
