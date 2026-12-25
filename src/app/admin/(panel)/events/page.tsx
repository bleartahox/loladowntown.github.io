import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { Btn, Empty, Flash, PageTitle, Pill } from "@/components/admin/ui";
import { isPastInstant } from "@/lib/time";
import { archivePastEvents, eventQuickAction } from "../../actions";

export const metadata = { title: "Events" };

export default async function EventsAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string; show?: string }> }) {
  const sp = await searchParams;
  const { db } = await requireAdmin();
  const archived = sp.show === "archived";
  const { data } = await db
    .from("events")
    .select("id, slug, title_en, starts_at, performer, status, published, featured, archived, poster_url")
    .eq("archived", archived)
    .order("starts_at", { ascending: !archived });
  const back = `/admin/events${archived ? "?show=archived" : ""}`;
  const fmt = (iso: string) => new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Belgrade", weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

  return (
    <>
      <PageTitle title="Events" action={<Link href="/admin/events/new" className="inline-flex min-h-10 items-center border border-lola bg-lola px-4 text-[14px] font-bold">+ New event</Link>}>
        Published events appear in “What’s On” until they have passed. Past events never show as upcoming. Archive them to keep this list tidy.
      </PageTitle>
      <Flash ok={sp.ok} error={sp.error} />
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <Link href="/admin/events" className={!archived ? "font-bold underline" : "underline"}>
          Current
        </Link>
        <Link href="/admin/events?show=archived" className={archived ? "font-bold underline" : "underline"}>
          Archived
        </Link>
        {!archived && (
          <form action={archivePastEvents} className="ml-auto">
            <Btn variant="ghost">Archive all past events</Btn>
          </form>
        )}
      </div>
      {!data?.length ? (
        <Empty>{archived ? "No archived events." : "No events yet. Add the next live night."}</Empty>
      ) : (
        <ul className="border-t border-transparent">
          {data.map((e) => {
            const past = isPastInstant(e.starts_at);
            return (
              <li key={e.id} className="flex flex-wrap items-center gap-4 border-b border-transparent py-4">
                <div className="h-16 w-12 shrink-0 bg-[#254df5]">
                  {e.poster_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={e.poster_url} alt="" className="h-full w-full object-cover grayscale" />
                  )}
                </div>
                <div className="min-w-[14rem] flex-1">
                  <Link href={`/admin/events/${e.id}`} className="text-[18px] font-bold hover:underline">
                    {e.title_en}
                  </Link>
                  <p className="text-[14px] text-ink/65">
                    {fmt(e.starts_at)}
                    {e.performer ? ` · ${e.performer}` : ""}
                  </p>
                </div>
                <span className="flex flex-wrap gap-1">
                  {past && <Pill>past</Pill>}
                  {!e.published && <Pill tone="red">draft</Pill>}
                  {e.featured && <Pill tone="blue">featured</Pill>}
                  {e.status !== "scheduled" && <Pill tone={e.status === "cancelled" ? "red" : "yellow"}>{e.status.replace("_", " ")}</Pill>}
                </span>
                <div className="flex flex-wrap gap-2">
                  {[
                    ...(e.published ? [["unpublish", "Unpublish"]] : [["publish", "Publish"]]),
                    ...(e.status !== "cancelled" && !past ? [["cancel", "Cancel event"]] : []),
                    ...(archived ? [["unarchive", "Restore"]] : [["archive", "Archive"]]),
                  ].map(([action, label]) => (
                    <form key={action} action={eventQuickAction}>
                      <input type="hidden" name="id" value={e.id} />
                      <input type="hidden" name="action" value={action} />
                      <input type="hidden" name="back" value={back} />
                      <Btn variant={action === "cancel" ? "danger" : action === "publish" ? "primary" : "ghost"}>{label}</Btn>
                    </form>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
