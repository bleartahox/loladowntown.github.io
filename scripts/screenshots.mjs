// Captures day/night screenshots of key pages at desktop and mobile widths.
// Usage: node scripts/screenshots.mjs [baseUrl] [outDir] [paths...]
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";

const base = process.argv[2] ?? "http://localhost:3000";
const out = process.argv[3] ?? path.resolve(import.meta.dirname, "..", "screenshots");
const paths = process.argv.slice(4).length ? process.argv.slice(4) : ["/sq"];
mkdirSync(out, { recursive: true });

const viewports = [
  { name: "desktop", width: 1440, height: 900, isMobile: false },
  { name: "mobile", width: 390, height: 844, isMobile: true },
];

const browser = await chromium.launch();
for (const vp of viewports) {
  for (const mode of ["day", "night"]) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      isMobile: vp.isMobile,
      deviceScaleFactor: 1,
      reducedMotion: "reduce",
      timezoneId: "Europe/Belgrade",
    });
    await context.addInitScript((m) => {
      localStorage.setItem("lola-mode", m);
      sessionStorage.setItem("lola-intro", "1");
    }, mode);
    const page = await context.newPage();
    for (const p of paths) {
      await page.goto(base + p, { waitUntil: "networkidle", timeout: 180000 });
      await page.evaluate(() => document.querySelectorAll("[data-reveal],[data-draw]").forEach((el) => el.setAttribute("data-in", "")));
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(900); // page-enter transition + Suspense swap
      const slug = p.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "root";
      await page.screenshot({ path: path.join(out, `${slug}-${vp.name}-${mode}-fold.png`) });
      await page.screenshot({ path: path.join(out, `${slug}-${vp.name}-${mode}-full.png`), fullPage: true });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      console.log(`${slug} ${vp.name} ${mode}: horizontal overflow ${overflow}px`);
    }
    await context.close();
  }
}
await browser.close();
