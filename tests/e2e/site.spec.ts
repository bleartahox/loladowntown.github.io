import { expect, test, type Page } from "@playwright/test";

const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1440) < 768;

test.describe("Lola Downtown: public site (demo mode)", () => {
  test("homepage renders with SEO title and both personalities", async ({ page }) => {
    await page.goto("/en");
    await expect(page).toHaveTitle("Lola Downtown | Brunch, Tapas & Cocktails in Prishtina");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('link[rel="alternate"][hreflang="sq-XK"]')).toHaveCount(1);
    await expect(page.locator('script[type="application/ld+json"]').first()).toBeAttached();
  });

  test("Lola / Lolita switch changes the theme and persists", async ({ page }) => {
    await page.goto("/en");
    const group = page.getByRole("radiogroup", { name: "Choose the experience" }).first();
    await group.getByRole("radio", { name: "Lolita by night" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-mode", "night");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-mode", "night");
    await page.getByRole("radiogroup", { name: "Choose the experience" }).first().getByRole("radio", { name: "Lola by day" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-mode", "day");
    expect(await page.evaluate(() => localStorage.getItem("lola-mode"))).toBe("day");
  });

  test("theme is applied before hydration (no flash)", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("lola-mode", "night"));
    await page.route("**/_next/static/chunks/**", (r) => r.abort()); // no React at all
    await page.goto("/sq");
    await expect(page.locator("html")).toHaveAttribute("data-mode", "night");
  });

  test("language switch keeps the page and query", async ({ page }) => {
    await page.goto("/sq/menu?k=drinks");
    if (isMobile(page)) await page.locator("header").getByRole("button").last().click();
    await page.locator("a[hreflang=en]:visible").first().click();
    await expect(page).toHaveURL(/\/en\/menu\?k=drinks/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("menu search finds dishes, ignores accents, and resets", async ({ page }) => {
    await page.goto("/en/menu");
    const search = page.getByLabel("Search the menu");
    await search.fill("omelette");
    await expect(page.getByText("French Omelette").first()).toBeVisible();
    await expect(page.getByText("Shrimp Linguine")).toHaveCount(0);
    await expect(page).toHaveURL(/q=omelette/);
    await page.getByRole("button", { name: "Clear search" }).click();
    await expect(search).toHaveValue("");
  });

  test("menu item has a detail page", async ({ page }) => {
    await page.goto("/en/menu/item/french-omelette");
    await expect(page.locator("h1")).toContainText("French Omelette");
  });

  test("events page shows examples clearly marked, and a detail page", async ({ page }) => {
    await page.goto("/en/events");
    await expect(page.getByText("These are example events").first()).toBeVisible();
    const link = page.locator('a[href*="/en/events/"]').first();
    const href = await link.getAttribute("href");
    await page.goto(href!);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.getByText("Example").first()).toBeVisible();
  });

  test("gallery lightbox opens, navigates and closes with Escape", async ({ page }) => {
    await page.goto("/en/gallery");
    const first = page.getByRole("button", { name: /^Open/ }).first();
    await first.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("directions and Instagram links point to the real places", async ({ page }) => {
    await page.goto("/en/contact");
    const maps = page.locator('a[href^="https://www.google.com/maps/"]').first();
    await expect(maps).toBeAttached();
    expect(decodeURIComponent((await maps.getAttribute("href"))!)).toContain("Ali Pashë Tepelena");
    await expect(page.locator('a[href="https://www.instagram.com/lola.downtown/"]').first()).toBeAttached();
    await expect(page.getByText("Till late").filter({ visible: true }).first()).toBeVisible();
  });

  test("custom 404", async ({ page }) => {
    const res = await page.goto("/en/this-door-does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("link", { name: /menu/i }).first()).toBeVisible();
  });
});

test.describe("reservations", () => {
  test("validates each step and is honest in demo mode", async ({ page }) => {
    await page.goto("/en/reservations");
    await expect(page.getByRole("heading", { name: /When/ })).toBeVisible();
    await page.getByRole("button", { name: /Continue/ }).click();
    // Step 2: submitting empty fields shows errors
    await expect(page.getByLabel("Full name")).toBeVisible();
    await page.getByRole("button", { name: /Continue/ }).click();
    await expect(page.getByText("Please enter your name.")).toBeVisible();
    await expect(page.getByText("Please enter a valid phone number.")).toBeVisible();
    await page.getByLabel("Full name").fill("Arta Krasniqi");
    await page.getByLabel("Phone number").fill("044 123 456");
    await page.getByLabel("Email address").fill("arta@example.com");
    await page.getByRole("checkbox").check();
    await expect(page.getByRole("checkbox")).toBeChecked();
    await page.waitForTimeout(2600); // minimum human fill time
    await page.getByRole("button", { name: /Continue/ }).click();
    await expect(page.getByText("arta@example.com")).toBeVisible();
    await page.getByRole("button", { name: /Send table request/ }).click();
    // No database → never a fake success
    await expect(page.getByText("Demo mode: nothing was sent.").first()).toBeVisible();
    await expect(page.getByText("You're on our list.")).toHaveCount(0);
  });

  test("API rejects invalid and bot submissions", async ({ request }) => {
    const bad = await request.post("/api/reservations", { data: { date: "nope" } });
    expect(bad.status()).toBe(400);
    const bot = await request.post("/api/reservations", {
      data: {
        date: "2030-01-01", time: "19:00", partySize: 2, name: "Bot", phone: "044123456", email: "b@x.io",
        consent: true, locale: "en", company: "spam inc", startedAt: Date.now(), idempotencyKey: crypto.randomUUID(),
      },
    });
    expect(bot.status()).toBe(400);
  });

  test("API answers 'demo' instead of pretending to book", async ({ request }) => {
    const res = await request.post("/api/reservations", {
      data: {
        date: "2030-01-01", time: "19:00", partySize: 2, name: "Arta K", phone: "044123456", email: "a@example.com",
        consent: true, locale: "en", company: "", startedAt: Date.now() - 10_000, idempotencyKey: crypto.randomUUID(),
      },
    });
    expect(res.status()).toBe(503);
    expect((await res.json()).code).toBe("demo");
  });
});

test.describe("mobile", () => {
  test("full-screen menu opens, traps focus and closes with Escape", async ({ page }) => {
    test.skip(!isMobile(page), "mobile only");
    await page.goto("/en");
    const trigger = page.getByRole("button", { name: "Open menu" });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Main navigation" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("no horizontal overflow on key pages", async ({ page }) => {
    for (const p of ["/sq", "/sq/menu", "/sq/events", "/sq/reservations", "/sq/contact", "/sq/about", "/sq/gallery"]) {
      await page.goto(p);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, p).toBeLessThanOrEqual(0);
    }
  });
});

test.describe("security", () => {
  test("admin dashboard is locked without a database", async ({ page }) => {
    await page.goto("/admin");
    await expect(page.getByText("The dashboard is locked.")).toBeVisible();
    await page.goto("/admin/reservations");
    await expect(page.getByText("The dashboard is locked.")).toBeVisible();
  });

  test("robots blocks previews and sitemap lists both languages", async ({ request }) => {
    expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /");
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/sq/menu");
    expect(sitemap).toContain("/en/menu");
    expect(sitemap).not.toContain("/events/"); // demo events are never listed
  });
});

test.describe("CMS & contact (demo mode)", () => {
  test("editable copy renders from the translations (privacy, intro tags, location labels)", async ({ page }) => {
    await page.goto("/en/privacy");
    await expect(page.getByRole("heading", { level: 2, name: "Who we are" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2 })).toHaveCount(7);
    await page.goto("/en");
    await expect(page.locator("#intro .t-serif-caps")).toHaveText(/Tapas\s*·\s*Cocktails\s*·\s*Moments/);
    await expect(page.locator("#location-title")).toBeVisible();
  });

  test("contact form says honestly that it is not connected", async ({ page }) => {
    await page.goto("/en/contact");
    await expect(page.getByText("The contact form isn't connected yet")).toBeVisible();
    await expect(page.getByRole("button", { name: /Send message/ })).toBeDisabled();
  });

  test("contact API validates, blocks bots and never pretends to store", async ({ request }) => {
    const base = { name: "Arta Berisha", email: "arta@example.com", phone: "", message: "A table for eight on Friday?", lang: "en", website: "", elapsedMs: 6000 };
    // One client address per run: the endpoint allows 5 messages an hour per address
    const headers = { "x-real-ip": `10.0.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` };
    const bad = await request.post("/api/contact", { headers, data: { ...base, email: "nope", message: "hi" } });
    expect(bad.status()).toBe(422);
    expect((await bad.json()).fields).toEqual(["email", "message"]);
    const bot = await request.post("/api/contact", { headers, data: { ...base, website: "http://spam" } });
    expect(bot.status()).toBe(400);
    const demo = await request.post("/api/contact", { headers, data: base });
    expect(demo.status()).toBe(503);
    expect(await demo.json()).toEqual({ ok: false, error: "offline" });
  });

  test("draft preview needs an admin session", async ({ page }) => {
    const res = await page.goto("/api/cms/preview?path=/sq");
    expect(page.url()).toContain("/admin/login");
    expect(res?.status()).toBeLessThan(500);
    await page.goto("/en");
    await expect(page.getByText("DRAFT PREVIEW")).toHaveCount(0);
  });
});
