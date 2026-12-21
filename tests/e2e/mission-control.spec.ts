import { expect, expectPatch, experienceLaunch, openSite, test } from "../fixtures/site";

test("reject a risky shutdown, recover power, replay and return to Experience", async ({ page }) => {
  await openSite(page);
  const launch = experienceLaunch(page);
  await launch.evaluate((el) => el.scrollIntoView({ block: "center" }));
  const start = await page.evaluate(() => scrollY);

  await launch.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Mission Control" });
  const action = (name: string) => dialog.getByRole("button", { name, exact: true });
  await expect(dialog.getByRole("heading", { name: "You’re on shift." })).toBeVisible();
  await expect(action("Close Mission Control")).toBeFocused();

  const switcher = dialog.getByRole("group", { name: "Console panels" });
  if (await switcher.isVisible()) {
    for (const panel of ["Systems", "Command", "Telemetry"]) {
      const button = switcher.getByRole("button", { name: panel });
      await button.click();
      await expect(button).toHaveAttribute("aria-pressed", "true");
    }
  }

  await action("Enter eclipse").click();
  await expect(dialog.getByText("−98 W")).toBeVisible();
  await action("Investigate").click();
  const systems = dialog.getByRole("region", { name: "Spacecraft systems" });
  await expect(systems).toBeFocused();

  await systems.getByRole("button", { name: /Radio/ }).click();
  await expect(dialog.getByRole("region", { name: "Command" })).toBeFocused();
  await expect(dialog.getByRole("status")).toContainText("86 W");
  await action("Send command").click();
  await expect(dialog.getByText("Command blocked", { exact: true })).toBeVisible();

  await action("Try again").click();
  await systems.getByRole("button", { name: /Imaging camera/ }).click();
  await expect(dialog.getByRole("status")).toContainText("34 W");
  await action("Send command").click();
  await expect(dialog.getByText("Power stabilized")).toBeVisible();
  await expect(dialog.getByText("Flight Director")).toBeVisible();

  await dialog.getByText("Mission log").click();
  await expect(dialog.getByRole("listitem").first()).toContainText("34 W");

  await action("Replay").click();
  await expect(action("Enter eclipse")).toBeVisible();
  await action("Enter eclipse").click();
  await action("Investigate").click();
  await systems.getByRole("button", { name: /Imaging camera/ }).click();
  await action("Send command").click();
  await expect(dialog.getByText(/Patch collected/)).toBeVisible();

  await action("Return to site").click();
  await expect(dialog).toBeHidden();
  await expect(launch).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(start);
  await expectPatch(page, "Flight Director");

  await page.reload();
  await expect(page.getByRole("button", { name: "Open achievements, 1/9 earned" })).toBeVisible();
});
