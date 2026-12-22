import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { AField, Btn, Check, Flash, PageTitle, inputCls } from "@/components/admin/ui";
import { deleteEvent, saveEvent } from "../../../actions";
import { zonedParts } from "@/lib/time";

export const metadata = { title: "Edit event" };

const CATEGORIES = [
  ["live-music", "Live music"],
  ["saxophone", "Live saxophone"],
  ["dj", "DJ night"],
  ["special", "Special evening"],
  ["cocktails", "Cocktail event"],
  ["seasonal", "Seasonal"],
];

const local = (iso: string | null | undefined) => {
  if (!iso) return { date: "", time: "" };
  const p = zonedParts(new Date(iso));
  const pad = (n: number) => String(n).padStart(2, "0");
  return { date: `${p.year}-${pad(p.month)}-${pad(p.day)}`, time: `${pad(p.hour)}:${pad(p.minute)}` };
};

export default async function EditEvent({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; error?: string }> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const { db } = await requireAdmin();
  const isNew = id === "new";
  const { data: e } = isNew ? { data: null } : await db.from("events").select("*").eq("id", id).maybeSingle();
  if (!isNew && !e) notFound();
  const v = e ?? { reservation_enabled: true, status: "scheduled", category: "live-music", published: false };
  const start = local(v.starts_at);
  const end = local(v.ends_at);

  return (
    <>
      <PageTitle title={isNew ? "New event" : v.title_en} action={<Link href="/admin/events" className="underline">← All events</Link>}>
        Times are Prishtina time. Upload the event poster or a photo of the performer. Only publish when the details are confirmed.
      </PageTitle>
      <Flash ok={sp.ok} error={sp.error} />
      {!isNew && v.published && (
        <p className="mb-6">
          <a href={`/sq/events/${v.slug}`} target="_blank" rel="noopener noreferrer" className="underline">
            View on the website ↗︎
          </a>
        </p>
      )}

      <form action={saveEvent} className="grid max-w-[980px] gap-6 md:grid-cols-2">
        {!isNew && <input type="hidden" name="id" value={id} />}
        <AField label="Title: Albanian">
          <input name="title_sq" required defaultValue={v.title_sq ?? ""} className={inputCls} />
        </AField>
        <AField label="Title: English">
          <input name="title_en" required defaultValue={v.title_en ?? ""} className={inputCls} />
        </AField>
        <AField label="Date">
          <input type="date" name="date" required defaultValue={start.date} className={inputCls} />
        </AField>
        <div className="grid grid-cols-2 gap-4">
          <AField label="Starts">
            <input type="time" name="time" required defaultValue={start.time} className={inputCls} />
          </AField>
          <AField label="Ends (optional)">
            <input type="time" name="end_time" defaultValue={end.time} className={inputCls} />
          </AField>
        </div>
        <AField label="Type">
          <select name="category" defaultValue={v.category} className={inputCls}>
            {CATEGORIES.map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </AField>
        <AField label="Artist / performer">
          <input name="performer" defaultValue={v.performer ?? ""} className={inputCls} />
        </AField>
        <AField label="Description: Albanian">
          <textarea name="description_sq" rows={4} defaultValue={v.description_sq ?? ""} className={inputCls} />
        </AField>
        <AField label="Description: English">
          <textarea name="description_en" rows={4} defaultValue={v.description_en ?? ""} className={inputCls} />
        </AField>
        <AField label="Ticket info: Albanian" hint="Optional, e.g. “Hyrja e lirë”.">
          <input name="ticket_info_sq" defaultValue={v.ticket_info_sq ?? ""} className={inputCls} />
        </AField>
        <AField label="Ticket info: English" hint="Optional, e.g. “Free entry”.">
          <input name="ticket_info_en" defaultValue={v.ticket_info_en ?? ""} className={inputCls} />
        </AField>
        <AField label="Availability">
          <select name="status" defaultValue={v.status} className={inputCls}>
            <option value="scheduled">Tables available</option>
            <option value="few_tables">Few tables left</option>
            <option value="sold_out">Fully booked</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </AField>
        <fieldset className="border border-ink/25 p-5">
          <legend className="px-2 text-[12px] font-bold uppercase tracking-[0.12em]">On the website</legend>
          <Check name="published" label="Published" defaultChecked={v.published} />
          <Check name="featured" label="Feature on the homepage" defaultChecked={v.featured} />
          <Check name="reservation_enabled" label="Guests can request a table for this event" defaultChecked={v.reservation_enabled} />
          <Check name="archived" label="Archived" defaultChecked={v.archived} />
        </fieldset>
        <AField label="Poster or photo" hint="Portrait works best (4:5). JPG / PNG / WebP up to 8 MB." wide>
          {v.poster_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={v.poster_url} alt="" className="mb-2 h-48 w-auto object-cover" />
          )}
          <input type="hidden" name="poster_url" value={v.poster_url ?? ""} />
          <input name="poster" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="text-[15px]" />
          {v.poster_url && <Check name="remove_poster" label="Remove current poster" />}
        </AField>
        <AField label="URL name (slug)" hint="Leave empty to create it from the title and date." wide>
          <input name="slug" defaultValue={v.slug ?? ""} pattern="[a-z0-9-]*" className={inputCls} />
        </AField>
        <div className="flex gap-3 md:col-span-2">
          <Btn type="submit">Save event</Btn>
          <Link href="/admin/events" className="inline-flex items-center px-3 underline">
            Cancel
          </Link>
        </div>
      </form>

      {!isNew && (
        <form action={deleteEvent} className="mt-16 border-t border-ink/20 pt-6">
          <input type="hidden" name="id" value={id} />
          <p className="mb-3 text-[14px] text-ink/65">Prefer “Archive”. Deleting removes the event permanently; linked table requests are kept.</p>
          <Btn variant="danger">Delete event</Btn>
        </form>
      )}
    </>
  );
}
