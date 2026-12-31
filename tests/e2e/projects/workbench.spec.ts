import { expect, openSite, selectProject, test } from "../../fixtures/site";

test("the Workbench can switch demos without downloading more scripts or styles", async ({ page }) => {
  await openSite(page);
  await page.route("**/_nuxt/**/*.{js,css}", (route) => route.abort());

  await expect(page.getByRole("region", { name: "NoradTrack orbit simulation" })).toBeVisible();

  await selectProject(page, "PiClock");
  await expect(page.getByRole("group", { name: "PiClock memory challenge" })).toBeVisible();
  await expect(page.locator(".clock svg")).toBeVisible();

  await selectProject(page, "CWRUded");
  await expect(page.getByRole("group", { name: "Campus occupancy simulator" })).toBeVisible();

  await selectProject(page, "Synchrony");
  await expect(page.getByRole("group", { name: "Synchrony sample player" })).toBeVisible();
});

test("Synchrony fetches audio only when selected and releases the player on exit", async ({ page }) => {
  const clips: string[] = [];

  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.startsWith("/music/")) clips.push(pathname);
  });

  await openSite(page);
  await selectProject(page, "PiClock");
  expect(clips).toHaveLength(0);

  await selectProject(page, "Synchrony");
  await expect(page.getByRole("button", { name: "Play Alpenglow" })).toBeEnabled();
  expect(clips).toHaveLength(1);

  await selectProject(page, "NoradTrack");
  await expect(page.locator("#projects audio")).toHaveCount(0);
});
