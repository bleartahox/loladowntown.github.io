"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { DietaryTag, Locale, MenuCategory, MenuItem, MenuKind } from "@/types/content";
import { formatPrice, l, normalizeSearch } from "@/lib/format";
import { Crescent, Leaf, Lemon, Martini, Shell, Sprig, Sun, WineGlass } from "@/components/brand/Ornaments";
import { Photo } from "@/components/ui/Photo";

/** One small hand-drawn ornament per category, cycled so neighbours never repeat. */
const ORNAMENTS = [Sun, Sprig, Lemon, Shell, Leaf, Martini, WineGlass, Crescent];

/** One photograph per category, shown beside the list (like a printed menu). */
const CATEGORY_PHOTOS: Record<string, { src: string; alt: Record<Locale, string> }> = {
  breakfast: { src: "/images/menu/avocado-toast.jpg", alt: { sq: "Bukë e thekur me avokado dhe vezë të ziera", en: "Toast with avocado and poached eggs" } },
  brunch: { src: "/images/menu/french-toast.jpg", alt: { sq: "Bukë franceze me luleshtrydhe dhe boronica", en: "French toast with strawberries and blueberries" } },
  tapas: { src: "/images/menu/night-table.jpg", alt: { sq: "Tavolinë me kafshata të vogla dhe kokteje", en: "A table of small bites and cocktails" } },
  "night-bites": { src: "/images/menu/mozzarella-sticks.jpg", alt: { sq: "Shkopinj mocarele të skuqur me salcë domatesh", en: "Fried mozzarella sticks with tomato dip" } },
  sandwiches: { src: "/images/menu/toasted-sandwich.jpg", alt: { sq: "Sanduiç i thekur me djathë të shkrirë dhe perime", en: "A toasted sandwich with melted cheese and vegetables" } },
  "street-food": { src: "/images/menu/tacos-board.jpg", alt: { sq: "Tako me mish të grirë, djathë, domate dhe salcë kosi në dërrasë druri", en: "Beef tacos with cheese, tomato and sour cream on a wooden board" } },
  pasta: { src: "/images/menu/pasta-creamy.jpg", alt: { sq: "Fetuçine me salcë kremoze, spinaq dhe pulë në tigan", en: "Fettuccine in a creamy sauce with spinach and chicken in a pan" } },
  salads: { src: "/images/menu/salad-mozzarella.jpg", alt: { sq: "Sallatë me mocarela, ullinj dhe domate qershi", en: "Salad with mozzarella, olives and cherry tomatoes" } },
  coffee: { src: "/images/menu/coffee-latte.jpg", alt: { sq: "Kafe me qumësht në diell", en: "A latte in the sun" } },
  cocktails: { src: "/images/menu/coupes-night.jpg", alt: { sq: "Dy gota kokteji në dritë të ngrohtë", en: "Two coupe glasses in warm light" } },
};

/** French toast belongs to brunch; while brunch is not on the menu it sits with desserts. */
function photoFor(slug: string, shown: { category: MenuCategory }[]) {
  if (slug === "desserts" && !shown.some((x) => x.category.slug === "brunch")) return CATEGORY_PHOTOS.brunch;
  return CATEGORY_PHOTOS[slug];
}

/**
 * Interactive digital menu (QR-friendly): Food/Drinks, sticky
 * categories with shareable URLs (?k=drinks&c=cocktails), search,
 * verified dietary filters and availability indicators.
 */
