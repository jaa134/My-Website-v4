import { expect, openSite, test } from "../fixtures/site";

const scenes = [
  { name: "lookout", width: 1440, height: 900, chapter: 0, caption: ".intro" },
  { name: "small-phone", width: 320, height: 568, chapter: 0, caption: ".intro" },
  { name: "orbit", width: 390, height: 844, chapter: 1, caption: ".on-shift" },
  { name: "ascent", width: 1280, height: 720, chapter: 3, caption: ".off-duty" },
];

for (const { name, width, height, chapter, caption } of scenes) {
  test("opening scene at " + name, async ({ page }) => {
    await page.setViewportSize({ width, height });

    // Use the site's own illustrated fallback in snapshots to avoid GPU differences.
    await page.addInitScript(() => Object.defineProperty(window, "WebGL2RenderingContext", { value: undefined }));
    await openSite(page, true);
    await expect(page.locator(".lookout-intro")).toBeHidden();
    await page.addStyleTag({ content: ".flurries { visibility: hidden !important; }" });

    await page.evaluate(async (index) => {
      await document.fonts.ready;
      const root = document.querySelector<HTMLElement>(".story")!;
      const stage = document.querySelector<HTMLElement>(".flight")!;
      window.scrollTo({ top: ((root.offsetHeight - stage.offsetHeight) * index) / 3, behavior: "instant" });
    }, chapter);

    await expect(page.locator(".caption" + caption)).toHaveCSS("opacity", "1");
    if (chapter === 1) await expect(page.locator(".still")).toBeInViewport();
    await expect(page).toHaveScreenshot(name + ".png");
  });
}
