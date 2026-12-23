"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export interface DrinkOption {
  id: string;
  name: string;
  description: string | null;
  ingredients: string | null;
  price: string | null;
  isDemo: boolean;
  media: ReactNode;
}

/**
 * Featured drinks selector: hover/focus/click a drink to update the
 * photograph, name, ingredients and verified price. Buttons work with
 * keyboard and touch.
 */
export function DrinksSelector({
  drinks,
  label,
  ingredientsLabel,
  demoLabel,
  note,
}: {
  drinks: DrinkOption[];
  label: string;
  ingredientsLabel: string;
  demoLabel: string;
  note: string;
}) {
  const [active, setActive] = useState(0);
  // Auto-play: the photos shuffle through the drinks on repeat. It pauses
  // while the visitor hovers or focuses the selector, when it is off screen
  // or the tab is hidden, and never runs with "reduce motion" turned on.
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = drinks[active];
  const auto = !paused && visible && !reduced && drinks.length > 1;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    const el = rootRef.current;
    const io = el ? new IntersectionObserver(([e]) => setVisible(e.isIntersecting && !document.hidden), { threshold: 0.25 }) : null;
    if (el && io) io.observe(el);
    const onVis = () => { if (document.hidden) setVisible(false); else if (el && io) { io.unobserve(el); io.observe(el); } };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      mq.removeEventListener("change", sync);
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  useEffect(() => {
    if (!auto) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % drinks.length), 3200);
    return () => window.clearInterval(id);
  }, [auto, drinks.length]);

  return (
    <div
      ref={rootRef}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setPaused(true); }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") setPaused(false); }}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false); }}
      className="grid-12 gap-y-10 max-md:gap-y-4"
    >
      <div className="relative col-span-5 md:col-span-6 lg:col-span-5">
        <div className="relative aspect-[3/4]">
          {drinks.map((d, i) => (
            <div
              key={d.id}
              aria-hidden={i !== active}
              className="absolute inset-0 transition-[opacity,transform] duration-700"
              style={{ opacity: i === active ? 1 : 0, transform: i === active ? "none" : "scale(1.03)" }}
            >
              {d.media}
            </div>
          ))}
          {/* handwritten circle annotation: only for the pink cocktail it was drawn for */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[18%] top-[10%] w-[64%] transition-opacity duration-500 max-md:hidden"
            style={{ opacity: current?.id === "pink-highball" ? 1 : 0 }}
          >
            <svg viewBox="0 0 200 120" className="h-auto w-full text-ink" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M150 14 C 90 2, 14 20, 10 62 C 6 104, 120 120, 176 92 C 206 76, 196 26, 128 16" />
            </svg>
            <span className="t-hand absolute -right-6 -top-8 rotate-[8deg] text-[28px] text-ink">{note}</span>
          </div>
        </div>
      </div>

      <div className="col-span-7 min-w-0 md:col-span-6 lg:col-span-6 lg:col-start-7">
        <p className="t-label mb-4 text-fg-2 max-md:mb-2" id="drinks-selector-label">
          {label}
        </p>
        <ul aria-labelledby="drinks-selector-label">
          {drinks.map((d, i) => (
            <li key={d.id} className="border-b border-line-soft">
              <button
                type="button"
                aria-pressed={i === active}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                className="group flex w-full items-baseline justify-between gap-4 py-4 text-left max-md:gap-2 max-md:py-2.5"
              >
                <span className={`font-serif text-[clamp(26px,2.6vw,40px)] leading-none max-md:text-[19px] transition-[padding] duration-300 ${i === active ? "pl-4 italic max-md:pl-0" : "group-hover:pl-2 max-md:group-hover:pl-0"}`}>
                  {d.name}
                </span>
                <span className="text-[15px] font-semibold max-md:text-[13px]">{d.price ?? ""}</span>
              </button>
            </li>
          ))}
        </ul>
        {current && (
          <div aria-live={auto ? "off" : "polite"} className="mt-6 min-h-[96px] max-md:mt-3 max-md:min-h-0">
            {current.description && <p className="t-body-lg max-md:text-[14px]">{current.description}</p>}
            {current.ingredients && (
              <p className="mt-2 text-[15px] text-fg-2 max-md:hidden">
                <span className="t-label mr-2">{ingredientsLabel}</span>
                {current.ingredients}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
