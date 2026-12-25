import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { PageTitle } from "@/components/admin/ui";
import { Breadcrumbs, StatusPill } from "@/components/admin/cms/Status";
import { getPage } from "@/lib/cms/registry";
import { fmtDate, loadStatuses } from "@/lib/cms/admin";

export async function generateMetadata({ params }: { params: Promise<{ page: string }> }) {
  return { title: getPage((await params).page)?.title ?? "Content" };
}

/** Overview of one page: a card per section, with its publishing status. */
export default async function ContentPage({ params }: { params: Promise<{ page: string }> }) {
  const { page: slug } = await params;
  const page = getPage(slug);
  if (!page) notFound();
  const { db } = await requireAdmin();
  const statuses = await loadStatuses(db, page.sections.map((s) => s.id));

  return (
    <>
      <Breadcrumbs items={[{ label: page.title }]} />
      <PageTitle
        title={page.title}
        action={
          page.slug !== "global" ? (
            <a href={`/api/cms/preview?path=${encodeURIComponent(`/sq${page.path}`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center border border-ink px-4 py-2 text-[14px] font-bold hover:bg-ink hover:text-paper">
              Preview page with drafts
            </a>
          ) : undefined
        }
      >
        {page.description}
      </PageTitle>

      {page.related && (
        <div className="mb-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {page.related.map((r) => (
            <Link key={r.href} href={r.href} className="group border border-ink bg-ink p-5 text-paper transition-colors hover:bg-lola hover:text-ink">
              <span className="block font-serif text-[26px] leading-none">{r.label}</span>
              <span className="mt-2 block text-[14px] opacity-75">{r.description}</span>
            </Link>
          ))}
        </div>
      )}

      <h2 className="mb-4 text-[13px] font-bold uppercase tracking-[0.16em]">Sections</h2>
      <ul className="grid gap-px border border-ink/15 bg-ink/15 sm:grid-cols-2 xl:grid-cols-3">
        {page.sections.map((s) => {
          const st = statuses[s.id];
          const href = s.redirect?.href ?? `/admin/content/${page.slug}/${s.slug}`;
          return (
            <li key={s.id} className="flex flex-col bg-paper p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-serif text-[26px] leading-tight">{s.title}</h3>
                {!s.redirect && <StatusPill status={st} />}
              </div>
              <p className="mt-2 flex-1 text-[14px] text-ink/65">
                {s.redirect
                  ? s.description
                  : st.hasDraft
                    ? `Draft saved ${fmtDate(st.draftAt)}. Not live yet.`
                    : st.publishedAt
                      ? `Published ${fmtDate(st.publishedAt)} · ${st.changes} change${st.changes === 1 ? "" : "s"} from the original`
                      : (s.description ?? "Shows the original text and images.")}
              </p>
              <p className="mt-1 text-[12px] text-ink/50">
                {!s.redirect && `${s.fields.filter((f) => f.type !== "heading").length} fields`}
              </p>
              <Link href={href} className="mt-4 inline-flex w-fit min-h-10 items-center gap-2 bg-lola px-4 py-2 text-[14px] font-bold hover:bg-ink hover:text-lola">
                {s.redirect ? `Open ${s.redirect.label}` : "Edit"}
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
