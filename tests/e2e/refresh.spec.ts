import type { Page } from "@playwright/test";
import { expect, openSite, test } from "../fixtures/site";

async function scrollToPosition(page: Page, position: number) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), position);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(position);
}

async function scrollIntoJourney(page: Page) {
  await page.locator(".story.enabled").waitFor({ state: "attached" });
  const position = await page.evaluate(() => window.innerHeight * 2);
  await scrollToPosition(page, position);
  return position;
}

async function reloadAndExpectSunrise(page: Page) {
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator("body")).toHaveCSS("opacity", "1");

  const intro = page.locator(".lookout-intro");
  await expect(intro).toBeInViewport();

  // A late scroll can cancel a visible sunrise. Its finished promise rejects in that case.
  await intro.evaluate(async (element) => {
    const sunrise = element
      .getAnimations()
      .find((animation) => animation instanceof CSSAnimation && animation.animationName === "first-light");
    if (!sunrise) throw new Error("The sunrise animation never started");

    await sunrise.finished;
  });

  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
}

test("#top plays the sunrise on arrival and on refresh even after scrolling away", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#top", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".lookout-intro")).toBeVisible();

  await scrollIntoJourney(page);
  await expect(page.locator(".lookout-intro")).toBeHidden();
  await expect(page).toHaveURL("/#top");

  await reloadAndExpectSunrise(page);
});

test("without a hash, refresh resumes the journey and replays the sunrise only at the top", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const position = await scrollIntoJourney(page);

  // Detect even a brief flash that ends before the first assertion.
  await page.addInitScript(() => {
    new MutationObserver(() => {
      document.documentElement.dataset.sunriseStarted = "true";
    }).observe(document, { subtree: true, attributeFilter: ["data-first-light"] });
  });

  await page.reload();
  await page.locator(".story.enabled").waitFor({ state: "attached" });
  await expect(page.locator("body")).toHaveCSS("opacity", "1");
  expect(await page.evaluate(() => window.scrollY)).toBe(position);
  expect(await page.locator("html").getAttribute("data-sunrise-started")).toBeNull();

  await scrollToPosition(page, 0);
  await reloadAndExpectSunrise(page);
});

for (const motion of [true, false]) {
  const setting = motion ? "on" : "off";

  test(`refresh follows the section in the URL with motion ${setting}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion ? "no-preference" : "reduce" });
    await page.goto("/#projects");

    const projects = page.locator("#projects");
    const heading = projects.getByRole("heading", { level: 2 });
    await expect(heading).toBeInViewport();

    await page.locator("#about").evaluate((section) => section.scrollIntoView({ behavior: "instant" }));
    await expect(heading).not.toBeInViewport();
    await expect(page).toHaveURL("/#projects");

    await page.reload();
    await expect(projects).toBeFocused();
    await expect(heading).toBeInViewport();
    await expect(page.locator(".lookout-intro")).toBeHidden();
  });

  test(`refresh without a hash restores the exact reading position with motion ${setting}`, async ({ page }) => {
    await openSite(page, motion);

    const position = await page.locator("#about").evaluate(async (section) => {
      await document.fonts.ready;
      const sectionTop = section.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: sectionTop + 150, behavior: "instant" });
      return window.scrollY;
    });
    await expect(page).toHaveURL("/");

    await page.reload();
    await expect(page.locator("body")).toHaveCSS("opacity", "1");
    expect(await page.evaluate(() => window.scrollY)).toBe(position);
  });
}

// Hold the app bundle so a later scroll correction cannot hide a bad first frame.
async function inspectBeforeStartup(page: Page, inspect: () => Promise<void>) {
  let resume!: () => void;
  const paused = new Promise<void>((resolve) => {
    resume = resolve;
  });

  await page.route("**/_nuxt/*.js", async (route) => {
    await paused;
    await route.continue();
  });

  try {
    await page.reload({ waitUntil: "commit" });
    await page.waitForFunction(() => document.readyState !== "loading");
    await page.evaluate(() => new Promise(requestAnimationFrame));
    expect(await page.locator(".story.enabled").count()).toBe(0);

    await inspect();
  } finally {
    resume();
  }

  await page.waitForLoadState("load");
  await page.locator(".story.enabled").waitFor({ state: "attached" });
  await expect(page.locator("html")).not.toHaveAttribute("data-restoring");
}

for (const url of ["/", "/#experience"]) {
  test(`${url} shows the article and solid header before the journey loads`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(url);
    await page.locator(".story.enabled").waitFor({ state: "attached" });
    await page.evaluate(() => document.fonts.ready);

    const article = page.locator("#experience");
    const header = page.getByRole("banner");
    const background = await article.evaluate((element) => getComputedStyle(element).backgroundColor);
    const top = await article.evaluate((element) => element.getBoundingClientRect().top + window.scrollY);

    // Leave a section link pointing at Experience while moving the page elsewhere.
    if (url === "/") await scrollToPosition(page, Math.round(top) + 150);
    else await page.locator("#about").evaluate((element) => element.scrollIntoView({ behavior: "instant" }));

    async function expectArticle() {
      const opacity = await page.locator("body").evaluate((element) => getComputedStyle(element).opacity);
      expect(opacity).toBe("1");
      expect(await header.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(background);

      const offset = await article.evaluate((element) => element.getBoundingClientRect().top);
      const expected = url === "/" ? -150 : await header.evaluate((element) => element.getBoundingClientRect().bottom);
      expect(Math.abs(offset - expected)).toBeLessThanOrEqual(1);
    }

    await inspectBeforeStartup(page, expectArticle);
    await expectArticle();
  });

  test(`${url} respects scrolling and keyboard focus while the app loads`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(url);
    await page.locator(".story.enabled").waitFor({ state: "attached" });

    const article = page.locator("#experience");
    await article.evaluate((section) => section.scrollIntoView({ behavior: "instant" }));

    const job = article.locator("summary").first();
    let position = 0;

    await inspectBeforeStartup(page, async () => {
      await job.focus();
      await page.keyboard.press("PageDown");
      await expect.poll(() => article.evaluate((element) => element.getBoundingClientRect().top)).toBeLessThan(0);
      position = await page.evaluate(() => window.scrollY);
    });

    await expect(job).toBeFocused();

    // PageDown may keep scrolling as the bundle loads, but the page must not jump back.
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThanOrEqual(position - 1);
  });
}

test("refreshing a project bookmark never flashes the default project", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#projects/piclock");
  const selected = page.getByRole("group", { name: "Choose a project" }).getByRole("button", { pressed: true });
  await expect(selected).toHaveText(/PiClock/);

  await inspectBeforeStartup(page, async () => {
    await expect(page.locator("#projects-title")).toBeInViewport();
    expect(await page.locator("#projects .exhibit").isVisible()).toBe(false);
  });

  await expect(selected).toBeVisible();
  await expect(selected).toHaveText(/PiClock/);
  await expect(page.locator(".demo")).toHaveCSS("animation-name", "none");
});
