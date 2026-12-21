import { expect, openSite, test } from "../fixtures/site";

test("chapter controls take the visitor into orbit, back to Earth and up to the lookout", async ({ page }) => {
  await openSite(page, true);
  const chapters = [
    ["Orbit", ".on-shift"],
    ["Engineering", ".migration"],
    ["Off duty", ".off-duty"],
    ["Lookout", ".intro"],
  ] as const;

  for (const [name, caption] of chapters) {
    const button = page.getByRole("button", { name: "Jump to " + name });
    await button.click();
    await expect(button).toHaveAttribute("aria-current", "step");
    await expect(page.locator(".caption" + caption)).toHaveCSS("opacity", "1");

    if (name === "Orbit") {
      await expect(page.locator(".on-shift .launch-mission")).toBeEnabled();
      await expect(page.locator(".craft")).toHaveCSS("opacity", "1");
    }
  }

  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test("the orbit chapter opens Mission Control and Escape returns to the same chapter", async ({ page }) => {
  await openSite(page, true);
  await page.getByRole("button", { name: "Jump to Orbit" }).click();
  await expect(page.locator(".on-shift")).toHaveCSS("opacity", "1");

  const launch = page.locator(".on-shift").getByRole("button", { name: "Launch Mission Control" });
  await launch.click();
  await expect(page.getByRole("heading", { name: /Mission Control/ })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(launch).toBeFocused();
  await expect(page.getByRole("button", { name: "Jump to Orbit" })).toHaveAttribute("aria-current", "step");
});
