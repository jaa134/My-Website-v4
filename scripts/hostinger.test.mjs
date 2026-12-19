import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

function configure(t, input) {
  const dir = mkdtempSync(join(tmpdir(), "hostinger-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const source = join(dir, "current");
  const target = join(dir, "next");
  if (input !== undefined) writeFileSync(source, input);
  const script = fileURLToPath(new URL("./hostinger-config.mjs", import.meta.url));
  const result = spawnSync(process.execPath, [script, source, target], { encoding: "utf8" });
  if (result.status !== 0) throw new Error(result.stderr);
  return readFileSync(target, "utf8");
}

test("the Hostinger 404 handler is idempotent and preserves existing directives", (t) => {
  const handler = "ErrorDocument 404 /404.html\n";
  assert.equal(configure(t), handler);
  const custom = "Options -Indexes\n\n" + handler;
  assert.equal(configure(t, custom), custom);
});

test("a conflicting Hostinger rule stops the release", (t) => {
  assert.throws(() => configure(t, "RewriteRule ^.*$ /index.html [L]"), /unknown rewrite/);
  assert.throws(() => configure(t, "ErrorDocument 404 /custom.php"), /custom 404/);
});
