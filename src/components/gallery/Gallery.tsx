"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export interface GalleryEntry {
  id: string;
  alt: string;
  mode: "day" | "night" | "both";
  node: ReactNode;
  /** grid placement classes for the editorial layout */
  layout: string;
  aspect: string;
}

interface Labels {
  open: string; // contains {alt}
  dialog: string;
  close: string;
  prev: string;
  next: string;
  counter: string; // contains {current} {total}
}

/**
 * Irregular editorial gallery + accessible lightbox:
 * previous/next, swipe, arrow keys, Escape, close button, focus trap,
 * focus returned to the opening thumbnail.
 */
export function Gallery({ items, labels, className = "" }: { items: GalleryEntry[]; labels: Labels; className?: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const touchX = useRef<number | null>(null);

  const close = useCallback(() => setIndex(null), []);
  const go = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + items.length) % items.length)), [items.length]);

  useEffect(() => {
    if (index === null) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab") {
        const f = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>("button") ?? []);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, close, go]);

  const isOpen = index !== null;
  useEffect(() => {
    if (isOpen) {
      closeRef.current?.focus();
    } else if (openerRef.current) {
      openerRef.current.focus();
      openerRef.current = null;
    }
  }, [isOpen]);

  const current = index === null ? null : items[index];

  return (
    <>
      <ul className={`grid-12 gap-y-[clamp(14px,2vw,32px)] ${className}`}>
        {items.map((item, i) => (
          <li key={item.id} className={item.layout} data-reveal style={{ ["--delay" as string]: `${(i % 4) * 80}ms` }}>
            <button
              type="button"
              className={`frame frame-zoom group block w-full ${item.aspect}`}
              aria-label={labels.open.replace("{alt}", item.alt)}
              onClick={(e) => {
                openerRef.current = e.currentTarget;
                setIndex(i);
              }}
            >
              <span className="absolute inset-0 transition-[filter] duration-500 group-hover:brightness-[1.04] group-hover:saturate-[1.1]">{item.node}</span>
            </button>
          </li>
        ))}
      </ul>

      {current && index !== null && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={labels.dialog}
          data-mode="night"
          className="lightbox fixed inset-0 z-[80] flex flex-col bg-[#0b0a09] text-cream"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          <div className="flex items-center justify-between px-5 py-4 text-[13px] font-semibold tracking-[0.12em]">
            <span aria-live="polite">
              {labels.counter.replace("{current}", String(index + 1)).replace("{total}", String(items.length))}
            </span>
            <button ref={closeRef} type="button" onClick={close} className="inline-flex h-11 items-center gap-2 px-2 uppercase">
              {labels.close} <span aria-hidden="true" className="text-[22px] leading-none">×</span>
            </button>
          </div>
          <figure className="relative mx-auto flex min-h-0 w-full flex-1 flex-col items-center justify-center px-14 pb-4 md:px-24">
            <div key={current.id} className="lightbox-img relative h-full max-h-[78vh] w-full max-w-[1100px]">
              <div className="absolute inset-0">{current.node}</div>
            </div>
            <figcaption className="mt-4 max-w-[60ch] text-center font-serif text-[19px] italic">{current.alt}</figcaption>
          </figure>
          <button type="button" onClick={() => go(-1)} aria-label={labels.prev} className="absolute left-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center text-[28px] hover:text-lola md:left-6">
            ←
          </button>
          <button type="button" onClick={() => go(1)} aria-label={labels.next} className="absolute right-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center text-[28px] hover:text-lola md:right-6">
            →
          </button>
          <style>{`.lightbox{animation:lb-in 260ms ease-out both}.lightbox-img{animation:lb-img 420ms var(--ease-out-lola) both}@keyframes lb-in{from{opacity:0}}@keyframes lb-img{from{opacity:0;transform:scale(.98)}}`}</style>
        </div>
      )}
    </>
  );
}
