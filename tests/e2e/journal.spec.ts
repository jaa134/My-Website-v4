import { expect, expectPatch, openSite, test } from "../fixtures/site";

test("milestones, swipe and keyboard navigation count distinct Field Notes photos", async ({ page, hasTouch }) => {
  await openSite(page);
  const album = page.getByRole("region", { name: "Adventure photos" });
  const photo = album.getByRole("img");
  await expect(photo).toHaveAttribute("src", "/photos/grandTetons.webp");

  const next = album.getByRole("button", { name: "Next photo" });
  await next.click();
  await expect(photo).toHaveAttribute("src", "/photos/capeTown.webp");
  await next.press("ArrowRight");
  await expect(photo).toHaveAttribute("src", "/photos/swimming.webp");

  if (hasTouch) {
    const figure = album.locator("figure");
    await figure.dispatchEvent("touchstart", { touches: [{ identifier: 0, clientX: 190, clientY: 120 }] });
    await figure.dispatchEvent("touchend", { changedTouches: [{ identifier: 0, clientX: 40, clientY: 120 }] });
  } else {
    await next.press("ArrowRight");
  }
  await expect(photo).toHaveAttribute("src", "/photos/elPotreroChico.webp");

  for (const [name, id] of [
    ["17:50", "running"],
    ["600,000+ ft", "skiing"],
    ["Grand Teton", "grandTetons"],
    ["10,000+ miles", "swimming"],
  ]) {
    const milestone = page.getByRole("group", { name: /My milestones/ }).getByText(name, { exact: true });
    await milestone.click();
    await expect(photo).toHaveAttribute("src", "/photos/" + id + ".webp");
  }

  await expectPatch(page, "Shutterbug");
});
