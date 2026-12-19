import { expect, openSite, test } from "../fixtures/site";

test("chapter controls follow the visible bottom edge while the scene stays stable on touchscreens", async ({
  page,
  hasTouch,
}) => {
  const width = 390;
  const small = 664;
  const large = 745;
  await page.setViewportSize({ width, height: small });

  // Playwright resizes all viewport units together. Freeze svh and lvh to simulate a moving toolbar.
  await page.route(
    (url) => url.pathname === "/" || url.pathname.endsWith(".css"),
    async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replace(
        /(\d+(?:\.\d+)?)([sl])vh\b/g,
        (_, n, unit) => (Number(n) * (unit === "s" ? small : large)) / 100 + "px",
      );
      await route.fulfill({ response, body });
    },
  );
  await openSite(page, true);
  const stage = page.locator(".flight");
  await page.evaluate(() => {
    const story = document.querySelector<HTMLElement>(".story")!;
    const stage = document.querySelector<HTMLElement>(".flight")!;
    window.scrollTo({ top: (story.offsetHeight - stage.offsetHeight) / 3, behavior: "instant" });
  });
  await expect(page.locator(".on-shift")).toHaveCSS("opacity", "1");
  const progress = () => page.locator(".track i").evaluate((el) => el.getBoundingClientRect().width);
  const initial = await progress();
  expect(initial).toBeCloseTo(width / 3, 0);
  for (const height of [small, 705, large, small]) {
    await page.setViewportSize({ width, height });
    await expect
      .poll(() => page.locator(".track").evaluate((el) => Math.round(el.getBoundingClientRect().bottom)))
      .toBe(height);
    await expect(stage).toHaveCSS("height", (hasTouch ? large : height) + "px");
    await expect(page.locator(".flight-controls")).toBeInViewport({ ratio: 0.99 });
    if (hasTouch) expect(await progress()).toBe(initial);
  }

  await page.getByRole("button", { name: "Jump to Off duty" }).click();
  const caption = page.locator(".caption.off-duty");
  await expect(caption).toHaveCSS("opacity", "1");
  const controls = (await page.locator(".flight-controls").boundingBox())!;
  const text = (await caption.boundingBox())!;
  expect(text.y + text.height).toBeLessThanOrEqual(controls.y);
});
