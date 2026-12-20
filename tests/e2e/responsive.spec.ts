import { expect, openSite, test } from "../fixtures/site";

test("header and opening copy fit from small phones to large screens", async ({ page }) => {
  await openSite(page, true);
  await page.evaluate(() => document.fonts.ready);
  const sizes = [
    [1920, 1080],
    [1440, 900],
    [1280, 720],
    [1280, 560],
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

test("wide lookouts keep the scenery and goat aligned without loading both sunrises", async ({ page }) => {
  const sunrises = new Set<string>();
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/art/day")) sunrises.add(path);
  });
  await page.setViewportSize({ width: 1680, height: 720 });
  await openSite(page, true);
  expect([...sunrises]).toEqual(["/art/day-wide.webp"]);

  for (const width of [1680, 2560]) {
    await page.setViewportSize({ width, height: 720 });
    await expect(page.locator(".sunrise")).toHaveCSS("background-size", "cover");
    await expect(page.locator(".blue-hour")).toHaveCSS("background-image", /night-wide\.webp/);
    for (const selector of [".ground > .landscape", ".slope > .landscape"]) {
      const box = (await page.locator(selector).boundingBox())!;
      expect(box.width / box.height).toBeCloseTo(5 / 3, 3);
      expect(box.x + 0.71 * box.width).toBeCloseTo(0.71 * width, 0);
    }
    await expect(page.getByRole("button", { name: "Mountain goat" })).toBeInViewport();
  }

  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(page.locator(".sunrise")).toHaveCSS("background-image", /day\.webp/);
  await expect(page.locator(".blue-hour")).toHaveCSS("background-image", /night\.webp/);
});

test("phone header keeps four separate tap targets with a labelled menu", async ({ page }) => {
  await openSite(page);
  await page.evaluate(() => document.fonts.ready);
  const header = page.getByRole("banner");
  const menu = header.getByRole("button", { name: /menu/i });
  const nav = header.getByRole("navigation", { name: "Primary" });

  for (const width of [280, 320, 360, 361, 390, 430]) {
    await test.step(width + "px", async () => {
      await page.setViewportSize({ width, height: 640 });
      await expect(menu).toHaveAccessibleName("Open menu");
      await expect(menu.locator("span")).toBeVisible({ visible: width > 360 });
      const targets = header.locator(":scope > a, :scope > button");
      await expect(targets).toHaveCount(4);
      const bounds = await targets.evaluateAll((elements) => elements.map((el) => el.getBoundingClientRect().toJSON()));
      let right = 0;
      for (const box of bounds) {
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.left - right).toBeGreaterThanOrEqual(8);
        expect(box.right).toBeLessThanOrEqual(width);
        right = box.right;
      }
      await menu.click();
      await expect(menu).toHaveAccessibleName("Close menu");
      await expect(nav).toBeVisible();
      await menu.click();
      await expect(nav).toBeHidden();
    });
  }
});
