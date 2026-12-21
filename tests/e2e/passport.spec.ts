import { expect, expectPatch, openSite, test } from "../fixtures/site";

test("rotate the globe, pick a pin and keep five distinct passport stamps", async ({ page }) => {
  await openSite(page);
  const passport = page.locator("#passport");
  const globe = passport.getByRole("img", { name: /Adventure passport/ });
  await globe.evaluate((el) => el.scrollIntoView({ block: "center" }));
  const box = (await globe.boundingBox())!;

  await page.mouse.move(box.x + 0.3 * box.width, box.y + 0.5 * box.height);
  await page.mouse.down();
  await page.mouse.move(box.x + 0.45 * box.width, box.y + 0.5 * box.height, { steps: 6 });
  await page.mouse.up();
  await passport.getByRole("button", { name: /Recenter globe/ }).click();

  await passport.getByRole("button", { name: "Visit Stone Town" }).click();
  await expect(passport.getByRole("heading", { name: "Stone Town" })).toBeVisible();
  await expect(page).toHaveURL("/#passport/tanzania");

  const stamp = passport.getByRole("button", { name: "Stamp passport" });
  for (let i = 1; i <= 5; i++) {
    await stamp.click();
    await expect(passport.getByRole("button", { name: "Stamped ✓" })).toBeDisabled();
    await expect(passport.getByText(i + " / 10 stamps")).toBeVisible();
    if (i < 5) await passport.getByRole("button", { name: "Next destination" }).click();
  }

  await expectPatch(page, "Globetrotter");

  await page.reload();
  await expect(passport.getByText("5 / 10 stamps")).toBeVisible();
  await passport.getByRole("button", { name: /Tanzania/ }).click();
  await expect(passport.getByRole("button", { name: "Stamped ✓" })).toBeDisabled();
});
