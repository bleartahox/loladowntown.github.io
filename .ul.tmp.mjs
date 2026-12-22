import { chromium } from "playwright";
const out = process.argv[2];
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
const pg = await ctx.newPage();
const errs = [];
pg.on("pageerror", (e) => errs.push(e.message));
pg.on("console", (m) => m.type() === "error" && errs.push(m.text()));

async function check(path) {
  await pg.goto("http://localhost:3000" + path, { waitUntil: "networkidle" });
  await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => {
    const bad = [];
    for (const el of document.querySelectorAll("a, button")) {
      const cs = getComputedStyle(el);
      const t = el.textContent || "";
      if (/[↗→←]/.test(t) && !el.closest(".lightbox")) bad.push("arrow: " + t.trim().slice(0, 40));
      if (cs.textDecorationLine.includes("underline")) bad.push("text-underline: " + t.trim().slice(0, 40));
      if (cs.backgroundImage.includes("linear-gradient") && /px/.test(cs.backgroundSize) === false && cs.backgroundSize !== "auto" && !el.classList.contains("btn"))
        bad.push("bg-underline: " + t.trim().slice(0, 40) + " " + cs.backgroundSize);
    }
    return bad;
  });
  console.log(path, r.length ? r : "clean");
}
for (const p of ["/sq", "/sq/menu", "/sq/about", "/sq/events", "/sq/gallery", "/sq/reservations", "/sq/contact", "/en/menu"]) await check(p);

// active page in header, hover state
await pg.goto("http://localhost:3000/sq/menu", { waitUntil: "networkidle" });
await pg.waitForTimeout(400);
const active = pg.locator('header a[aria-current="page"]');
await active.hover();
await pg.screenshot({ path: out + "-header.png", clip: { x: 0, y: 0, width: 1440, height: 110 } });
await pg.locator(".cat-btn").first().scrollIntoViewIfNeeded();
await pg.screenshot({ path: out + "-cats.png" });
await pg.goto("http://localhost:3000/sq", { waitUntil: "networkidle" });
await pg.waitForTimeout(400);
await pg.screenshot({ path: out + "-home.png" });
console.log("errors:", errs.length ? errs : "none");
await b.close();
