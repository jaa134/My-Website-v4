import { expect, test } from "../fixtures/site";

test("the scroll recorder is opt-in and compares movement with and without a height change", async ({
  page,
  hasTouch,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto("/?mode=velocity");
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
  const smoothed = panel.getByRole("button", { name: "Smoothed" });
  if (hasTouch) await expect(smoothed).toHaveAttribute("aria-pressed", "true");
  else await expect(smoothed).toHaveCount(0);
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
  if (hasTouch) await panel.getByRole("button", { name: "Original" }).click();
  await panel.getByRole("button", { name: "Copy report" }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain(hasTouch ? "Scroll test · Smoothed v2" : "Scroll test · Original");
  expect(copied).toContain("Scene draws/s");
  expect(copied).toContain("Metric / Near resize / Steady");
  expect(copied).toMatch(/Scene draws \/ [0-9]+ \/ [1-9]/);
  await panel.getByRole("button", { name: "Record again" }).click();
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(panel).toContainText("width or zoom changed");
  await expect(panel.locator(".eyebrow")).toContainText("Original");
  await expect(panel).not.toContainText("664–745");
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
});

test("the scroll test respects reduced motion", async ({ page }) => {
  await page.goto("/?debug=scroll&mode=velocity");
  const panel = page.getByRole("dialog", { name: /Scroll test/i });
  await expect(panel).toContainText("Motion is off");
  await expect(panel.getByRole("button", { name: "Velocity" })).toHaveCount(0);
  await expect(panel.getByRole("button", { name: "Start recording" })).toHaveCount(0);
  await panel.getByRole("button", { name: "Close scroll test" }).click();
  await expect(panel).toBeHidden();
});

test("touch smoothing adds scene steps without moving the page or changing the destination", async ({
  page,
  hasTouch,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?debug=scroll&mode=velocity");
  const panel = page.getByRole("dialog", { name: /Scroll (test|report)/i });
  await expect(panel).toBeVisible();
  const velocity = panel.getByRole("button", { name: "Velocity" });
  if (hasTouch) await expect(velocity).toHaveAttribute("aria-pressed", "true");
  else await expect(velocity).toHaveCount(0);
  const modes = hasTouch ? ["Velocity", "Original", "Smoothed v2"] : ["Original"];
  for (const mode of modes) {
    if (hasTouch) await panel.getByRole("button", { name: mode }).click();
    await panel.getByRole("button", { name: /Start recording|Record again/ }).click();
    const result = await page.evaluate(async () => {
      await document.fonts.ready;
      const bar = document.querySelector<HTMLElement>(".track i")!;
      const story = document.querySelector<HTMLElement>(".story")!;
      const distance = story.offsetHeight - story.querySelector<HTMLElement>(".flight")!.clientHeight;
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
      window.scrollTo({ top: 180, behavior: "instant" });
      const positions = [];
      for (let i = 0; i < 10; i++) {
        await new Promise(requestAnimationFrame);
        positions.push(Math.round((bar.getBoundingClientRect().width * distance) / bar.offsetWidth));
      }
      return { positions, y: window.scrollY };
    });
    expect(result.y).toBe(180);
    expect(result.positions.at(-1)).toBe(180);
    expect(result.positions.some((y) => y > 0 && y < 180)).toBe(mode !== "Original");
    await page.getByRole("button", { name: "Stop & review" }).click();
    await expect(panel.locator(".eyebrow")).toContainText(mode);
    const step = (name: string) => panel.getByRole("row", { name }).getByRole("cell").last();
    await expect(step("Largest scroll step")).toHaveText("180 px");
    const sceneStep = parseInt(await step("Largest scene step").innerText(), 10);
    const lag = parseInt(await step("Scene lag (p95)").innerText(), 10);
    if (mode === "Original") {
      expect(sceneStep).toBe(180);
      expect(lag).toBe(0);
    } else {
      expect(sceneStep).toBeLessThan(180);
      expect(lag).toBeGreaterThan(0);
    }
  }
});
