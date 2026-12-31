import type { Page } from "@playwright/test";
import { expect, test } from "../fixtures/site";

async function holdSunrise(page: Page) {
  let release!: () => void;
  const waiting = new Promise<void>((resolve) => {
    release = resolve;
  });

  await page.route("**/art/day*.webp", async (route) => {
    await waiting;
    await route.continue();
  });

  return release;
}

test("the sunrise reveals the name and navigation and replays on a refresh at the top", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const intro = page.locator(".lookout-intro");

  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(intro).toBeVisible();
  await expect(intro.locator(".rising-sun")).not.toHaveCSS("animation-name", "none");
  await expect(intro).toBeHidden();

  await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("opacity", "1");
  await expect(page.getByRole("banner")).toBeInViewport();
  await expect(page.locator(".blue-hour")).toHaveCSS("opacity", "0");
  await expect(page.locator(".specks")).toHaveCSS("opacity", "0");

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(intro).toBeVisible();
  await intro.dispatchEvent("pointerdown", { pointerType: "touch" });
  await expect(intro).toBeHidden();
});

test("another homepage visit replays the sunrise but Back and Forward skip it", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const intro = page.locator(".lookout-intro");

  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(intro).toBeVisible();
  await page.keyboard.press("Escape");

  await page.goto("/index.html", { waitUntil: "domcontentloaded" });
  await expect(intro).toBeVisible();

  // Check immediately. Waiting for the intro to disappear would also pass if it replayed.
  await page.goBack();
  expect(await intro.isVisible()).toBe(false);

  await page.goForward();
  expect(await intro.isVisible()).toBe(false);
});

test("a slow image keeps the night landscape and the visitor can still skip the intro", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const release = await holdSunrise(page);
  const intro = page.locator(".lookout-intro");

  try {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(intro).toBeVisible();
    await expect(page.locator(".blue-hour")).toHaveCSS("animation-play-state", "paused");
    await expect(page.locator(".loading-mark")).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(intro).toBeHidden();
    await expect(page.locator(".loading-mark")).toBeVisible();
    await page.getByRole("link", { name: "View my work" }).click();
    await expect(page).toHaveURL("/#experience");
  } finally {
    release();
  }
});

test("scrolling during sunrise hands the scene over to the journey", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".lookout-intro")).toBeVisible();
  await page.locator(".story.enabled").waitFor({ state: "attached" });

  await page.evaluate(() => window.scrollTo({ top: window.innerHeight / 2, behavior: "instant" }));
  await expect(page.locator("html")).not.toHaveAttribute("data-first-light");
  await expect(page.locator(".blue-hour")).not.toHaveCSS("opacity", "0");
  await expect(page.getByRole("banner")).toBeVisible();
});

test("direct links and saved motion preferences bypass the intro", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const intro = page.locator(".lookout-intro");

  await page.goto("/#websites");
  await expect(intro).toBeHidden();
  await expect(page.getByRole("heading", { name: "Websites." })).toBeInViewport();

  await page.evaluate(() => localStorage.setItem("portfolio-motion", "false"));
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveAttribute("data-first-light");
  await expect(intro).toBeHidden();
});

test("a slow lookout shows a non-blocking sunrise that respects reduced motion", async ({ page }) => {
  const release = await holdSunrise(page);
  const mark = page.locator(".loading-mark");

  try {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator(".lookout-intro")).toBeHidden();
    await expect(mark).toBeVisible();
    await expect(mark.locator(".sun")).toHaveCSS("animation-name", "none");

    await page
      .getByRole("link", { name: /Résumé/ })
      .first()
      .click({ trial: true });

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(mark.locator(".sun")).not.toHaveCSS("animation-name", "none");
  } finally {
    release();
  }

  await expect(mark).toHaveCount(0);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false, reducedMotion: "no-preference" });

  test("the homepage opens directly in daylight", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".lookout-intro")).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  });
});