export function MenuBrowser({ categories, items, isDemo }: { categories: MenuCategory[]; items: MenuItem[]; isDemo: boolean }) {
  const t = useTranslations("menu");
  const tc = useTranslations("common");
  const locale = useLocale() as Locale;
  const params = useSearchParams();

  const initialCat = categories.find((c) => c.slug === params.get("c")) ?? null;
  const [kind, setKind] = useState<MenuKind>(initialCat?.kind ?? (params.get("k") === "drinks" ? "drinks" : "food"));
  const [category, setCategory] = useState<string | null>(initialCat?.slug ?? null);
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [tags, setTags] = useState<DietaryTag[]>([]);
  const topRef = useRef<HTMLDivElement>(null);

  // Keep the URL shareable without adding history entries
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete("c");
    url.searchParams.delete("k");
    url.searchParams.delete("q");
    if (category) url.searchParams.set("c", category);
    else if (kind === "drinks") url.searchParams.set("k", "drinks");
    if (query.trim()) url.searchParams.set("q", query.trim());
    window.history.replaceState(window.history.state, "", url);
  }, [kind, category, query]);

  const kinds = (["food", "drinks"] as const).filter((k) => categories.some((c) => c.kind === k));
  const visibleCats = categories.filter((c) => c.kind === kind);
  const availableTags = useMemo(
    () => Array.from(new Set(items.flatMap((i) => i.dietaryTags))) as DietaryTag[],
    [items],
  );

  const q = normalizeSearch(query);
  const searching = q.length > 0;
  const matches = (i: MenuItem) => {
    if (tags.length && !tags.every((tag) => i.dietaryTags.includes(tag))) return false;
    if (!searching) return true;
    const hay = normalizeSearch(
      [i.name.sq, i.name.en, i.description?.sq, i.description?.en, i.ingredients?.sq, i.ingredients?.en].filter(Boolean).join(" "),
    );
    return q.split(" ").every((w) => hay.includes(w));
  };

  const sections = (searching ? categories : visibleCats)
    .filter((c) => searching || !category || c.slug === category)
    .map((c) => ({ category: c, items: items.filter((i) => i.categoryId === c.id && matches(i)) }))
    .filter((s) => s.items.length > 0);
  const count = sections.reduce((n, s) => n + s.items.length, 0);

  const selectCategory = (slug: string | null) => {
    setCategory(slug);
    topRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };

  if (!items.length) {
    return <p className="t-body-lg py-16 text-center">{t("noMenu")}</p>;
  }

  return (
    <div>
      {/* Controls */}
      <div className="menu-controls no-print relative z-30 md:sticky md:top-[68px] -mx-[clamp(20px,6vw,112px)] bg-bg px-[clamp(20px,6vw,112px)] lg:top-[76px]">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pb-3 pt-4">
          {kinds.length > 1 && (
            <div role="group" aria-label={`${t("food")} / ${t("drinks")}`} className="inline-flex border border-line">
              {kinds.map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={kind === k && !searching}
                  onClick={() => {
                    setKind(k);
                    setCategory(null);
                    setQuery("");
                  }}
                  className={`h-10 px-5 text-[12px] font-bold uppercase tracking-[0.16em] transition-colors ${kind === k && !searching ? "bg-fg text-bg" : ""}`}
                >
                  {k === "food" ? t("food") : t("drinks")}
                </button>
              ))}
            </div>
          )}
          <div className="relative ml-auto w-full min-w-[220px] max-w-[460px] flex-1 max-md:max-w-none">
            <label htmlFor="menu-search" className="sr-only">
              {t("search")}
            </label>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="M15.5 15.5 21 21" />
            </svg>
            <input
              id="menu-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("searchPlaceholder")}
              className="menu-search h-12 w-full rounded-full pl-12 pr-11 text-[16px]"
              autoComplete="off"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label={t("clear")} className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-[20px]">
                ×
              </button>
            )}
          </div>
          {availableTags.length > 0 && (
            <div role="group" aria-label={t("filters")} className="flex flex-wrap gap-2">
              {availableTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={tags.includes(tag)}
                  onClick={() => setTags((prev) => (prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]))}
                  className={`h-9 border border-line px-3 text-[12px] font-semibold ${tags.includes(tag) ? "bg-lola text-ink" : ""}`}
                >
                  {t(`tags.${tag}`)}
                </button>
              ))}
            </div>
          )}
          <button type="button" onClick={() => window.print()} aria-label={t("print")} title={t("print")} className="hidden h-12 w-12 shrink-0 place-items-center rounded-full transition-colors hover:bg-fg/5 md:grid">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
              <path d="M7 8V3.5h10V8" />
              <rect x="3" y="8" width="18" height="9" rx="2.5" />
              <path d="M7 14h10v6.5H7z" />
              <path d="M17.5 11h.01" strokeLinecap="round" strokeWidth="2.2" />
            </svg>
          </button>
        </div>
        {!searching && (
          <nav aria-label={t("categories")} className="-mb-px">
            <ul className="grid grid-cols-2 gap-x-5 pb-3 pt-1 text-[16px] min-[480px]:grid-cols-3 md:flex md:flex-wrap md:gap-x-10 md:gap-y-1 md:text-[18px]">
              <li>
                <button type="button" aria-current={category === null ? "true" : undefined} onClick={() => selectCategory(null)} className={`cat-btn ${category === null ? "is-on" : ""}`}>
                  {t("all")}
                </button>
              </li>
              {visibleCats.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    aria-current={category === c.slug ? "true" : undefined}
                    onClick={() => selectCategory(c.slug)}
                    className={`cat-btn ${category === c.slug ? "is-on" : ""}`}
                  >
                    {l(c.name, locale)}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>

      <div ref={topRef} className="scroll-mt-[180px]" />
      <p className="no-print mt-6 text-[13px] text-fg-2" aria-live="polite">
        {searching || tags.length ? t("results", { count }) : ""}
      </p>

      {!searching && !category && (
        <p className="no-print mt-2 text-[13px] font-semibold uppercase tracking-[0.14em] text-accent-text">
          <span className="only-day">{t("dayHighlight")}</span>
          <span className="only-night">{t("nightHighlight")}</span>
        </p>
      )}

      {sections.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-serif text-[40px] italic">{t("emptyTitle")}</p>
          <p className="mt-3 text-fg-2">{t("emptyBody")}</p>
          <button
            type="button"
            className="btn mt-8"
            onClick={() => {
              setQuery("");
              setTags([]);
              setCategory(null);
            }}
          >
            {t("clear")}
          </button>
        </div>
      ) : (
        sections.map(({ category: c, items: list }) => {
          const Ornament = ORNAMENTS[Math.max(0, categories.indexOf(c)) % ORNAMENTS.length];
          const photo = photoFor(c.slug, sections);
          return (
          <section
            key={c.id}
            id={`cat-${c.slug}`}
            aria-labelledby={`h-${c.slug}`}
            className={`menu-category menu-has-photo mt-24 max-md:mt-16 ${c.highlight === "day" ? "hl-day" : c.highlight === "night" ? "hl-night" : ""}`}
          >
            {photo && (
              <Photo
                src={photo.src}
                alt={photo.alt[locale]}
                sizes="(min-width: 1024px) 440px, 100vw"
                className="menu-photo no-print"
              />
            )}
            <div className="min-w-0">
            <div className="relative pb-5 pl-3">
              {/* Faint ornament behind the title, like a printed menu's initial */}
              <Ornament className="pointer-events-none absolute -left-3 -top-4 h-16 w-16 opacity-25 md:h-20 md:w-20" />
              <h2 id={`h-${c.slug}`} className="relative font-serif text-[clamp(36px,3.6vw,52px)] leading-none max-md:text-[32px]">
                {l(c.name, locale)}
              </h2>
            </div>
            {c.description && <p className="mb-2 text-[17px] text-fg-2">{l(c.description, locale)}</p>}
            <ul className="border-t border-line-soft">
              {list.map((item) => (
                <MenuRow key={item.id} item={item} locale={locale} labels={{ unavailable: t("unavailable"), featured: t("featured"), demo: tc("demoBadge") }} tagLabel={(tag) => t(`tags.${tag}`)} />
              ))}
            </ul>
            </div>
          </section>
          );
        })
      )}
      {isDemo && <p className="mt-14 text-[13px] text-fg-2">{t("demoNote")}</p>}
    </div>
  );
}

