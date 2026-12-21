import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const root = process.argv[2] || ".output/public";
const site = "https://jacob-alspaw.com";
const manifest = "/site.webmanifest";
const pdf = "/documents/Alspaw-Jacob-Resume.pdf";
const image = "/art/portfolio.jpg";
const read = (path) => readFile(join(root, path));

const home = (await read("index.html")).toString();
const build = home.match(/\/_payload\.json\?_b=[\w-]+/)?.[0];
const entry = home.match(/<script[^>]+src="(\/_nuxt\/[\w.-]+\.js)"/)?.[1];

assert.ok(build && entry, "The generated homepage needs a Nuxt build ID and entry script");
assert.ok(home.includes('href="' + pdf + '"') && home.includes(site + image), "Missing résumé or sharing metadata");
assert.ok((await read("404.html")).includes("Off trail"), "Missing illustrated 404 page");
assert.ok((await read(pdf)).toString("ascii", 0, 5) === "%PDF-", "Invalid résumé");
assert.ok((await read(image)).readUInt16BE() === 0xffd8, "Invalid sharing image");

for (const path of [entry, manifest, "_payload.json", "art/day.webp", "art/trail-sign.svg"]) {
  assert.ok((await read(path)).length, "Missing release asset " + path);
}

console.log("Static release verified.");

async function download(path, type, status = 200, alternatives = []) {
  const response = await fetch(site + path, {
    cache: "no-store",
    headers: { Accept: type },
    signal: AbortSignal.timeout(15000),
  });

  assert.equal(response.status, status, path + " returned HTTP " + response.status);
  const mime = response.headers.get("content-type")?.split(";")[0];
  assert.ok(mime === type || alternatives.includes(mime), path + " returned " + mime);
  return Buffer.from(await response.arrayBuffer());
}

async function verifyLive() {
  const page = (await download("/", "text/html")).toString();
  assert.ok(page.includes(build) && page.includes(entry), "The public homepage belongs to a different build");

  for (const [path, type] of [
    [manifest, "application/manifest+json"],
    [pdf, "application/pdf"],
    [image, "image/jpeg"],
  ]) {
    assert.ok((await download(path, type)).equals(await read(path)), path + " differs from the release");
  }

  const javascript = await download(entry, "application/javascript", 200, [
    "text/javascript",
    "application/x-javascript",
  ]);
  assert.ok(javascript.equals(await read(entry)), "The public JavaScript differs from the release");

  const missing = await download("/missing/portfolio-release-check", "text/html", 404);
  assert.ok(missing.includes("Off trail"), "Hostinger did not serve the illustrated 404");
}

if (process.argv.includes("--live")) {
  // Hostinger pulls the branch asynchronously after GitHub accepts the push.
  const deadline = Date.now() + 180_000;

  for (;;) {
    try {
      await verifyLive();
      console.log("Public homepage, manifest, JavaScript, résumé, sharing image and 404 verified.");
      break;
    } catch (error) {
      if (Date.now() >= deadline) throw error;
      console.warn(error.message, "Retrying in 10 seconds.");
      await delay(10000);
    }
  }
}
