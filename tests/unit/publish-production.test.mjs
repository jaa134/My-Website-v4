import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const publisher = fileURLToPath(new URL("../../scripts/publish-production.sh", import.meta.url));

function checkout(t) {
  const dir = mkdtempSync(join(tmpdir(), "portfolio-release-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));

  const remote = join(dir, "remote.git");
  const cwd = join(dir, "source");
  const env = {
    ...process.env,
    GIT_AUTHOR_NAME: "Test",
    GIT_AUTHOR_EMAIL: "test@example.com",
    GIT_COMMITTER_NAME: "Test",
    GIT_COMMITTER_EMAIL: "test@example.com",
    GIT_CONFIG_GLOBAL: "/dev/null",
  };

  const git = (...args) => execFileSync("git", args, { cwd, env, encoding: "utf8" }).trim();

  mkdirSync(cwd);
  git("init", "-q", "--bare", "-b", "main", remote);
  git("init", "-q", "-b", "main");
  git("remote", "add", "origin", "file://" + remote);

  writeFileSync(join(cwd, "old.js"), "previous release");
  git("add", "old.js");
  git("commit", "-qm", "Previous release");
  git("push", "-q", "origin", "HEAD:production");

  git("switch", "-q", "--orphan", "source");
  mkdirSync(join(cwd, "scripts"));
  cpSync(new URL("../../scripts/verify-release.mjs", import.meta.url), join(cwd, "scripts/verify-release.mjs"));
  writeFileSync(join(cwd, ".gitignore"), ".output/\n");
  git("add", ".");
  git("commit", "-qm", "Source");
  git("push", "-q", "origin", "HEAD:main");

  const release = join(cwd, ".output/public");
  const files = {
    "index.html":
      '<script src="/_nuxt/app.js"></script>/_payload.json?_b=build <a href="/documents/Alspaw-Jacob-Resume.pdf"> https://jacob-alspaw.com/art/portfolio.jpg',
    "_nuxt/app.js": "window.loaded = true",
    "_payload.json": "{}",
    "site.webmanifest": "{}",
    "404.html": "Off trail",
    "art/day.webp": "art",
    "art/trail-sign.svg": "<svg/>",
    "art/portfolio.jpg": Buffer.from([255, 216]),
    "documents/Alspaw-Jacob-Resume.pdf": "%PDF-",
  };

  for (const [name, data] of Object.entries(files)) {
    mkdirSync(join(release, name, ".."), { recursive: true });
    writeFileSync(join(release, name), data);
  }

  const publish = () =>
    spawnSync("bash", [publisher], { cwd, env: { ...env, GITHUB_SHA: git("rev-parse", "HEAD") }, encoding: "utf8" });
  const production = (...args) => git("--git-dir", remote, ...args, "production");
  const head = () => production("rev-parse");

  return { git, publish, production, head, release, files };
}

test("a release adds only the 404 and manifest rules and preserves history and the source checkout", (t) => {
  const { git, publish, production, head, files } = checkout(t);
  const previous = head();
  const source = git("rev-parse", "HEAD");

  const result = publish();
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(production("ls-tree", "-r", "--name-only").split("\n"), [".htaccess", ...Object.keys(files)].sort());
  assert.equal(
    git("show", head() + ":.htaccess"),
    "ErrorDocument 404 /404.html\nAddType application/manifest+json webmanifest",
  );
  assert.equal(production("log", "-1", "--format=%P"), previous);
  assert.ok(production("log", "-1", "--format=%B").includes(source));

  const published = head();
  assert.equal(publish().status, 0);
  assert.equal(head(), published);
  assert.equal(git("status", "--porcelain"), "");
  assert.equal(git("rev-parse", "HEAD"), source);
});

test("an outdated source commit cannot replace a production release", (t) => {
  const { git, publish, head } = checkout(t);
  const previous = head();

  git("commit", "-qm", "Newer source", "--allow-empty");
  git("push", "-q", "origin", "HEAD:main");
  git("checkout", "-q", "--detach", "HEAD~");

  const result = publish();
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /newer commit/);
  assert.equal(head(), previous);
});

test("a release with host configuration, symlinks or missing assets never reaches production", (t) => {
  const { publish, head, release } = checkout(t);
  const previous = head();

  const config = join(release, ".htaccess");
  writeFileSync(config, "Server configuration");
  assert.notEqual(publish().status, 0);
  rmSync(config);

  const link = join(release, "link");
  symlinkSync("../..", link);
  assert.notEqual(publish().status, 0);
  rmSync(link);

  rmSync(join(release, "_nuxt/app.js"));
  assert.notEqual(publish().status, 0);
  assert.equal(head(), previous);
});
