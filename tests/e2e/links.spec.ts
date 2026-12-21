import { expect, experienceLaunch, selectProject, test } from "../fixtures/site";

test("project bookmarks survive reload and browser history", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#projects/piclock");
  const active = page.locator(".choices [aria-pressed=true]");
  await expect(active).toHaveText(/PiClock/);
  await expect(active).toBeInViewport();

  await selectProject(page, "Synchrony");
  await expect(page).toHaveURL("/#projects/synchrony");
  await page.reload();
  await expect(active).toHaveText(/Synchrony/);
  await expect(active).toBeInViewport();

  await page.goBack();
  await expect(active).toHaveText(/PiClock/);
  await page.goForward();
  await expect(active).toHaveText(/Synchrony/);

  await selectProject(page, "NoradTrack");
  await expect(page).toHaveURL("/#projects/noradtrack");
  await selectProject(page, "CWRUded");
  await expect(page).toHaveURL("/#projects/cwruded");
});

test("passport controls share a destination without stamping it", async ({ page }) => {
  await page.goto("/#passport/south-africa");
  const passport = page.locator("#passport");
  const heading = passport.locator("h3");
  await expect(heading).toHaveText("Cape Town");
  await expect(passport.getByRole("heading", { level: 2 })).toBeInViewport();

  await passport.getByRole("button", { name: "Next destination" }).click();
  await expect(page).toHaveURL("/#passport/united-states");
  await passport.getByRole("button", { name: /Portugal/ }).click();
  await expect(page).toHaveURL("/#passport/portugal");

  await page.goBack();
  await expect(heading).toHaveText("Grand Teton");
  await page.goForward();
  await page.reload();
  await expect(heading).toHaveText("Lisbon");
  await expect(passport.getByText("0 / 10 stamps")).toBeVisible();

  await passport.getByRole("button", { name: "Previous destination" }).click();
  await expect(page).toHaveURL("/#passport/costa-rica");
});

test("Mission Control links open directly, close safely and follow Back and Forward", async ({ page }) => {
  await page.goto("/#mission-control");
  const dialog = page.getByRole("dialog", { name: "Mission Control" });
  await expect(dialog).toBeVisible();
  await page.reload();
  await expect(dialog.getByRole("button", { name: "Close Mission Control" })).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(page).toHaveURL("/#experience");
  const launch = experienceLaunch(page);
  await expect(launch).toBeFocused();
  await expect(launch).toBeInViewport();

  await launch.click();
  await expect(page).toHaveURL("/#mission-control");
  await page.goBack();
  await expect(dialog).toBeHidden();
  await expect(launch).toBeFocused();

  await page.goForward();
  await expect(dialog).toBeVisible();

  await dialog.getByRole("button", { name: "Close Mission Control" }).click();
  await expect(page).toHaveURL("/#experience");
  await expect(launch).toBeFocused();
});
