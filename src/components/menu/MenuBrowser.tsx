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

/** Mood photographs for a few categories only: day ones in the arch, night ones squared. */
const CATEGORY_PHOTOS: Record<string, { src: string; alt: Record<Locale, string>; night?: boolean }> = {
  breakfast: { src: "/images/menu/avocado-toast.jpg", alt: { sq: "Bukë e thekur me avokado dhe vezë të ziera", en: "Toast with avocado and poached eggs" } },
  brunch: { src: "/images/menu/french-toast.jpg", alt: { sq: "Bukë franceze me luleshtrydhe dhe boronica", en: "French toast with strawberries and blueberries" } },
  tapas: { src: "/images/menu/night-table.jpg", alt: { sq: "Tavolinë me kafshata të vogla dhe kokteje", en: "A table of small bites and cocktails" }, night: true },
  coffee: { src: "/images/menu/coffee-latte.jpg", alt: { sq: "Kafe me qumësht në diell", en: "A latte in the sun" } },
  cocktails: { src: "/images/menu/coupes-night.jpg", alt: { sq: "Dy gota kokteji në dritë të ngrohtë", en: "Two coupe glasses in warm light" }, night: true },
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
          <div className="relative min-w-[220px] flex-1">
            <label htmlFor="menu-search" className="sr-only">
              {t("search")}
            </label>
            <input
              id="menu-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("searchPlaceholder")}
              className="input !min-h-10 !py-2 pr-10 !text-[16px]"
              autoComplete="off"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label={t("clear")} className="absolute right-0 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center text-[20px]">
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
          <button type="button" onClick={() => window.print()} className="link-u hidden text-[12px] font-bold uppercase tracking-[0.14em] md:inline">
            {t("print")}
          </button>
        </div>
        {!searching && (
          <nav aria-label={t("categories")} className="-mb-px">
            <ul className="grid grid-cols-2 gap-x-5 pb-3 text-[13px] font-semibold uppercase tracking-[0.1em] min-[480px]:grid-cols-3 md:flex md:flex-wrap md:gap-x-6 md:gap-y-1">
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
          // Alternate the photo's side from one illustrated category to the next
          const left = photo ? sections.filter((x) => photoFor(x.category.slug, sections)).findIndex((x) => x.category.id === c.id) % 2 === 1 : false;
          return (
          <section
            key={c.id}
            id={`cat-${c.slug}`}
            aria-labelledby={`h-${c.slug}`}
            className={`menu-category mt-14 ${c.highlight === "day" ? "hl-day" : c.highlight === "night" ? "hl-night" : ""} ${photo ? `menu-has-photo ${left ? "photo-left" : ""}` : ""}`}
          >
            {photo && (
              <Photo
                src={photo.src}
                alt={photo.alt[locale]}
                sizes="(min-width: 1024px) 320px, 100vw"
                className={`menu-photo no-print ${photo.night ? "" : "arch"}`}
              />
            )}
            <div className="min-w-0">
            <div className="flex items-end justify-between gap-6 pb-1">
              <h2 id={`h-${c.slug}`} className="font-serif text-[clamp(34px,4vw,56px)] leading-none max-md:text-[30px]">
                {l(c.name, locale)}
              </h2>
              <Ornament className="mb-1 h-9 w-9 shrink-0 opacity-80 md:h-11 md:w-11" />
            </div>
            {c.description && <p className="mt-3 text-fg-2">{l(c.description, locale)}</p>}
            <ul className="mt-2 grid gap-x-16 md:grid-cols-2">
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
    <li className={`menu-item py-5 ${item.available ? "" : "opacity-55"}`}>
      <Link href={`/menu/item/${item.slug}`} className="group block">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-serif text-[24px] leading-tight">
            <span className="link-u">{l(item.name, locale)}</span>
          </h3>
          <span className="shrink-0 text-[16px] font-semibold tabular-nums">{price ?? ""}</span>
        </div>
        {item.description && <p className="mt-1 max-w-[48ch] text-[15px] text-fg-2">{l(item.description, locale)}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em]">
          {item.featured && <span className="bg-lola px-1.5 py-0.5 text-ink">{labels.featured}</span>}
          {!item.available && <span className="border border-current px-1.5 py-0.5">{labels.unavailable}</span>}
          {item.dietaryTags.map((tag) => (
            <span key={tag} className="border border-line-soft px-1.5 py-0.5 text-fg-2">
              {tagLabel(tag)}
            </span>
          ))}
          {item.isDemo && <span className="text-fg-2">{labels.demo}</span>}
        </div>
      </Link>
    </li>
  );
}
