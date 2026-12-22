import { siteConfig } from "@/config/site";

/**
 * Inline <head> script, runs before first paint:
 *  1. Applies the saved Lola/Lolita preference (localStorage "lola-mode"),
 *     or suggests one from Prishtina local time (visual theme only).
 *  2. Plays the yellow-door entrance on EVERY full document load: first
 *     visit, new tab, refresh and hard refresh, on any page. Nothing is
 *     stored for it. This script runs once per document, so client-side
 *     navigation and the Lola/Lolita switch never replay it, and React
 *     (Strict Mode or re-renders) never touches it. Skipped for
 *     prefers-reduced-motion.
 *     The overlay is pointer-events:none throughout and is hidden by CSS
 *     at the end, then this script removes the classes as a second guard.
 */
export const INTRO_MS = 1500;

export function themeScript(): string {
  const { dayStartsAtHour: a, nightStartsAtHour: b } = siteConfig.theme;
  return `(function(){var d=document.documentElement;d.classList.add('js');try{var m=localStorage.getItem('lola-mode');if(m!=='day'&&m!=='night'){var h=+new Intl.DateTimeFormat('en-GB',{timeZone:'${siteConfig.timezone}',hour:'numeric',hourCycle:'h23'}).format(new Date());m=(h>=${a}&&h<${b})?'day':'night';d.setAttribute('data-mode-auto','1')}d.setAttribute('data-mode',m)}catch(e){if(!d.getAttribute('data-mode'))d.setAttribute('data-mode','day')}try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!/^\\/admin/.test(location.pathname)){d.classList.add('intro-play');setTimeout(function(){d.classList.remove('intro-play');d.classList.add('intro-done')},${INTRO_MS + 80})}}catch(e){}})();`;
}
