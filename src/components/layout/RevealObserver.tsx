"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * One shared IntersectionObserver for [data-reveal] and [data-draw].
 * Content is visible without JavaScript; reveal styles only apply after
 * this component marks the document "reveal-ready", and anything
 * (Uses a data attribute React does not own, so no hydration mismatch.)
 * already on screen is revealed in the same frame (no flash).
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-in]), [data-draw]:not([data-in])"));
    const vh = window.innerHeight;
    // Mask and arch reveals start fully clipped (clip-path), and Chromium
    // counts a clipped element as having no visible area, so it would never
    // intersect. For those we watch the unclipped parent instead.
    const watched = new Map<Element, HTMLElement[]>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // Also reveal anything the visitor already scrolled past (a fast
          // scroll or a jump can skip it between frames), so nothing stays hidden.
          if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
            for (const el of watched.get(entry.target) ?? []) el.setAttribute("data-in", "");
            watched.delete(entry.target);
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -5% 0px", threshold: 0.01 },
    );
    for (const el of els) {
      const rect = el.getBoundingClientRect();
      if (!root.classList.contains("reveal-ready") && rect.top < vh && rect.bottom > 0) {
        el.setAttribute("data-in", "");
      } else {
        const clipped = el.matches("[data-reveal=\"mask\"], [data-reveal=\"arch\"]");
        const target = (clipped && el.parentElement) || el;
        const list = watched.get(target);
        if (list) list.push(el);
        else {
          watched.set(target, [el]);
          observer.observe(target);
        }
      }
    }
    root.classList.add("reveal-ready");
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
