import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { Empty, PageTitle, Pill, statusTone } from "@/components/admin/ui";
import { addDays, todayLocal } from "@/lib/time";

export const metadata = { title: "Dashboard" };

export default async function Overview() {
  const { db, profile } = await requireAdmin();
  const today = todayLocal();
  const nowIso = new Date().toISOString();

  const [todayRes, pending, confirmed, events, published, unavailable, unread, recentMsgs, drafts] = await Promise.all([
    db.from("reservations").select("id, reference, reservation_time, party_size, guest_name, status").eq("reservation_date", today).order("reservation_time"),
    db.from("reservations").select("id", { count: "exact", head: true }).eq("status", "pending").gte("reservation_date", today),
    db.from("reservations").select("id", { count: "exact", head: true }).eq("status", "confirmed").gte("reservation_date", today).lte("reservation_date", addDays(today, 7)),
    db.from("events").select("id, title_en, starts_at, published, status").gte("starts_at", nowIso).eq("archived", false).order("starts_at").limit(5),
    db.from("menu_items").select("id", { count: "exact", head: true }).eq("published", true),
    db.from("menu_items").select("id, name_en").eq("published", true).eq("available", false).limit(12),
    db.from("contact_messages").select("id", { count: "exact", head: true }).eq("status", "unread"),
    db.from("contact_messages").select("id, name, message, created_at").eq("status", "unread").order("created_at", { ascending: false }).limit(4),
    db.from("cms_drafts").select("section_id, updated_at").order("updated_at", { ascending: false }).limit(8),
  ]);

  const stats: [string, number | string, string][] = [
    ["Waiting for confirmation", pending.count ?? 0, "/admin/reservations?status=pending"],
    ["Confirmed, next 7 days", confirmed.count ?? 0, "/admin/reservations?status=confirmed"],
    ["Upcoming events", events.data?.length ?? 0, "/admin/events"],
    ["Dishes on the menu", published.count ?? 0, "/admin/menu"],
    ["Unread messages", unread.count ?? 0, "/admin/messages?status=unread"],
    ["Unpublished drafts", drafts.data?.length ?? 0, "#drafts"],
  ];
  const fmt = (iso: string) => new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Belgrade", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

  return (
    <>
      <PageTitle title={`Hi${profile.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""}.`}>
        {new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Belgrade", dateStyle: "full" }).format(new Date())}
      </PageTitle>

      <div className="grid grid-cols-2 border-l border-t border-ink lg:grid-cols-3 2xl:grid-cols-6">
        {stats.map(([label, value, href]) => (
          <Link key={label} href={href} className="border-b border-r border-ink p-5 transition-colors hover:bg-lola">
            <span className="block font-serif text-[56px] leading-none">{value}</span>
            <span className="mt-2 block text-[13px] font-bold uppercase tracking-[0.1em]">{label}</span>
          </Link>
        ))}
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <h2 className="mb-4 text-[13px] font-bold uppercase tracking-[0.16em]">Today&apos;s tables</h2>
          {todayRes.data?.length ? (
            <ul className="border-t border-transparent">
              {todayRes.data.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-transparent py-3">
                  <span className="w-14 font-mono text-[17px] font-bold">{String(r.reservation_time).slice(0, 5)}</span>
                  <span className="flex-1 font-semibold">{r.guest_name}</span>
                  <span>{r.party_size} guests</span>
                  <Pill tone={statusTone(r.status)}>{r.status.replace("_", "-")}</Pill>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>No table requests for today yet.</Empty>
          )}
          <Link href={`/admin/reservations?date=${today}`} className="mt-4 inline-block font-semibold underline">
            Manage today&apos;s reservations
          </Link>
        </section>

        <div className="grid content-start gap-12">
          <section>
            <h2 className="mb-4 text-[13px] font-bold uppercase tracking-[0.16em]">Coming up</h2>
            {events.data?.length ? (
              <ul className="border-t border-transparent">
                {events.data.map((e) => (
                  <li key={e.id} className="border-b border-transparent py-3">
                    <Link href={`/admin/events/${e.id}`} className="font-semibold hover:underline">
                      {e.title_en}
                    </Link>
                    <span className="block text-[14px] text-ink/65">
                      {fmt(e.starts_at)} {!e.published && "· draft"} {e.status === "cancelled" && "· cancelled"}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>
                No upcoming events. <Link href="/admin/events/new" className="underline">Add one</Link>
              </Empty>
            )}
          </section>
          <section>
            <h2 className="mb-4 text-[13px] font-bold uppercase tracking-[0.16em]">New messages</h2>
            {recentMsgs.data?.length ? (
              <ul className="border-t border-transparent">
                {recentMsgs.data.map((m) => (
                  <li key={m.id} className="border-b border-transparent py-3">
                    <Link href={`/admin/messages/${m.id}`} className="font-semibold hover:underline">
                      {m.name}
                    </Link>
                    <span className="block truncate text-[14px] text-ink/65">{m.message}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-ink/65">No unread messages.</p>
            )}
          </section>
          <section id="drafts">
            <h2 className="mb-4 text-[13px] font-bold uppercase tracking-[0.16em]">Drafts waiting to be published</h2>
            {drafts.data?.length ? (
              <ul className="flex flex-wrap gap-2">
                {drafts.data.map((d) => {
                  const [page, slug] = String(d.section_id).split(".");
                  return (
                    <li key={d.section_id}>
                      <Link href={`/admin/content/${page}/${slug}`} className="inline-block border border-ink/30 bg-[#fff6d1] px-3 py-1 text-[14px] hover:border-ink">
                        {d.section_id}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-ink/65">Everything edited is published.</p>
            )}
          </section>
          <section>
            <h2 className="mb-4 text-[13px] font-bold uppercase tracking-[0.16em]">Marked unavailable</h2>
            {unavailable.data?.length ? (
              <ul className="flex flex-wrap gap-2">
                {unavailable.data.map((d) => (
                  <li key={d.id}>
                    <Link href={`/admin/menu/${d.id}`} className="inline-block border border-ink/30 px-3 py-1 text-[14px] hover:border-ink">
                      {d.name_en}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-ink/65">Everything on the menu is available.</p>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
