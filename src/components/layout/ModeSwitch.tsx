"use client";

import { useEffect, useRef, useSyncExternalStore, type KeyboardEvent } from "react";
import { useTranslations } from "next-intl";
import { Moon, Sun } from "@/components/brand/Illustrations";
import { getMode, getServerMode, isEditingForm, setMode, subscribeMode } from "@/lib/mode-store";
import { siteConfig } from "@/config/site";
import { suggestedMode } from "@/lib/time";
import type { Mode } from "@/types/content";

export function useMode(): Mode {
  return useSyncExternalStore(subscribeMode, getMode, getServerMode);
}

/**
 * LOLA / LOLITA selector: an accessible two-option radio group.
 * The visual selected state is driven by CSS ([data-mode]) so it is
 * correct before hydration; ARIA state syncs after hydration.
 */
export function ModeSwitch({ compact = false, className = "" }: { compact?: boolean; className?: string }) {
  const t = useTranslations("mode");
  const mode = useMode();
  const dayRef = useRef<HTMLButtonElement>(null);
  const nightRef = useRef<HTMLButtonElement>(null);

  // Gentle auto-follow of the Prishtina clock, only while the visitor has
  // not chosen manually, and never while they are filling out a form.
  useEffect(() => {
    const id = window.setInterval(() => {
      if (!document.documentElement.hasAttribute("data-mode-auto") || isEditingForm()) return;
      const suggested = suggestedMode(new Date(), siteConfig.theme.dayStartsAtHour, siteConfig.theme.nightStartsAtHour);
      if (suggested !== getMode()) setMode(suggested, { persist: false });
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      const next: Mode = mode === "day" ? "night" : "day";
      setMode(next);
      (next === "day" ? dayRef : nightRef).current?.focus();
    }
  };

  const option = (value: Mode) => {
    const selected = mode === value;
    return (
      <button
        ref={value === "day" ? dayRef : nightRef}
        type="button"
        role="radio"
        aria-checked={selected}
        tabIndex={selected ? 0 : -1}
        onClick={() => setMode(value)}
        data-option={value}
        aria-label={value === "day" ? t("dayLong") : t("nightLong")}
        className="mode-option relative z-[1] inline-flex h-9 max-md:h-11 max-md:min-w-11 max-md:justify-center items-center gap-1.5 px-2.5 transition-opacity duration-200"
      >
        {value === "day" ? <Sun className="h-[17px] w-[17px]" /> : <Moon className="h-[16px] w-[16px]" />}
        {!compact && (
          <span className={value === "night" ? "italic-display text-[15px] tracking-[0.01em]" : "font-serif text-[16px]"}>
            {value === "day" ? t("day") : t("night")}
          </span>
        )}
      </button>
    );
  };

  return (
    <div
      role="radiogroup"
      aria-label={t("label")}
      onKeyDown={onKeyDown}
      data-mode-switch
      className={`mode-switch relative inline-grid grid-cols-2 items-center ${className}`}
    >
      {option("day")}
      {option("night")}
      <span className="sr-only" aria-live="polite">
        {t("switched", { mode: mode === "day" ? t("dayLong") : t("nightLong") })}
      </span>
      <style>{`
        [data-mode="day"] .mode-option[data-option="night"],
        :root:not([data-mode]) .mode-option[data-option="night"],
        [data-mode="night"] .mode-option[data-option="day"]{opacity:.5}
        .mode-option:hover{opacity:1!important}
      `}</style>
    </div>
  );
}

/** Text link/button that switches the experience (hero, night section). */
export function ModeLink({ to, children, className = "" }: { to: Mode; children: React.ReactNode; className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        setMode(to);
        window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      }}
    >
      {children}
    </button>
  );
}

export function ModeLinkInline({ to, children, className = "" }: { to: Mode; children: React.ReactNode; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => setMode(to)}>
      {children}
    </button>
  );
}
