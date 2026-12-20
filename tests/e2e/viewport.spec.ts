import { expect, openSite, test } from "../fixtures/site";

for (const [width, small, large] of [
  [390, 664, 745],
  [375, 580, 660], // Cross the compact Orbit layout breakpoint.
]) {
  test(`touch scenes and controls stay still as the toolbar moves at ${width}px`, async ({ page, hasTouch }) => {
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
    const controls = page.locator(".flight-controls");
    await page.evaluate(() => document.fonts.ready);
    const initialY = (await controls.boundingBox())!.y;
    const launch = page.locator(".on-shift .launch-mission");
    await expect(launch).toBeInViewport();
    const initialLaunch = await launch.boundingBox();
    const initial = await progress();
    expect(initial).toBeCloseTo(width / 3, 0);
    const halfway = Math.round((small + large) / 2);
    for (const height of [small, halfway, large, halfway, small]) {
      await page.setViewportSize({ width, height });
      await expect
        .poll(() => page.locator(".track").evaluate((el) => Math.round(el.getBoundingClientRect().bottom)))
        .toBe(hasTouch ? small : height);
      await expect(stage).toHaveCSS("height", (hasTouch ? large : height) + "px");
      await expect(controls).toBeInViewport({ ratio: 0.99 });
      if (hasTouch) {
        expect((await controls.boundingBox())!.y).toBe(initialY);
        expect(await launch.boundingBox()).toEqual(initialLaunch);
        expect(await progress()).toBe(initial);
      }
    }

    await page.getByRole("button", { name: "Jump to Off duty" }).click();
    const caption = page.locator(".caption.off-duty");
    await expect(caption).toHaveCSS("opacity", "1");
    const text = (await caption.boundingBox())!;
    expect(text.y + text.height).toBeLessThanOrEqual((await controls.boundingBox())!.y);
  });
}

test("scroll progress follows reversals and uses the new chapter distances after rotation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openSite(page, true);
  const progress = page.locator(".track i");
  for (const [width, height] of [
    [390, 844],
    [844, 390],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator(".flight")).toHaveCSS("height", height + "px");
    const distance = await page
      .locator(".story")
      .evaluate((el) => el.clientHeight - el.querySelector(".flight")!.clientHeight);
    for (const fraction of [0.7, 0.25, 0.5]) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), distance * fraction);
      await expect
        .poll(() => progress.evaluate((el) => el.getBoundingClientRect().width))
        .toBeCloseTo(width * fraction, 0);
    }
  }
});
