import { requireAdmin } from "@/lib/admin/auth";
import { AField, Btn, Check, Empty, Flash, PageTitle, Pill, inputCls } from "@/components/admin/ui";
import { ImageInput } from "@/components/admin/ImageInput";
import { addGalleryImage, deleteGalleryImage, updateGalleryImage } from "../../actions";

export const metadata = { title: "Gallery" };

const CATEGORIES = ["interior", "entrance", "drinks", "food", "details", "people", "night"];

function Selects({ category = "interior", mode = "both" }: { category?: string; mode?: string }) {
  return (
    <>
      <AField label="Category">
        <select name="category" defaultValue={category} className={inputCls}>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </AField>
      <AField label="Show in" hint="Day photos lead in Lola mode, night photos in Lolita mode.">
        <select name="mode" defaultValue={mode} className={inputCls}>
          <option value="both">Both</option>
          <option value="day">Lola (day)</option>
          <option value="night">Lolita (night)</option>
        </select>
      </AField>
    </>
  );
}

export default async function GalleryAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams;
  const { db } = await requireAdmin();
  const { data } = await db.from("gallery_images").select("*").order("sort_order");

  return (
    <>
      <PageTitle title="Gallery">
        Real photos of Lola only, and only with permission from anyone recognisable in them. Describe each photo for people using screen readers (“alt text”).
      </PageTitle>
      <Flash ok={sp.ok} error={sp.error} />

      <details className="mb-12 border border-ink p-5" open={!data?.length}>
        <summary className="cursor-pointer text-[15px] font-bold">+ Upload a photo</summary>
        <form action={addGalleryImage} className="mt-6 grid gap-5 md:grid-cols-2">
          <AField label="Photo" wide>
            <ImageInput />
          </AField>
          <AField label="Describe the photo: Albanian">
            <input name="alt_sq" required minLength={3} className={inputCls} placeholder="p.sh. Dera e verdhë e Lolës në mëngjes" />
          </AField>
          <AField label="Describe the photo: English">
            <input name="alt_en" required minLength={3} className={inputCls} placeholder="e.g. Lola's yellow door in the morning" />
          </AField>
          <AField label="Caption: Albanian (optional)">
            <input name="caption_sq" className={inputCls} />
          </AField>
          <AField label="Caption: English (optional)">
            <input name="caption_en" className={inputCls} />
          </AField>
          <Selects />
          <div className="flex items-center gap-4 md:col-span-2">
            <Check name="published" label="Publish now" defaultChecked />
            <Btn type="submit">Upload</Btn>
          </div>
        </form>
      </details>

      {!data?.length ? (
        <Empty>No photos yet. Until you add some, the website shows the temporary artwork.</Empty>
      ) : (
        <ul className="grid gap-8">
          {data.map((g) => (
            <li key={g.id} className="grid gap-5 border-b border-transparent pb-8 md:grid-cols-[200px_1fr]">
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.src} alt={g.alt_en} className="aspect-[4/5] w-full object-cover" />
                <p className="mt-2 flex flex-wrap gap-1">
                  {!g.published && <Pill tone="red">hidden</Pill>}
                  <Pill>{g.mode}</Pill>
                  <Pill>
                    {g.width}×{g.height}
                  </Pill>
                </p>
              </div>
              <div>
                <form action={updateGalleryImage} className="grid gap-4 md:grid-cols-2">
                  <input type="hidden" name="id" value={g.id} />
                  <AField label="Alt text: Albanian">
                    <input name="alt_sq" defaultValue={g.alt_sq} required className={inputCls} />
                  </AField>
                  <AField label="Alt text: English">
                    <input name="alt_en" defaultValue={g.alt_en} required className={inputCls} />
                  </AField>
                  <AField label="Caption: Albanian">
                    <input name="caption_sq" defaultValue={g.caption_sq ?? ""} className={inputCls} />
                  </AField>
                  <AField label="Caption: English">
                    <input name="caption_en" defaultValue={g.caption_en ?? ""} className={inputCls} />
                  </AField>
                  <Selects category={g.category} mode={g.mode} />
                  <AField label="Replace photo (optional)" hint="Keeps the descriptions and order. The old photo stays in the media library." wide>
                    <ImageInput required={false} />
                  </AField>
                  <AField label="Order" hint="Lower numbers come first.">
                    <input name="sort_order" type="number" defaultValue={g.sort_order} className={inputCls} />
                  </AField>
                  <div className="flex items-end gap-4">
                    <Check name="published" label="Published" defaultChecked={g.published} />
                    <Btn type="submit" variant="ghost">
                      Save
                    </Btn>
                  </div>
                </form>
                <form action={deleteGalleryImage} className="mt-3">
                  <input type="hidden" name="id" value={g.id} />
                  <button className="text-[13px] text-[#8c1d18] underline">Remove from gallery</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
