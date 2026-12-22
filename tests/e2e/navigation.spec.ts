import { readFile } from "node:fs/promises";
import { expect, openSite, test } from "../fixtures/site";

for (const motion of [true, false]) {
  test(`View my work jumps to Experience with motion ${motion ? "on" : "off"}`, async ({ page }) => {
    await openSite(page, motion);
    const shortcut = page.getByRole("link", { name: "View my work" });
    await expect(shortcut).toBeInViewport({ ratio: 1 });

    await shortcut.click();
    await expect(page).toHaveURL(/#experience$/);

    const section = page.locator("#experience");
    await expect(section).toBeFocused();
    await expect(section.getByRole("heading", { level: 2 })).toBeInViewport();
  });
}

test("the menu links reach each section and Escape restores menu focus", async ({ page }) => {
  await openSite(page);
  const menu = page.locator(".menu-button");
  const compact = await menu.isVisible();

  if (compact) {
    await menu.click();
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
  }

  for (const name of ["Experience", "Websites", "Projects", "About", "Passport", "Contact"]) {
    if (compact) await menu.click();
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name }).click();
    const id = "#" + name.toLowerCase();
    await expect(page).toHaveURL(new RegExp(id + "$"));
    await expect(page.locator(id).getByRole("heading", { level: 2 })).toBeInViewport();
    if (compact) await expect(menu).toHaveAttribute("aria-expanded", "false");
  }

  await page.getByRole("link", { name: "Back to top" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
});

test("the website gallery links each screenshot to its live project in display order", async ({ page }) => {
  await page.goto("/#websites");

  const gallery = page.getByRole("region", { name: "Websites" });
  const names = ["NoradTrack", "CWRUded", "Botcade", "Staylit"];
  await expect(gallery.getByRole("heading", { level: 2 })).toBeInViewport();
  await expect(gallery.getByRole("heading", { level: 3 })).toHaveText(names);

  for (const name of names) {
    const link = gallery.getByRole("link", { name: new RegExp(`^${name}\\b`) });
    const host = `${name.toLowerCase()}.jacob-alspaw.com`;

    await link.scrollIntoViewIfNeeded();
    await expect(link).toHaveAccessibleDescription("Opens in a new tab");
    await expect(link).toHaveAttribute("href", `https://${host}/`);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link.getByText(host)).toBeVisible();

    const screenshot = link.getByRole("img");
    await expect(screenshot).toBeInViewport();
    await expect.poll(() => screenshot.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  }
});

test("the current job opens by default and visitors can expand Loft and download the résumé", async ({ page }) => {
  await openSite(page);
  const jobs = page.locator("#experience details");
  await expect(jobs.locator("summary").filter({ hasText: "K2 Space" })).toBeVisible();
  await expect(page.locator("#experience details[open] summary")).toContainText("K2 Space");

  const loft = jobs.filter({ hasText: "Loft Orbital" });
  await expect(loft).not.toHaveAttribute("open", "");
  await loft.locator("summary").click();
  await expect(loft.getByText(/650 components/)).toBeVisible();

  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: /Download résumé/ }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("Alspaw-Jacob-Resume.pdf");
  expect((await readFile(await file.path())).subarray(0, 5).toString()).toBe("%PDF-");
});
