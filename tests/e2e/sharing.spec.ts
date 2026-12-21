import { expect, test, type APIRequestContext } from "@playwright/test";

// Link preview crawlers and visitors opening a broken link need the server-rendered HTML.
test.use({ javaScriptEnabled: false });

async function expectPng(request: APIRequestContext, path: string, size: number) {
  expect(path).toMatch(/^\/[^/].*\.png$/);
  const icon = await request.get(path);
  expect(icon.ok()).toBe(true);
  expect(icon.headers()["content-type"]).toContain("image/png");

  const png = await icon.body();
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([size, size]);
}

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
    await expectPng(page.request, (await link.getAttribute("href"))!, size);
  }
});

test("the web manifest launches the portfolio and provides home screen icons", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/site.webmanifest");

  const response = await page.request.get("/site.webmanifest");
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("application/manifest+json");

  const manifest = await response.json();
  expect(manifest).toMatchObject({
    name: expect.stringContaining("Jacob Alspaw"),
    short_name: "Jacob Alspaw",
    id: "/",
    scope: "/",
    start_url: "/",
    display: "standalone",
    theme_color: await page.locator('meta[name="theme-color"]').getAttribute("content"),
  });

  for (const [size, purpose] of [
    [192, "any"],
    [512, "any"],
    [512, "maskable"],
  ] as const) {
    const sizes = `${size}x${size}`;
    const icon = manifest.icons.find(
      (item: { sizes: string; purpose: string }) => item.sizes === sizes && item.purpose === purpose,
    );
    expect(icon).toMatchObject({ type: "image/png" });
    await expectPng(page.request, icon.src, size);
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
