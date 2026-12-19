import { expect, openSite, test } from "../fixtures/site";

test("header and opening copy fit from small phones to large screens", async ({ page }) => {
  await openSite(page, true);
  await page.evaluate(() => document.fonts.ready);
  const sizes = [
    [1920, 1080],
    [1440, 900],
    [1280, 720],
    [768, 1024],
    [390, 844],
    [320, 568],
    [844, 390],
  ];
  for (const [width, height] of sizes) {
    await test.step(width + " × " + height, async () => {
      await page.setViewportSize({ width, height });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const header = page.getByRole("banner");
      const intro = page.locator(".caption.intro");
      await expect(intro).toBeInViewport({ ratio: 0.99 });
      const bounds = (await intro.boundingBox())!;
      const bar = (await header.boundingBox())!;
      expect(bounds.y).toBeGreaterThanOrEqual(bar.y + bar.height - 1);
      const controls = (await page.locator(".flight-controls").boundingBox())!;
      expect(bounds.y + bounds.height).toBeLessThanOrEqual(controls.y + 1);
      await expect(page.locator(".site-header .cv")).toBeInViewport({ ratio: 0.99 });
    });
  }
});
