import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, experienceLaunch, openSite, selectProject, test } from "../fixtures/site";

async function scan(page: Page, name: string, selector?: string) {
  const scan = new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]);
  if (selector) scan.include(selector);

  const { violations } = await scan.analyze();
  const findings = violations.flatMap(({ id, nodes }) =>
    nodes.map(({ target, failureSummary }) => ({ id, target, failureSummary })),
  );

  expect.soft(findings, name).toEqual([]);
}

// The globe separates neighboring pins after it measures its width during hydration.
async function waitForPassportPins(page: Page) {
  const pins = page.getByRole("button", { name: /^Visit (Rome|Split)$/ });
  await expect(pins).toHaveCount(2);

  const distance = () =>
    pins.evaluateAll(([first, second]) => {
      if (!first || !second) return 0;

      const a = first.getBoundingClientRect();
      const b = second.getBoundingClientRect();
      const dx = a.x + a.width / 2 - (b.x + b.width / 2);
      const dy = a.y + a.height / 2 - (b.y + b.height / 2);

      return Math.hypot(dx, dy);
    });

  await expect
    .poll(distance, { message: "Rome and Split touch targets should be 44px apart" })
    .toBeGreaterThanOrEqual(44);
}

test("the page and each project demo pass automated accessibility checks", async ({ page }) => {
  await openSite(page);
  await waitForPassportPins(page);

  await scan(page, "Portfolio and NoradTrack");

  for (const demo of ["PiClock", "Synchrony", "CWRUded"]) {
    await selectProject(page, demo);
    await scan(page, demo, "#projects");
  }
});

test("keyboard users can skip to Experience and close both dialogs", async ({ page }) => {
  await openSite(page);

  const skip = page.getByRole("link", { name: "Skip to work" });
  await skip.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#experience")).toBeFocused();

  const launch = experienceLaunch(page);
  await launch.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Mission Control" });
  await expect(dialog.getByRole("button", { name: "Enter eclipse" })).toBeVisible();
  await scan(page, "Mission Control", "dialog[open]");
  await page.keyboard.press("Escape");
  await expect(launch).toBeFocused();

  const shield = page.getByRole("button", { name: /Open achievements/ });
  await shield.press("Enter");
  await expect(page.getByRole("button", { name: "Close achievements" })).toBeFocused();
  await scan(page, "Trail patches", "dialog[open]");
  await page.keyboard.press("Escape");
  await expect(shield).toBeFocused();
});
