import { expect, expectPatch, openSite, selectProject, test } from "../../fixtures/site";

test("Synchrony plays a local clip, switches tracks, pauses and seeks", async ({ page }) => {
  await openSite(page);
  await selectProject(page, "Synchrony");
  const player = page.getByRole("group", { name: "Synchrony sample player" });
  const action = (name: string) => player.getByRole("button", { name });

  await action("Play Alpenglow").click();
  await expect(action("Pause Alpenglow")).toBeVisible();
  await expect
    .poll(() => player.locator("audio").evaluate((audio: HTMLAudioElement) => audio.currentTime))
    .toBeGreaterThan(0);

  await action("Next track").click();
  await action("Pause Night pass").click();
  await expect(action("Play Night pass")).toBeVisible();

  const seek = player.getByRole("slider");
  await seek.click();
  await expect
    .poll(() => player.locator("audio").evaluate((audio: HTMLAudioElement) => audio.currentTime))
    .toBeGreaterThan(5);

  await action("Previous track").click();
  await expect(action("Play Alpenglow")).toBeVisible();
  await expectPatch(page, "On Air");
});
