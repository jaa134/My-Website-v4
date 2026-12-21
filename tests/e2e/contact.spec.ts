import { expect, openSite, test } from "../fixtures/site";

test("contact links and clipboard feedback cover success and permission denial", async ({ page }) => {
  await openSite(page);
  const footer = page.getByRole("contentinfo");
  const address = footer.getByRole("link", { name: /@/ });
  await expect(address).toHaveAttribute("href", "mailto:dev@jacob-alspaw.com");

  for (const [name, domain] of [
    ["GitHub", "github.com"],
    ["LinkedIn", "www.linkedin.com"],
    ["Instagram", "www.instagram.com"],
  ]) {
    const link = footer.getByRole("link", { name: new RegExp(name) });
    expect(new URL((await link.getAttribute("href"))!).host).toBe(domain);
    await expect(link).toHaveAttribute("rel", "noopener");
  }

  // Stub only the OS boundary so the test never reads or changes a real clipboard.
  await page.evaluate(() => {
    let copied = "";
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) => {
          if (copied) throw new DOMException("Permission denied", "NotAllowedError");
          copied = text;
        },
        readText: async () => copied,
      },
    });
  });

  await footer.getByRole("button", { name: "Copy email" }).click();
  await expect(footer.getByText("Copied ✓")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await address.textContent());

  await footer.getByRole("button", { name: /Copied/ }).click();
  await expect(footer.getByText("Select the address to copy")).toBeVisible();
  await expect(footer.getByRole("button", { name: "Copy email" })).toBeVisible();
});

test("reduced motion skips the scroll journey and the footer choice survives reload", async ({ page }) => {
  await openSite(page);
  await expect(page.locator(".steps")).toHaveCount(0);

  await page.getByRole("button", { name: "Motion off" }).click();
  await expect(page.getByRole("button", { name: "Jump to Orbit" })).toBeAttached();

  await page.reload();
  await expect(page.getByRole("button", { name: "Jump to Orbit" })).toBeAttached();

  await page.getByRole("button", { name: "Motion on" }).click();
  await expect(page.locator(".steps")).toHaveCount(0);

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await expect(page.getByRole("button", { name: "Motion off" })).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".steps")).toHaveCount(0);
});
