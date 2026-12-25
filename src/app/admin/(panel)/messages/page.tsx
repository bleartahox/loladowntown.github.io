import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { Empty, Flash, PageTitle, Pill, inputCls } from "@/components/admin/ui";
import { Breadcrumbs } from "@/components/admin/cms/Status";
import { fmtDate } from "@/lib/cms/admin";

export const metadata = { title: "Messages" };

const FILTERS = [
  ["all", "All messages"],
  ["unread", "Unread"],
  ["read", "Read"],
  ["archived", "Archived"],
] as const;
type Filter = (typeof FILTERS)[number][0];

export default async function MessagesInbox({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; ok?: string; error?: string; page?: string }> }) {
  const sp = await searchParams;
  const { db } = await requireAdmin();
  const filter: Filter = FILTERS.some(([k]) => k === sp.status) ? (sp.status as Filter) : "all";
  const q = (sp.q ?? "").trim().slice(0, 100);
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const PER = 30;

  let query = db.from("contact_messages").select("id, name, email, phone, message, status, locale, created_at", { count: "exact" });
  // "All" = the inbox: everything not archived
  query = filter === "all" ? query.neq("status", "archived") : query.eq("status", filter);
  if (q) {
    const safe = q.replace(/[%_,()\\]/g, " ");
    query = query.or(`name.ilike.%${safe}%,email.ilike.%${safe}%,message.ilike.%${safe}%`);
  }
  const [{ data, count }, unread, archived] = await Promise.all([
    query.order("created_at", { ascending: false }).range((page - 1) * PER, page * PER - 1),
    db.from("contact_messages").select("id", { count: "exact", head: true }).eq("status", "unread"),
    db.from("contact_messages").select("id", { count: "exact", head: true }).eq("status", "archived"),
  ]);
  const counts: Partial<Record<Filter, number>> = { unread: unread.count ?? 0, archived: archived.count ?? 0 };
  const qs = (f: Filter, p = 1) => `/admin/messages?${new URLSearchParams({ ...(f !== "all" ? { status: f } : {}), ...(q ? { q } : {}), ...(p > 1 ? { page: String(p) } : {}) })}`;
  const here = qs(filter, page);

  return (
    <>
      <Breadcrumbs items={[{ label: "Messages" }]} />
      <PageTitle title="Messages">What visitors sent through the contact form on Find Us. Only signed-in staff can see them. Table requests are kept separately under Reservations.</PageTitle>
      <Flash ok={sp.ok} error={sp.error} />

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <nav aria-label="Message folders" className="flex flex-wrap gap-2">
          {FILTERS.map(([k, label]) => (
            <Link key={k} href={qs(k)} aria-current={filter === k ? "page" : undefined} className={`inline-flex min-h-10 items-center gap-2 border px-4 py-2 text-[14px] font-bold ${filter === k ? "border-ink bg-ink text-paper" : "border-ink/30 hover:border-ink"}`}>
              {label}
              {counts[k] ? <span className={`px-1.5 text-[12px] ${k === "unread" ? "bg-lola text-ink" : "bg-ink/10"}`}>{counts[k]}</span> : null}
            </Link>
          ))}
        </nav>
        <form className="flex gap-2" role="search">
          {filter !== "all" && <input type="hidden" name="status" value={filter} />}
          <label htmlFor="msg-q" className="sr-only">
            Search messages
          </label>
          <input id="msg-q" name="q" defaultValue={q} placeholder="Search name, email or text" className={`${inputCls} w-64`} />
          <button className="min-h-11 border border-ink px-4 text-[14px] font-bold hover:bg-ink hover:text-paper">Search</button>
        </form>
      </div>

      {!data?.length ? (
        <Empty>{q ? `No messages match “${q}”.` : filter === "unread" ? "No unread messages. All caught up." : "No messages here yet."}</Empty>
      ) : (
        <ul className="border-t border-transparent">
          {data.map((m) => (
            <li key={m.id} className={`border-b border-transparent ${m.status === "unread" ? "bg-[#fff9e3]" : ""}`}>
              <Link href={`/admin/messages/${m.id}?back=${encodeURIComponent(here)}`} className="grid gap-1 px-3 py-4 hover:bg-lola/30 md:grid-cols-[220px_1fr_150px] md:gap-6">
                <span className="min-w-0">
                  <span className={`block truncate ${m.status === "unread" ? "font-bold" : "font-semibold"}`}>
                    {m.status === "unread" && <span aria-label="Unread" className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-[#b3261e] align-middle" />}
                    {m.name}
                  </span>
                  <span className="block truncate text-[13px] text-ink/60">{m.email}</span>
                </span>
                <span className="line-clamp-2 text-[15px] text-ink/80">{m.message}</span>
                <span className="text-[13px] text-ink/60 md:text-right">
                  {fmtDate(m.created_at)}
                  <span className="mt-1 flex gap-1 md:justify-end">
                    <Pill>{m.locale}</Pill>
                    {m.status === "archived" && <Pill tone="blue">archived</Pill>}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {(count ?? 0) > PER && (
        <nav aria-label="Pages" className="mt-6 flex gap-4 text-[14px] font-semibold">
          {page > 1 && <Link href={qs(filter, page - 1)} className="underline">Newer</Link>}
          <span className="text-ink/60">
            Page {page} of {Math.ceil((count ?? 0) / PER)}
          </span>
          {page * PER < (count ?? 0) && <Link href={qs(filter, page + 1)} className="underline">Older</Link>}
        </nav>
      )}
    </>
  );
}
