import { chromium } from "@playwright/test";
const base = process.argv[2] ?? "http://localhost:3000";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(base + "/en/reservations");
await page.getByRole("button", { name: /Continue/ }).click();
await page.getByRole("button", { name: /Continue/ }).click(); // errors
const cb = page.getByRole("checkbox");
await cb.click();
console.log("checked after click (after errors):", await cb.isChecked());
await page.waitForTimeout(300);
console.log("checked 300ms later:", await cb.isChecked());
// menu: scroll + stability
await page.goto(base + "/en/menu");
await page.getByLabel("Search the menu").fill("omelette");
const btn = page.getByRole("button", { name: "Clear search" });
await btn.scrollIntoViewIfNeeded().catch(() => {});
const ys = [];
for (let i = 0; i < 8; i++) { ys.push(Math.round((await btn.boundingBox())?.y ?? -1) + "@" + (await page.evaluate(() => Math.round(scrollY)))); await page.waitForTimeout(120); }
console.log("clear btn y@scroll over time:", ys.join(" "));
// real overflow culprits (not clipped by an ancestor)
await page.goto(base + "/sq");
const wide = await page.evaluate(() => {
  const W = document.documentElement.clientWidth;
  const clipped = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/(hidden|clip)/.test(s.overflowX)) return true; } return false; };
  return [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > W + 0.5 && !clipped(e)).slice(0, 10).map((e) => `${e.tagName}.${(e.getAttribute("class") || "").slice(0, 90)} right=${Math.round(e.getBoundingClientRect().right)} W=${W}`);
});
console.log("unclipped overflow:", wide);
await browser.close();
