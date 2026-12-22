import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

// Use an isolated bare remote and the actual publisher, including the generated .htaccess.
function checkout(t) {
  const dir = mkdtempSync(join(tmpdir(), "portfolio-release-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));

  const remote = join(dir, "remote.git");
  const cwd = join(dir, "source");
  const output = join(dir, "outputs");

  const env = {
    PATH: process.env.PATH,
    HOME: dir,
    GIT_AUTHOR_NAME: "Test",
    GIT_AUTHOR_EMAIL: "test@example.com",
    GIT_COMMITTER_NAME: "Test",
    GIT_COMMITTER_EMAIL: "test@example.com",
    GITHUB_OUTPUT: output,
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
  cpSync("hosting", join(cwd, "hosting"), { recursive: true });
  writeFileSync(join(cwd, ".gitignore"), ".output/\n");
  git("add", ".");
  git("commit", "-qm", "Source");
  git("push", "-q", "origin", "HEAD:main");

  const release = join(cwd, ".output/public");

  const files = {
    "release.json": JSON.stringify({ commit: git("rev-parse", "HEAD"), builtAt: new Date().toISOString() }),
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

  const publish = (sha = git("rev-parse", "HEAD")) => {
    rmSync(output, { force: true });

    return spawnSync("bash", ["hosting/publish-production.sh"], {
      cwd,
      env: { ...env, GITHUB_SHA: sha },
      encoding: "utf8",
      timeout: 15000,
    });
  };

  const production = (...args) => git("--git-dir", remote, ...args, "production");
  const head = () => production("rev-parse");

  return { git, publish, production, head, release, files, output };
}

test("a release adds only the 404 and manifest rules and preserves history and the source checkout", (t) => {
  const { git, publish, production, head, files, output } = checkout(t);
  const previous = head();
  const source = git("rev-parse", "HEAD");

  const result = publish();

  assert.equal(result.status, 0, result.stderr);
  assert.equal(readFileSync(output, "utf8").trim(), "production_sha=" + head());
  assert.deepEqual(production("ls-tree", "-r", "--name-only").split("\n"), [".htaccess", ...Object.keys(files)].sort());
  assert.equal(
    git("show", head() + ":.htaccess"),
    "ErrorDocument 404 /404.html\nAddType application/manifest+json webmanifest",
  );
  assert.equal(production("log", "-1", "--format=%P"), previous);
  assert.ok(production("log", "-1", "--format=%B").includes(source));

  const published = head();

  assert.equal(publish().status, 0);
  assert.equal(readFileSync(output, "utf8").trim(), "production_sha=" + published);
  assert.equal(head(), published);
  assert.equal(git("status", "--porcelain"), "");
  assert.equal(git("rev-parse", "HEAD"), source);
});

test("a mismatched checkout or outdated main cannot publish", (t) => {
  const { git, publish, head } = checkout(t);
  const previous = head();

  assert.match(publish("wrong").stderr, /differs from the tested commit/);

  git("commit", "-qm", "Newer source", "--allow-empty");
  git("push", "-q", "origin", "HEAD:main");
  git("checkout", "-q", "--detach", "HEAD~");

  const result = publish();

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /newer commit/);
  assert.equal(head(), previous);
});

test("invalid assets, host configuration and symlinks never reach production", (t) => {
  const { publish, head, release } = checkout(t);
  const previous = head();

  const empty = join(release, "empty.svg");
  writeFileSync(empty, "");
  assert.match(publish().stderr, /Empty release file/);
  rmSync(empty);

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

test("the publisher refuses a different build even when the checkout is current", (t) => {
  const { publish, release } = checkout(t);
  const other = { commit: "a".repeat(40), builtAt: new Date().toISOString() };

  writeFileSync(join(release, "release.json"), JSON.stringify(other));

  const result = publish();

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /different source commit/);
});
