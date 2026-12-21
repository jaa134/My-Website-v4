import { expect, expectPatch, openSite, selectProject, test } from "../../fixtures/site";

test("CWRUded updates the selected building and interpolates half-hour samples", async ({ page }) => {
  await openSite(page);
  await selectProject(page, "CWRUded");
  const campus = page.getByRole("group", { name: "Campus occupancy simulator" });
  await expect(campus.getByText(/92% full/)).toBeVisible();

  await campus.getByRole("button", { name: /Library/ }).click();
  await expect(campus.getByText(/59% full/)).toBeVisible();
  await campus.getByRole("button", { name: "Noon" }).click();
  await expect(campus.getByText(/64% full/)).toBeVisible();

  const hour = campus.getByRole("slider");
  await hour.press("ArrowRight");
  await expect(hour).toHaveAttribute("aria-valuetext", "12:30 PM");
  await expect(campus.getByText(/69% full/)).toBeVisible();

  await hour.press("Home");
  await expect(campus.getByText("5% full", { exact: true })).toBeVisible();
  await expectPatch(page, "Quiet Hours");
});
