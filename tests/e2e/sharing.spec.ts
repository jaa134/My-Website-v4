import { expect, test } from "@playwright/test";

// Link preview crawlers and visitors opening a broken link need the server-rendered HTML.
test.use({ javaScriptEnabled: false });

test("the homepage advertises a public sharing image and local icons", async ({ page }) => {
  await page.goto("/");
  const preview = page.locator('meta[property="og:image"]');
  await expect(preview).toHaveAttribute("content", /^https:\/\/jacob-alspaw\.com\/.+\.jpg$/);
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute("content", /Jacob Alspaw/);

  // Resolve the public URL against the test server so CI never contacts the live site.
  const image = new URL((await preview.getAttribute("content"))!);
  const response = await page.request.get(image.pathname);
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("image/jpeg");

  for (const size of [16, 32, 48, 96, 180]) {
    const rel = size === 180 ? "apple-touch-icon" : "icon";
    const link = page.locator(`link[rel="${rel}"][sizes="${size}x${size}"]`);
    await expect(link).toHaveAttribute("href", /^\/.+\.png$/);
    const icon = await page.request.get((await link.getAttribute("href"))!);
    expect(icon.ok()).toBe(true);
    const png = await icon.body();
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([size, size]);
  }
});

test("a missing path returns the illustrated 404 and a working route home", async ({ page }) => {
  const [sign, response] = await Promise.all([
    page.waitForResponse("**/art/trail-sign.svg"),
    page.goto("/missing/trail?from=share"),
  ]);
  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle(/404/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  await expect(page.getByRole("heading", { name: /off trail/i })).toBeVisible();
  expect(sign.ok()).toBe(true);
  await expect(page.locator('img[src="/art/trail-sign.svg"]')).toBeVisible();
  await page.getByRole("link", { name: "Back to the lookout" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/Jacob/i);
});
