import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { Btn, Flash, PageTitle, Pill } from "@/components/admin/ui";
import { Breadcrumbs } from "@/components/admin/cms/Status";
import { deleteMessage, setMessageStatus } from "../../../messages-actions";
import { fmtDate } from "@/lib/cms/admin";

export const metadata = { title: "Message" };

function StatusForm({ id, back, status, label }: { id: string; back: string; status: string; label: string }) {
  return (
    <form action={setMessageStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <input type="hidden" name="back" value={back} />
      <Btn type="submit" variant="ghost">
        {label}
      </Btn>
    </form>
  );
}

export default async function MessageView({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ back?: string; ok?: string; error?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  if (!z.uuid().safeParse(id).success) notFound();
  const { db } = await requireAdmin();
  const { data: m } = await db.from("contact_messages").select("*").eq("id", id).maybeSingle();
  if (!m) notFound();

  // Opening a message marks it as read
  if (m.status === "unread") {
    const now = new Date().toISOString();
    await db.from("contact_messages").update({ status: "read", read_at: now }).eq("id", id);
    m.status = "read";
    m.read_at = now;
  }

  const back = sp.back && /^\/admin\/messages(\?[\w=&%.+-]*)?$/.test(sp.back) ? sp.back : "/admin/messages";
  const self = `/admin/messages/${id}`;
  const subject = m.locale === "sq" ? "Re: Mesazhi juaj për Lola Downtown" : "Re: Your message to Lola Downtown";
  const quoted = `\n\n\n--- ${fmtDate(m.created_at)}, ${m.name} ---\n${m.message}`;
  const mailto = `mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(quoted)}`;


  return (
    <>
      <Breadcrumbs items={[{ label: "Messages", href: back }, { label: m.name }]} />
      <PageTitle title={m.name} action={<Pill tone={m.status === "archived" ? "blue" : "neutral"}>{m.status}</Pill>}>
        Received {fmtDate(m.created_at)} · written in {m.locale === "sq" ? "Albanian" : "English"}
      </PageTitle>
      <Flash ok={sp.ok} error={sp.error} />

      <div className="grid gap-10 lg:grid-cols-[1fr_300px]">
        <article>
          <p className="whitespace-pre-wrap break-words border-l-4 border-lola bg-white px-6 py-5 font-serif text-[20px] leading-relaxed">{m.message}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={mailto} className="inline-flex min-h-10 items-center gap-2 border border-lola bg-lola px-4 py-2 text-[14px] font-bold hover:border-ink hover:bg-ink hover:text-lola">
              Reply by email
            </a>
            {m.status === "archived" ? <StatusForm id={m.id} back={self} status="read" label="Move back to inbox" /> : <StatusForm id={m.id} back={back} status="archived" label="Archive" />}
            {m.status !== "unread" && <StatusForm id={m.id} back={self} status="unread" label="Mark as unread" />}
          </div>
        </article>

        <aside className="grid content-start gap-8">
          <section>
            <h2 className="mb-3 text-[13px] font-bold uppercase tracking-[0.16em]">Sender</h2>
            <dl className="grid gap-3 text-[15px]">
              <div>
                <dt className="text-[13px] text-ink/60">Name</dt>
                <dd className="font-semibold">{m.name}</dd>
              </div>
              <div>
                <dt className="text-[13px] text-ink/60">Email</dt>
                <dd>
                  <a href={`mailto:${m.email}`} className="break-all font-semibold underline">
                    {m.email}
                  </a>
                </dd>
              </div>
              {m.phone && (
                <div>
                  <dt className="text-[13px] text-ink/60">Phone</dt>
                  <dd>
                    <a href={`tel:${String(m.phone).replace(/\s+/g, "")}`} className="font-semibold underline">
                      {m.phone}
                    </a>
                  </dd>
                </div>
              )}
              {m.read_at && (
                <div>
                  <dt className="text-[13px] text-ink/60">Read</dt>
                  <dd>{fmtDate(m.read_at)}</dd>
                </div>
              )}
            </dl>
          </section>

          <section className="border border-[#8c1d18]/40 p-4">
            <h2 className="mb-2 text-[13px] font-bold uppercase tracking-[0.16em] text-[#8c1d18]">Delete</h2>
            <p className="mb-3 text-[13px] text-ink/70">Permanent: the message cannot be recovered. To keep it out of the way, archive it instead.</p>
            <form action={deleteMessage} className="grid gap-3">
              <input type="hidden" name="id" value={m.id} />
              <label className="flex items-start gap-2 text-[14px]">
                <input type="checkbox" name="confirm" required className="mt-0.5 h-5 w-5 accent-[#8c1d18]" />
                Yes, delete this message permanently
              </label>
              <Btn type="submit" variant="danger">
                Delete message
              </Btn>
            </form>
          </section>

          <Link href={back} className="text-[14px] font-semibold underline">
            Back to messages
          </Link>
        </aside>
      </div>
    </>
  );
}
