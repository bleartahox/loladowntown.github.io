import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { AField, Btn, Check, Flash, PageTitle, inputCls } from "@/components/admin/ui";
import { deleteCategory, saveCategory } from "../../../actions";

export const metadata = { title: "Menu categories" };

type Cat = { id?: string; slug?: string; kind?: string; name_sq?: string; name_en?: string; highlight?: string | null; sort_order?: number; published?: boolean };

function CategoryForm({ c }: { c: Cat }) {
  return (
    <form action={saveCategory} className="grid gap-4 md:grid-cols-[1fr_1fr_120px_130px_90px] md:items-end">
      {c.id && <input type="hidden" name="id" value={c.id} />}
      <AField label="Name: Albanian">
        <input name="name_sq" required defaultValue={c.name_sq} className={inputCls} />
      </AField>
      <AField label="Name: English">
        <input name="name_en" required defaultValue={c.name_en} className={inputCls} />
      </AField>
      <AField label="Type">
        <select name="kind" defaultValue={c.kind ?? "food"} className={inputCls}>
          <option value="food">Food</option>
          <option value="drinks">Drinks</option>
        </select>
      </AField>
      <AField label="Highlight">
        <select name="highlight" defaultValue={c.highlight ?? ""} className={inputCls}>
          <option value="">Always</option>
          <option value="day">By day</option>
          <option value="night">By night</option>
        </select>
      </AField>
      <AField label="Order">
        <input name="sort_order" type="number" defaultValue={c.sort_order ?? 0} className={inputCls} />
      </AField>
      <input type="hidden" name="slug" value={c.slug ?? ""} />
      <div className="flex flex-wrap items-center gap-4 md:col-span-5">
        <Check name="published" label="Visible on the menu" defaultChecked={c.published ?? true} />
        <Btn type="submit">{c.id ? "Save" : "Add category"}</Btn>
      </div>
    </form>
  );
}

export default async function Categories({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams;
  const { db } = await requireAdmin();
  const { data } = await db.from("menu_categories").select("*").order("kind").order("sort_order");
  return (
    <>
      <PageTitle title="Categories" action={<Link href="/admin/menu" className="underline">Menu</Link>}>
        Categories with no published dishes are hidden on the website automatically. “Highlight” decides whether a category is emphasised in Lola (day) or Lolita (night) mode; the full menu is always available.
      </PageTitle>
      <Flash ok={sp.ok} error={sp.error} />
      <ul className="grid gap-0 border-t border-transparent">
        {data?.map((c) => (
          <li key={c.id} className="border-b border-transparent py-6">
            <CategoryForm c={c} />
            <form action={deleteCategory} className="mt-2">
              <input type="hidden" name="id" value={c.id} />
              <button className="text-[13px] text-[#8c1d18] underline">Delete category</button>
            </form>
          </li>
        ))}
      </ul>
      <h2 className="mb-4 mt-12 text-[13px] font-bold uppercase tracking-[0.16em]">New category</h2>
      <CategoryForm c={{}} />
    </>
  );
}
