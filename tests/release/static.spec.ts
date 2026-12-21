import { readFile } from "node:fs/promises";
import { expect, test } from "../fixtures/site";

test("the browser receives the generated homepage and its Nuxt payload", async ({ page }) => {
  const [payload, home] = await Promise.all([
    page.waitForResponse((response) => new URL(response.url()).pathname === "/_payload.json"),
    page.goto("/"),
  ]);

  expect(home?.status()).toBe(200);
  expect(await home?.text()).toBe(await readFile(".output/public/index.html", "utf8"));
  expect(payload.status()).toBe(200);
  expect(await payload.text()).toBe(await readFile(".output/public/_payload.json", "utf8"));
});

test("a missing script returns the generated 404 page with HTTP 404", async ({ request }) => {
  const response = await request.get("/_nuxt/missing-release-asset.js");
  expect(response.status()).toBe(404);
  expect(await response.text()).toBe(await readFile(".output/public/404.html", "utf8"));
});
