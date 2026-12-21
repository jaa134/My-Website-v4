import { expect, expectPatch, openSite, selectProject, test } from "../../fixtures/site";

test("PiClock repeats the same pattern after a mistake and rewards the solution", async ({ page }) => {
  await openSite(page);
  await selectProject(page, "PiClock");
  const game = page.getByRole("group", { name: "PiClock memory challenge" });
  const action = (name: string) => game.getByRole("button", { name, exact: true });

  for (const [name, count] of [
    ["Hard", 8],
    ["Medium", 5],
    ["Easy", 3],
  ] as const) {
    await action(name).click();
    await expect(game.getByText(count + " steps")).toBeVisible();
  }

  await action("Start").click();
  const status = game.getByRole("status");

  // Follow the live pattern announced to screen readers, including its random order.
  await expect(status).toHaveText(/Watch the pattern.*[1-4], [1-4], [1-4]/);
  const pattern = (await status.textContent())!.match(/[1-4]/g)!;
  expect(pattern).toHaveLength(3);
  await expect(status).toContainText("Your turn");

  await page.keyboard.press(pattern[0] === "1" ? "2" : "1");
  await expect(status).toContainText("Missed step 1");

  await action("Try again").click();
  await expect(status).toContainText(pattern.join(", "));
  await expect(status).toContainText("Your turn");

  for (const key of pattern) await page.keyboard.press(key);
  await expect(status).toContainText("Alarm off");
  await expect(page.locator(".clock .done-readout")).toHaveCSS("opacity", "1");
  await expectPatch(page, "Early Bird");
});
