"use client";

import { useEffect, useRef } from "react";
import { LolaWoman, LolitaWoman } from "./Artwork";

/**
 * Lola turns into Lolita as the visitor scrolls through the day-to-night
 * band on The Place page. Independent of the manual Lola/Lolita switch.
 *
 * One IntersectionObserver flips data-night when the muse crosses the middle
 * of the viewport and CSS transitions the swap (globals.css, "DUSK"); no
 * JavaScript runs per scroll frame. CSS scroll-driven animations are avoided
 * on purpose: in Chromium they stopped the page reveal observer from firing.
 */
export function DuskMuse({ dayTitle, nightTitle, className = "" }: { dayTitle: string; nightTitle: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        // Above the middle line (or already scrolled past it) → night
        const passed = entry.isIntersecting || entry.boundingClientRect.top < 0;
        el.toggleAttribute("data-night", passed);
      },
      { rootMargin: "0px 0px -50% 0px", threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`dusk-muse relative ${className}`} style={{ aspectRatio: "400 / 520" }}>
      <LolaWoman className="dusk-muse-day absolute inset-0 h-full w-full" title={dayTitle} />
      <LolitaWoman className="dusk-muse-night absolute inset-0 h-full w-full" title={nightTitle} />
    </div>
  );
}
