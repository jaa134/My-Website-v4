import { expect, expectPatch, openSite, test } from "../fixtures/site";

test("hidden patches persist, do not duplicate and appear in the collection", async ({ page }) => {
  await openSite(page);

  const goat = page.getByRole("button", { name: "Mountain goat" });
  await goat.click();
  await goat.click();
  await expect(goat).toHaveAttribute("aria-pressed", "true");
  await expectPatch(page, "Summiteer");

  const dance = page.getByRole("button", { name: "dance-off at a rodeo" });
  await dance.click();
  await expect(dance).toHaveAttribute("aria-expanded", "true");
  await expectPatch(page, "Rodeo Champion");

  await page.reload();
  const shield = page.getByRole("button", { name: "Open achievements, 2/9 earned" });
  await shield.click();
  const collection = page.getByRole("dialog", { name: /Trail patches/ });
  await expect(collection.getByRole("listitem")).toHaveCount(9);
  await expect(collection.getByText("Earned", { exact: true })).toHaveCount(2);

  await page.keyboard.press("Escape");
  await expect(shield).toBeFocused();
});

test("a visitor who blocks storage can still earn patches for this visit", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get: () => {
        throw new DOMException("Blocked", "SecurityError");
      },
    }),
  );

  await openSite(page);
  await page.getByRole("button", { name: "Mountain goat" }).click();
  await page.getByRole("button", { name: "Open achievements, 1/9 earned" }).click();
  await expect(page.getByText(/Saved for this visit/)).toBeVisible();
});

test("a returning visitor can finish the collection and keep all nine patches", async ({ page }) => {
  await openSite(page);

  // Start one patch short. The individual tests earn every patch from scratch.
  await page.evaluate(() =>
    localStorage.setItem(
      "ja-expedition-v1",
      JSON.stringify({
        earned: ["flight", "orbit", "alarm", "music", "campus", "travel", "shutterbug", "rodeo"],
        stamps: ["chobe", "rome", "whistler", "lisbon", "split"],
        photos: ["grandTetons", "capeTown", "swimming", "elPotreroChico", "running", "skiing"],
      }),
    ),
  );

  await page.reload();
  await expect(page.getByRole("button", { name: "Open achievements, 8/9 earned" })).toBeVisible();

  await page.getByRole("button", { name: "Mountain goat" }).click();
  await page.getByRole("button", { name: /Collection complete.*Summiteer/ }).click();
  await expect(page.getByRole("dialog").getByText("Collection complete")).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "Open achievements, 9/9 earned" }).click();
  await expect(page.getByRole("dialog").getByText("Earned", { exact: true })).toHaveCount(9);
});
