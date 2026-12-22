import { chromium, devices } from "@playwright/test";
const base = process.argv[2] ?? "http://localhost:3100";
const b = await chromium.launch();
for (const intro of ["play", "lite", false]) {
  const ctx = await b.newContext({ ...devices["Pixel 7"] });
  const page = await ctx.newPage();
  await page.addInitScript((intro) => {
    if (!intro) sessionStorage.setItem("lola-intro", "1");
    if (intro === "lite") Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 2 });
    window.__l = [];
    new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__l.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ type: "longtask", buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__l.push(["LoAF", Math.round(e.startTime), Math.round(e.duration), Math.round(e.styleAndLayoutStart ? e.startTime + e.duration - e.styleAndLayoutStart : 0), e.scripts.map(s=>s.invoker+":"+Math.round(s.duration)).join(",").slice(0,120)]))).observe({ type: "long-animation-frame", buffered: true });
  }, intro);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.goto(base + "/sq", { waitUntil: "load" });
  await page.waitForTimeout(4000);
  console.log(String(intro || "none"), "html class:", await page.evaluate(() => document.documentElement.className));
  for (const e of await page.evaluate(() => window.__l)) if (e[0] === "LoAF" && e[2] > 120 && e[1] < 3000) console.log("  ", JSON.stringify(e.slice(0, 4)));
  await ctx.close();
}
await b.close();
