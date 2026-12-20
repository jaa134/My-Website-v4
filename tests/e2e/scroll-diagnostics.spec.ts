import { expect, test } from "../fixtures/site";

test("the scroll recorder is opt-in and compares movement with and without a height change", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Jump to Orbit" })).toBeVisible();
  await expect(page.locator(".scroll-test")).toHaveCount(0);
  await page.addInitScript(() => {
    let text = "";
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (value: string) => {
          text = value;
        },
        readText: async () => text,
      },
    });
  });
  await page.goto("/?debug=scroll");
  const panel = page.getByRole("dialog", { name: /Scroll (test|report)/i });
  await expect(panel).toBeVisible();
  await panel.getByRole("button", { name: "Start recording" }).click();
  await expect(panel).toBeHidden();
  await page.evaluate(async () => {
    for (let y = 30; y <= 600; y += 30) {
      window.scrollTo(0, y);
      await new Promise(requestAnimationFrame);
    }
  });
  await page.setViewportSize({ width: 390, height: 745 });
  await page.evaluate(() => window.scrollTo(0, 420));
  const stop = page.getByRole("button", { name: "Stop & review" });
  await expect(stop).toBeInViewport();
  await stop.click();
  await expect(panel).toContainText("Height 664–745 px");
  await expect(panel).toContainText("Scene JS");
  await panel.getByRole("button", { name: "Copy report" }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain("Metric / Near resize / Steady");
  expect(copied).toMatch(/Scene draws \/ [0-9]+ \/ [1-9]/);
  await panel.getByRole("button", { name: "Record again" }).click();
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(panel).toContainText("width or zoom changed");
  await expect(panel).not.toContainText("664–745");
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
});

test("the scroll test respects reduced motion", async ({ page }) => {
  await page.goto("/?debug=scroll");
  const panel = page.getByRole("dialog", { name: /Scroll test/i });
  await expect(panel).toContainText("Motion is off");
  await expect(panel.getByRole("button", { name: "Start recording" })).toHaveCount(0);
  await panel.getByRole("button", { name: "Close scroll test" }).click();
  await expect(panel).toBeHidden();
});
