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
          <section key={c.id} id={`cat-${c.slug}`} className="menu-category mt-24 max-md:mt-16">
            <h2 className="border-b border-line-soft pb-5 font-serif max-lg:max-w-none lg:max-w-[calc(100%-clamp(356px,38vw,560px))] text-[clamp(34px,4vw,56px)] leading-none">{l(c.name, locale)}</h2>
            <ul className="max-w-[calc(100%-clamp(356px,38vw,560px))] max-lg:max-w-none">
              {list.map((item) => (
                <li key={item.id} className="menu-item border-b border-line-soft py-7 max-md:py-6">
                  <Link href={`/menu/item/${item.slug}`} className="flex items-baseline justify-between gap-3">
                    <span className="font-serif text-[28px] leading-tight max-md:text-[25px]">{l(item.name, locale)}</span>
                    <span className="text-[18px] font-semibold">{formatPrice(item.priceCents, locale) ?? ""}</span>
                  </Link>
                  {item.description && <p className="mt-2 max-w-[50ch] text-[17px] leading-relaxed text-fg-2 max-md:text-[16px]">{l(item.description, locale)}</p>}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
