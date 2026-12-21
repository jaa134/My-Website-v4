import { expect, test } from "../fixtures/site";

test("a slow lookout shows a non-blocking sunrise that respects reduced motion", async ({ page }) => {
  let release!: () => void;
  const waiting = new Promise<void>((resolve) => {
    release = resolve;
  });

  await page.route("**/art/day.webp", async (route) => {
    await waiting;
    await route.continue();
  });

  const mark = page.locator(".loading-mark");
  try {
    await page.goto("/", { waitUntil: "domcontentloaded" });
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
