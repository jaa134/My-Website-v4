import { expect, test as base, type Page } from "@playwright/test";

export { expect };

export const test = base.extend({
  page: async ({ page }, use) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("response", (response) => {
      if (response.status() >= 400) errors.push(response.status() + " " + response.url());
    });

    await use(page);
    expect(errors, "Uncaught exceptions or failed responses").toEqual([]);
  },
});

export async function openSite(page: Page, motion = false) {
  await page.emulateMedia({ reducedMotion: motion ? "no-preference" : "reduce" });
  await page.goto("/");

  // Wait for the user's motion preference to be applied after hydration.
  if (motion) await expect(page.getByRole("button", { name: "Jump to Lookout" })).toBeVisible();
  else await expect(page.getByRole("button", { name: "Motion off" })).toBeAttached();
}

export async function selectProject(page: Page, name: string) {
  const choices = page.getByRole("group", { name: "Choose a project" });
  const choice = choices.getByRole("button", { name, exact: true });

  await choice.click();
  await expect(choice).toHaveAttribute("aria-pressed", "true");
}

export const experienceLaunch = (page: Page) =>
  page.locator("#experience").getByRole("button", { name: "Launch Mission Control" });

export async function expectPatch(page: Page, name: string) {
  await page.getByRole("button", { name: /Open achievements/ }).click();
  const dialog = page.getByRole("dialog", { name: /Trail patches/ });
  await expect(dialog.getByRole("listitem").filter({ hasText: name })).toContainText("Earned");
  await dialog.getByRole("button", { name: "Close achievements" }).click();
  await expect(dialog).toBeHidden();
}
