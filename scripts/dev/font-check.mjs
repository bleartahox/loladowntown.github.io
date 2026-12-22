import { chromium } from "@playwright/test";
const b = await chromium.launch(); const p = await b.newPage();
await p.goto((process.argv[2] ?? "http://localhost:3000") + "/sq/about");
await p.waitForTimeout(1500);
console.log(await p.evaluate(() => { const h = document.querySelector("h1"); const cs = getComputedStyle(h); return { cls: h.className, ff: cs.fontFamily, fs: cs.fontSize, ready: [...document.fonts].filter(f=>f.status==="loaded").map(f=>f.family+" "+f.style+" "+f.weight) }; }));
await b.close();
