import type { Locale, MenuCategory, MenuItem } from "@/types/content";
import { formatPrice, l } from "@/lib/format";
import { Link } from "@/i18n/navigation";

/** Server-rendered full menu: no-JS / SEO fallback and print source. */
export function StaticMenu({ categories, items, locale }: { categories: MenuCategory[]; items: MenuItem[]; locale: Locale }) {
  return (
    <div>
      {categories.map((c) => {
        const list = items.filter((i) => i.categoryId === c.id);
        if (!list.length) return null;
        return (
          <section key={c.id} id={`cat-${c.slug}`} className="menu-category mt-14">
            <h2 className="pb-3 font-serif text-[clamp(34px,4vw,56px)] leading-none">{l(c.name, locale)}</h2>
            <ul className="mt-2 grid gap-x-16 md:grid-cols-2">
              {list.map((item) => (
                <li key={item.id} className="menu-item py-5">
                  <Link href={`/menu/item/${item.slug}`} className="flex items-baseline justify-between gap-3">
                    <span className="font-serif text-[24px] leading-tight">{l(item.name, locale)}</span>
                    <span className="font-semibold">{formatPrice(item.priceCents, locale) ?? ""}</span>
                  </Link>
                  {item.description && <p className="mt-1 text-[15px] text-fg-2">{l(item.description, locale)}</p>}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
