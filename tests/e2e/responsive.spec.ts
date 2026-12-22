import { expect, experienceLaunch, openSite, selectProject, test } from "../fixtures/site";

test("header and opening copy fit from small phones to large screens", async ({ page }) => {
  await openSite(page, true);
  await page.evaluate(() => document.fonts.ready);

  const sizes = [
    [1920, 1080],
    [1440, 900],
    [1280, 720],
    [1280, 560],
    [911, 768],
    [768, 1024],
    [390, 844],
    [320, 568],
    [844, 390],
    [844, 300],
    [568, 320],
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
      expect(controls.y + controls.height).toBeLessThanOrEqual(height);
      await expect(page.locator(".site-header .cv")).toBeInViewport({ ratio: 0.99 });
    });
  }
});

test("website previews reflow without clipping their addresses or crowding the next row", async ({ page }) => {
  await openSite(page);
  await page.evaluate(() => document.fonts.ready);

  const gallery = page.getByRole("region", { name: "Websites" });
  const cards = gallery.getByRole("article");
  const sizes = [
    [280, 653, 1],
    [390, 844, 1],
    [559, 320, 1],
    [560, 320, 2],
    [667, 375, 2],
    [759, 1024, 1],
    [760, 1024, 2],
    [1440, 900, 2],
    [3440, 1440, 2],
  ];

  for (const [width, height, columns] of sizes) {
    await test.step(`${width} × ${height}`, async () => {
      await page.setViewportSize({ width, height });
      const boxes = await cards.evaluateAll((items) => items.map((item) => item.getBoundingClientRect().toJSON()));
      expect(boxes).toHaveLength(4);
      expect(new Set(boxes.map((box) => box.left)).size).toBe(columns);

      for (const [index, box] of boxes.entries()) {
        expect(box.left).toBeGreaterThan(0);
        expect(box.right).toBeLessThan(width);
        if (index >= columns) expect(box.top).toBeGreaterThan(boxes[index - columns].bottom);
      }

      const addresses = gallery.getByText(/\.jacob-alspaw\.com$/);
      const lines = await addresses.evaluateAll((labels) =>
        labels.map((label) => {
          const range = document.createRange();
          range.selectNodeContents(label);
          return range.getClientRects().length;
        }),
      );
      expect(lines).toEqual([1, 1, 1, 1]);
    });
  }
});

test("Mission Control opens with Enter eclipse fully on screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await openSite(page);
  await experienceLaunch(page).click();
  const enter = page.getByRole("button", { name: "Enter eclipse" });
  await expect(enter).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  for (const [width, height] of [
    [320, 568],
    [320, 480],
    [390, 695],
    [568, 320],
    [844, 300],
    [844, 390],
  ]) {
    await test.step(width + " × " + height, async () => {
      await page.setViewportSize({ width, height });
      await expect(enter).toBeInViewport({ ratio: 0.99 });

      const box = (await enter.boundingBox())!;
      expect(box.y + box.height).toBeLessThanOrEqual(height - 8);
      await expect(page.locator(".console")).toHaveJSProperty("scrollTop", 0);
    });
  }
});

test("phone project shortcuts and nearby passport pins have room to tap", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await openSite(page);

  for (const [project, selector, count] of [
    ["NoradTrack", ".views button", 2],
    ["CWRUded", ".quick button", 4],
  ] as const) {
    await selectProject(page, project);
    const buttons = page.locator(selector);
    await expect(buttons).toHaveCount(count);

    const sizes = await buttons.evaluateAll((elements) =>
      elements.map((el) => Math.min(el.clientWidth, el.clientHeight)),
    );
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(44);
  }

  const globe = page.locator("#passport .planet");
  await globe.evaluate((el) => el.scrollIntoView({ block: "center" }));

  for (const name of ["Rome", "Split"]) {
    const pin = globe.getByRole("button", { name: "Visit " + name });
    await expect(pin).toHaveCSS("width", "44px");
    await pin.click({ position: { x: 4, y: 22 } });
    await expect(pin).toHaveAttribute("aria-pressed", "true");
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