function MenuRow({
  item,
  locale,
  labels,
  tagLabel,
}: {
  item: MenuItem;
  locale: Locale;
  labels: { unavailable: string; featured: string; demo: string };
  tagLabel: (tag: DietaryTag) => string;
}) {
  const price = formatPrice(item.priceCents, locale);
  return (
    <li className={`menu-item border-b border-line-soft py-7 max-md:py-6 ${item.available ? "" : "opacity-55"}`}>
      <Link href={`/menu/item/${item.slug}`} className="group block">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-serif text-[28px] leading-tight max-md:text-[25px]">
            <span className="link-u">{l(item.name, locale)}</span>
          </h3>
          <span className="shrink-0 text-[18px] font-semibold tabular-nums">{price ?? ""}</span>
        </div>
        {item.description && <p className="mt-2 max-w-[50ch] text-[17px] leading-relaxed text-fg-2 max-md:text-[16px]">{l(item.description, locale)}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em]">
          {item.featured && <span className="bg-lola px-1.5 py-0.5 text-ink">{labels.featured}</span>}
          {!item.available && <span className="border border-current px-1.5 py-0.5">{labels.unavailable}</span>}
          {item.dietaryTags.map((tag) => (
            <span key={tag} className="border border-line-soft px-1.5 py-0.5 text-fg-2">
              {tagLabel(tag)}
            </span>
          ))}
        </div>
      </Link>
    </li>
  );
}
