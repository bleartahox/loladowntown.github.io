import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { AField, Btn, Check, Flash, PageTitle, inputCls } from "@/components/admin/ui";
import { deleteMenuItem, saveMenuItem } from "../../../actions";
import { ALLERGENS, DIETARY_TAGS } from "@/types/content";

export const metadata = { title: "Edit dish" };

export default async function EditDish({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; error?: string }> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const { db } = await requireAdmin();
  const isNew = id === "new";
  const [{ data: cats }, itemRes] = await Promise.all([
    db.from("menu_categories").select("id, name_en, kind").order("kind").order("sort_order"),
    isNew ? Promise.resolve({ data: null }) : db.from("menu_items").select("*").eq("id", id).maybeSingle(),
  ]);
  const item = itemRes.data;
  if (!isNew && !item) notFound();
  const v = item ?? { available: true, published: false, sort_order: 0, allergens: [], dietary_tags: [] };

  return (
    <>
      <PageTitle title={isNew ? "New dish" : v.name_en} action={<Link href="/admin/menu" className="underline">All dishes</Link>}>
        Write in both languages. Only tick “allergens verified” when the kitchen has checked the list; otherwise guests see “ask our team”.
      </PageTitle>
      <Flash ok={sp.ok} error={sp.error} />

      <form action={saveMenuItem} className="grid max-w-[980px] gap-6 md:grid-cols-2">
        {!isNew && <input type="hidden" name="id" value={id} />}
        <AField label="Name: Albanian">
          <input name="name_sq" required defaultValue={v.name_sq ?? ""} className={inputCls} />
        </AField>
        <AField label="Name: English">
          <input name="name_en" required defaultValue={v.name_en ?? ""} className={inputCls} />
        </AField>
        <AField label="Category">
          <select name="category_id" required defaultValue={v.category_id ?? ""} className={inputCls}>
            <option value="">Choose…</option>
            {cats?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.kind === "food" ? "Food" : "Drinks"} · {c.name_en}
              </option>
            ))}
          </select>
        </AField>
        <AField label="Price (€)" hint="e.g. 6.50. Leave empty to hide the price.">
          <input name="price" inputMode="decimal" defaultValue={v.price_cents != null ? (v.price_cents / 100).toFixed(2) : ""} className={inputCls} />
        </AField>
        <AField label="Description: Albanian">
          <textarea name="description_sq" rows={3} defaultValue={v.description_sq ?? ""} className={inputCls} />
        </AField>
        <AField label="Description: English">
          <textarea name="description_en" rows={3} defaultValue={v.description_en ?? ""} className={inputCls} />
        </AField>
        <AField label="Ingredients: Albanian" hint="Optional, comma separated.">
          <textarea name="ingredients_sq" rows={2} defaultValue={v.ingredients_sq ?? ""} className={inputCls} />
        </AField>
        <AField label="Ingredients: English">
          <textarea name="ingredients_en" rows={2} defaultValue={v.ingredients_en ?? ""} className={inputCls} />
        </AField>

        <fieldset className="md:col-span-2 border border-ink/25 p-5">
          <legend className="px-2 text-[12px] font-bold uppercase tracking-[0.12em]">Allergens</legend>
          <div className="grid grid-cols-2 gap-x-6 sm:grid-cols-3 lg:grid-cols-5">
            {ALLERGENS.map((a) => (
              <Check key={a} name="allergens" label={a} defaultChecked={(v.allergens as string[]).includes(a)} />
            ))}
          </div>
          <div className="mt-4 border-t border-transparent pt-4">
            <Check name="allergens_verified" label="Allergens verified by the kitchen" defaultChecked={v.allergens_verified} hint="Only then are allergens shown to guests." />
          </div>
        </fieldset>

        <fieldset className="border border-ink/25 p-5">
          <legend className="px-2 text-[12px] font-bold uppercase tracking-[0.12em]">Dietary</legend>
          {DIETARY_TAGS.map((t) => (
            <Check key={t} name="dietary_tags" label={t} defaultChecked={(v.dietary_tags as string[]).includes(t)} />
          ))}
        </fieldset>

        <fieldset className="border border-ink/25 p-5">
          <legend className="px-2 text-[12px] font-bold uppercase tracking-[0.12em]">On the website</legend>
          <Check name="published" label="Published" defaultChecked={v.published} />
          <Check name="available" label="Available today" defaultChecked={v.available} />
          <Check name="featured" label="Featured on the homepage" defaultChecked={v.featured} />
          <AField label="Order in category" hint="Lower numbers come first.">
            <input name="sort_order" type="number" defaultValue={v.sort_order ?? 0} className={inputCls} />
          </AField>
        </fieldset>

        <AField label="Photo" hint="JPG / PNG / WebP, up to 8 MB. Real photos of the dish only." wide>
          {v.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={v.image_url} alt="" className="mb-2 h-40 w-auto object-cover" />
          )}
          <input type="hidden" name="image_url" value={v.image_url ?? ""} />
          <input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="text-[15px]" />
          {v.image_url && <Check name="remove_image" label="Remove current photo" />}
        </AField>

        <AField label="URL name (slug)" hint="Leave empty to create it from the English name." wide>
          <input name="slug" defaultValue={v.slug ?? ""} pattern="[a-z0-9-]*" className={inputCls} />
        </AField>

        <div className="flex flex-wrap gap-3 md:col-span-2">
          <Btn type="submit">Save dish</Btn>
          <Link href="/admin/menu" className="inline-flex items-center px-3 underline">
            Cancel
          </Link>
        </div>
      </form>

      {!isNew && (
        <form action={deleteMenuItem} className="mt-16 border-t border-transparent pt-6">
          <input type="hidden" name="id" value={id} />
          <p className="mb-3 text-[14px] text-ink/65">Prefer “Unpublish” if the dish may come back. Deleting cannot be undone.</p>
          <Btn variant="danger">Delete dish</Btn>
        </form>
      )}
    </>
  );
}
