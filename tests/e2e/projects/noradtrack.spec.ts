import { expect, expectPatch, openSite, selectProject, test } from "../../fixtures/site";

test("NoradTrack rotates, changes satellites, plays an orbit and keeps time across views", async ({ page }) => {
  await openSite(page);
  await selectProject(page, "NoradTrack");
  const demo = page.getByRole("region", { name: "NoradTrack orbit simulation" });

  const globe = demo.getByRole("img", { name: /ISS ground track/ });
  await globe.press("ArrowRight");
  await demo.getByRole("button", { name: /Recenter globe/ }).click();

  await demo.getByRole("button", { name: "Hubble" }).click();
  const time = demo.getByRole("slider", { name: "Hubble orbit time" });
  await demo.getByRole("button", { name: "Play Hubble orbit" }).click();
  await expect(time).not.toHaveValue("0");
  await demo.getByRole("button", { name: "Pause Hubble orbit" }).click();
  const paused = await time.inputValue();

  await demo.getByRole("button", { name: "Map" }).click();
  await expect(demo.locator(".map")).toBeVisible();
  await expect(time).toHaveValue(paused);

  await time.press("End");
  await expect(demo.getByRole("button", { name: "Replay Hubble orbit" })).toBeVisible();

  await demo.getByRole("button", { name: "Aqua" }).click();
  await expect(demo.getByRole("slider", { name: "Aqua orbit time" })).toHaveValue("0");
  await demo.getByRole("button", { name: "Globe" }).click();
  await expect(demo.getByRole("img", { name: /Aqua ground track/ })).toBeVisible();
  await expectPatch(page, "Satellite Operator");
});
