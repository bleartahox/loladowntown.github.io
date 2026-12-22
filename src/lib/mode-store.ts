"use client";

import type { Mode } from "@/types/content";

/**
 * Client-side store for the Lola / Lolita presentation mode.
 * Source of truth is <html data-mode>, set before paint by the head
 * script. Components subscribe with useSyncExternalStore.
 */
const KEY = "lola-mode";

export function getMode(): Mode {
  return document.documentElement.dataset.mode === "night" ? "night" : "day";
}

export function getServerMode(): Mode {
  return "day";
}

export function subscribeMode(callback: () => void): () => void {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
  return () => observer.disconnect();
}

type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => void) => { finished: Promise<void> };
};

export function setMode(next: Mode, { persist = true }: { persist?: boolean } = {}) {
  const root = document.documentElement;
  if (persist) {
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* storage unavailable: preference lasts for this page only */
    }
    root.removeAttribute("data-mode-auto");
  }
  if (getMode() === next) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const apply = () => {
    root.dataset.mode = next;
  };
  if (reduce) {
    apply();
    return;
  }

  root.dataset.switchDir = next === "night" ? "to-night" : "to-day";
  const doc = document as ViewTransitionDoc;
  if (typeof doc.startViewTransition === "function") {
    const transition = doc.startViewTransition(() => {
      root.classList.add("mode-sweeping");
      apply();
    });
    transition.finished.finally(() => {
      root.classList.remove("mode-sweeping");
      delete root.dataset.switchDir;
    });
  } else {
    root.classList.add("mode-switching");
    requestAnimationFrame(() => {
      apply();
      window.setTimeout(() => {
        root.classList.remove("mode-switching");
        delete root.dataset.switchDir;
      }, 950);
    });
  }
}

/** True when the visitor is in the middle of filling out a form. */
export function isEditingForm(): boolean {
  const active = document.activeElement;
  if (active && active.closest("form")) return true;
  return Boolean(document.querySelector('form[data-dirty="true"]'));
}
