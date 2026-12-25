import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { Btn, Empty, Flash, PageTitle, Pill } from "@/components/admin/ui";
import { moveMenuItem, quickToggleMenuItem } from "../../actions";

export const metadata = { title: "Menu" };

export default async function MenuAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string; kind?: string }> }) {
  const sp = await searchParams;
  const { db } = await requireAdmin();
  const kind = sp.kind === "drinks" ? "drinks" : "food";
  const [{ data: cats }, { data: items }] = await Promise.all([
    db.from("menu_categories").select("id, name_en, kind, published, sort_order").eq("kind", kind).order("sort_order"),
    db.from("menu_items").select("id, category_id, name_en, name_sq, price_cents, available, published, featured, allergens_verified, image_url, sort_order").order("sort_order").order("name_en"),
  ]);
  const back = `/admin/menu?kind=${kind}`;
  const eur = (c: number | null) => (c == null ? "no price" : new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(c / 100));

  return (
    <>
      <PageTitle
        title="Menu"
        action={
          <div className="flex gap-2">
            <Link href="/admin/menu/categories" className="inline-flex min-h-10 items-center border border-ink px-4 text-[14px] font-bold">
              Categories
            </Link>
            <Link href="/admin/menu/new" className="inline-flex min-h-10 items-center border border-lola bg-lola px-4 text-[14px] font-bold">
              + Add dish
            </Link>
          </div>
        }
      >
        Only <strong>published</strong> dishes appear on the website. Mark a dish <strong>unavailable</strong> when it runs out: it stays on the menu with a note. Prices are shown only when entered.
      </PageTitle>
      <Flash ok={sp.ok} error={sp.error} />

      <div className="mb-8 flex gap-0 border border-ink w-fit" role="tablist">
        {(["food", "drinks"] as const).map((k) => (
          <Link key={k} href={`/admin/menu?kind=${k}`} role="tab" aria-selected={k === kind} className={`px-5 py-2 text-[14px] font-bold uppercase tracking-[0.1em] ${k === kind ? "bg-ink text-lola" : ""}`}>
            {k}
          </Link>
        ))}
      </div>

      {!cats?.length && <Empty>No categories yet. Create one under “Categories”.</Empty>}
      {cats?.map((c) => {
        const list = items?.filter((i) => i.category_id === c.id) ?? [];
        return (
          <section key={c.id} className="mb-10">
            <h2 className="mb-3 flex items-center gap-3 font-serif text-[28px]">
              {c.name_en} {!c.published && <Pill tone="red">hidden</Pill>}
            </h2>
            {!list.length ? (
              <p className="text-ink/60">No dishes yet.</p>
            ) : (
              <ul className="border-t border-transparent">
                {list.map((i, idx) => (
                  <li key={i.id} className="flex flex-wrap items-center gap-3 border-b border-transparent py-3">
                    <div className="flex flex-col">
                      <form action={moveMenuItem}>
                        <input type="hidden" name="id" value={i.id} />
                        <input type="hidden" name="dir" value="up" />
                        <input type="hidden" name="back" value={back} />
                        <button disabled={idx === 0} aria-label={`Move ${i.name_en} up`} className="px-2 leading-none disabled:opacity-20">
                          ▲
                        </button>
                      </form>
                      <form action={moveMenuItem}>
                        <input type="hidden" name="id" value={i.id} />
                        <input type="hidden" name="dir" value="down" />
                        <input type="hidden" name="back" value={back} />
                        <button disabled={idx === list.length - 1} aria-label={`Move ${i.name_en} down`} className="px-2 leading-none disabled:opacity-20">
                          ▼
                        </button>
                      </form>
                    </div>
                    <Link href={`/admin/menu/${i.id}`} className="min-w-[12rem] flex-1">
                      <span className="block font-semibold hover:underline">{i.name_en}</span>
                      <span className="block text-[14px] text-ink/60">{i.name_sq}</span>
                    </Link>
                    <span className="w-24 text-right font-mono">{eur(i.price_cents)}</span>
                    <span className="flex w-60 flex-wrap gap-1">
                      {!i.published && <Pill tone="red">draft</Pill>}
                      {!i.available && <Pill tone="yellow">unavailable</Pill>}
                      {i.featured && <Pill tone="blue">featured</Pill>}
                      {!i.allergens_verified && <Pill>allergens unverified</Pill>}
                      {!i.image_url && <Pill>no photo</Pill>}
                    </span>
                    <form action={quickToggleMenuItem}>
                      <input type="hidden" name="id" value={i.id} />
                      <input type="hidden" name="field" value="available" />
                      <input type="hidden" name="value" value={String(!i.available)} />
                      <input type="hidden" name="back" value={back} />
                      <Btn variant="ghost">{i.available ? "Sold out" : "Available again"}</Btn>
                    </form>
                    <form action={quickToggleMenuItem}>
                      <input type="hidden" name="id" value={i.id} />
                      <input type="hidden" name="field" value="published" />
                      <input type="hidden" name="value" value={String(!i.published)} />
                      <input type="hidden" name="back" value={back} />
                      <Btn variant={i.published ? "ghost" : "primary"}>{i.published ? "Unpublish" : "Publish"}</Btn>
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </>
  );
}
