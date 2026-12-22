import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { readRelease, verifyLive } from "./verify-live.mjs";

const live = process.argv.includes("--live");
const release = resolve(process.argv.slice(2).find((arg) => !arg.startsWith("--")) ?? ".output/public");
const read = (path) => readFileSync(join(release, path));

const site = "https://jacob-alspaw.com";
const manifest = "site.webmanifest";
const pdf = "/documents/Alspaw-Jacob-Resume.pdf";
const image = "/art/portfolio.jpg";

// Only the publisher can add the two public server rules to the verified artifact.
for (const entry of readdirSync(release, { recursive: true, withFileTypes: true })) {
  const path = relative(release, join(entry.parentPath, entry.name)).replaceAll("\\", "/");
  const serverRules = live && path === ".htaccess" && entry.isFile();

  assert(!entry.isSymbolicLink() && (serverRules || !entry.name.startsWith(".")), `Unsafe release path ${path}`);
  if (entry.isDirectory()) continue;

  const asset = /\.(?:html|js|css|json|webmanifest|svg|ico|png|jpg|webp|woff2|mp3|pdf|txt)$/;

  assert(
    entry.isFile() && (serverRules || asset.test(path)) && entry.name !== "package.json",
    `Unexpected release file ${path}`,
  );

  assert(statSync(join(release, path)).size, `Empty release file ${path}`);
}

readRelease(read, process.env.RELEASE_SOURCE);

const home = read("index.html").toString();
const build = home.match(/\/_payload\.json\?_b=[\w-]+/)?.[0];
const entry = home.match(/<script[^>]+src="(\/_nuxt\/[\w.-]+\.js)"/)?.[1];

assert.ok(build && entry, "The generated homepage needs a Nuxt build ID and entry script");
assert.ok(home.includes('href="' + pdf + '"') && home.includes(site + image), "Missing résumé or sharing metadata");

assert.ok(read("404.html").includes("Off trail"), "Missing illustrated 404 page");
assert.ok(read(pdf).toString("ascii", 0, 5) === "%PDF-", "Invalid résumé");
assert.ok(read(image).readUInt16BE() === 0xffd8, "Invalid sharing image");

for (const path of [entry, manifest, "_payload.json", "art/day.webp", "art/trail-sign.svg"]) {
  assert.ok(read(path).length, "Missing release asset " + path);
}

console.log("Static release verified.");

if (live) {
  await verifyLive({
    site: process.env.HOSTINGER_URL || "https://jacob-alspaw.com/",
    read,
    assets: [
      { path: manifest, types: ["application/manifest+json"] },
      { path: pdf, types: ["application/pdf"] },
      { path: image, types: ["image/jpeg"] },
      { path: entry, types: ["application/javascript", "text/javascript", "application/x-javascript"] },

      {
        path: "/missing/portfolio-release-check",
        status: 404,
        types: ["text/html"],
        validate(body) {
          assert(body.includes("Off trail"), "Missing illustrated 404");
        },
      },
    ],
  });
}
