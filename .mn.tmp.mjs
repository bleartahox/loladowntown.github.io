import { chromium } from "playwright";
const b = await chromium.launch();
const out = "C:/Users/blrtd/AppData/Local/Temp/claude/s/897181229283/scratchpad";
const shots = [["n-tapas",1440,900,"night","/en/menu?c=tapas",0],["n-cock",1440,900,"night","/en/menu?c=cocktails",0],["d-dess",1440,900,"day","/en/menu?c=desserts",0],["p-top",390,844,"day","/sq/menu",430],["p-night",390,844,"night","/sq/menu?c=cocktails",0],["t-top",820,1180,"day","/en/menu",0]];
for (const [name, w, h, mode, path, y] of shots) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.addInitScript((m) => localStorage.setItem("lola-mode", m), mode);
  await p.goto("http://localhost:3000"+path, { waitUntil: "networkidle" });
  await p.waitForTimeout(2300);
  if (y) { await p.evaluate((y) => window.scrollTo(0, y), y); await p.waitForTimeout(1200); }
  await p.screenshot({ path: `${out}/mn-${name}.png` });
  console.log(name, "sw", await p.evaluate(() => document.documentElement.scrollWidth));
  await p.close();
}
await b.close();
