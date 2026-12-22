import { chromium, devices } from "@playwright/test";
const base = process.argv[2] ?? "http://localhost:3100";
const variants = [["intro", null], ["no-intro", "intro"], ["intro (2)", null], ["no-intro (2)", "intro"]];
const b = await chromium.launch();
for (const [name, mode] of variants) {
  const ctx = await b.newContext({ ...devices["Pixel 7"] });
  const page = await ctx.newPage();
  await page.addInitScript((m) => {
    if (m) sessionStorage.setItem("lola-intro", "1");
    window.__lt = 0;
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__lt += Math.max(0, e.duration - 50)))).observe({ type: "longtask", buffered: true });
    if (m && m !== "intro") {
      const css = { stamp: ".stamp{animation:none!important}", parallax: ".parallax{animation:none!important}", anim: "*,*::before,*::after{animation:none!important;transition:none!important}" }[m];
      document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = css; document.head.append(s); });
    }
  }, mode);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.goto(base + "/sq", { waitUntil: "load" });
  await page.waitForTimeout(5000);
  console.log(name.padEnd(24), "blocking ms:", Math.round(await page.evaluate(() => window.__lt)));
  await ctx.close();
}
await b.close();
