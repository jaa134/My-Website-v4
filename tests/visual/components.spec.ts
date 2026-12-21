import { expect, experienceLaunch, openSite, selectProject, test } from "../fixtures/site";

for (const [width, height] of [
  [390, 844],
  [844, 390],
]) {
  test("Mission Control battery alert at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openSite(page);
    await experienceLaunch(page).click();
    await page.getByRole("button", { name: "Enter eclipse" }).click();
    await expect(page.getByText("Power anomaly")).toBeVisible();

    await page.mouse.move(0, 0);
    await expect(page).toHaveScreenshot("mission-" + width + ".png");
  });
}

test("PiClock artwork", async ({ page }) => {
  await openSite(page);
  await selectProject(page, "PiClock");

  const object = page.locator(".exhibit .object");
  await object.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await expect(object).toHaveScreenshot("piclock.png");
});

test("CWRUded building layers", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await openSite(page);
  await selectProject(page, "CWRUded");

  const map = page.locator(".campus-map");
  await map.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await expect(map).toHaveScreenshot("campus.png");
});
