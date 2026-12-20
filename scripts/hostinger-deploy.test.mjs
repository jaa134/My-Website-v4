import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("./hostinger.sh", import.meta.url));

// Exercise the actual release script in a temporary directory with no network or real delays.
function deploy(t, { mode = "publish", errors = [], fail = "" } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "hostinger-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  function stub(name, body) {
    writeFileSync(join(dir, name), "#!/bin/bash\nset -eu\n" + body, { mode: 0o700 });
  }
  writeFileSync(join(dir, "errors"), errors.join("\n"));
  stub("sleep", 'echo "sleep $1" >> calls');
  stub(
    "ssh",
    `
    case "$3" in
      -MNf)
        cp "$2" config
        echo connect >> calls
        error=$(sed -n "$(grep -c '^connect$' calls)p" errors)
        if [[ -n "$error" ]]; then
          echo "private-user@private-host $error" >&2
          exit 255
        fi ;;
      -O) echo disconnect >> calls ;;
      portfolio)
        case "$4" in
          *"command -v rsync"*) echo validate >> calls ;;
          *"mkdir"*) echo backup >> calls ;;
          *"rsync -rc"*) echo restore >> calls ;;
          *) exit 99 ;;
        esac
        if [[ "$FAIL" == validate ]]; then exit 1; fi ;;
      *) exit 99 ;;
    esac
  `,
  );
  stub(
    "rsync",
    `
    case "$*" in
      *--include*) step=download ;;
      *--dry-run*) step=preview ;;
      *--exclude=/index.html*) step=assets ;;
      *public/index.html*) step=homepage ;;
      *) exit 99 ;;
    esac
    echo "$step" >> calls
    if [[ "$FAIL" == "$step" ]]; then exit 23; fi
  `,
  );
  stub(
    "node",
    `
    echo "$1" >> calls
    if [[ "$FAIL" == "$1" ]]; then exit 1; fi
  `,
  );

  const result = spawnSync("bash", [script, mode], {
    cwd: dir,
    encoding: "utf8",
    timeout: 10000,
    env: {
      PATH: dir + ":/usr/bin:/bin",
      TMPDIR: dir,
      HOSTINGER_HOST: "private-host",
      HOSTINGER_USER: "private-user",
      HOSTINGER_PORT: "65002",
      HOSTINGER_KEY: "fake-key",
      HOSTINGER_KNOWN_HOSTS: "fake-fingerprint",
      GITHUB_RUN_ID: "42",
      GITHUB_RUN_ATTEMPT: "1",
      FAIL: fail,
    },
  });
  if (result.error) throw result.error;
  const output = result.stdout + result.stderr;
  assert.doesNotMatch(output, /private-host|private-user|fake-key|fake-fingerprint/);
  assert.ok(!readdirSync(dir, { withFileTypes: true }).some((file) => file.isDirectory()), "SSH files were removed");
  const config = readFileSync(join(dir, "config"), "utf8");
  assert.match(config, /ConnectTimeout 45\n/);
  assert.match(config, /StrictHostKeyChecking yes\n/);
  const calls = readFileSync(join(dir, "calls"), "utf8").trim().split("\n");
  return { status: result.status, output, calls };
}

const timeout = "Connection timed out";
const retries = ["connect", "sleep 10", "connect", "sleep 20", "connect"];
const preview = ["validate", "download", "scripts/hostinger-config.mjs", "preview"];

test("SSH retries temporary failures before the read-only preview", (t) => {
  const run = deploy(t, { mode: "check-connection", errors: [timeout, "Connection reset by peer"] });
  assert.equal(run.status, 0, run.output);
  assert.deepEqual(run.calls, [...retries, ...preview]);
  assert.match(run.output, /SSH authentication succeeded/);
});

test("three timeouts stop before any remote command or upload", (t) => {
  const run = deploy(t, { errors: [timeout, timeout, timeout] });
  assert.equal(run.status, 255);
  assert.deepEqual(run.calls, retries);
  assert.match(run.output, /::error::SSH connection timed out after 3 attempts/);
});

test("authentication, server identity and unknown failures stop immediately", (t) => {
  for (const [error, message] of [
    ["Permission denied (publickey).", /authentication failed/],
    ["Host key verification failed.", /host key verification failed/],
    ["Unknown SSH error", /SSH setup failed/],
  ]) {
    const run = deploy(t, { errors: [error] });
    assert.equal(run.status, 255);
    assert.deepEqual(run.calls, ["connect"]);
    assert.match(run.output, message);
  }
});

test("a failed remote check stops before creating a backup", (t) => {
  const run = deploy(t, { fail: "validate" });
  assert.equal(run.status, 1);
  assert.deepEqual(run.calls, ["connect", "validate"]);
  assert.match(run.output, /remote directory and rsync checks/);
});

test("a recovered connection publishes each file group once and verifies the site", (t) => {
  const run = deploy(t, { errors: ["Connection refused"] });
  assert.equal(run.status, 0, run.output);
  assert.deepEqual(run.calls, [
    "connect",
    "sleep 10",
    "connect",
    ...preview,
    "backup",
    "assets",
    "homepage",
    "scripts/verify-release.mjs",
  ]);
});

test("upload and verification failures identify the stage and restore once without replaying writes", (t) => {
  for (const [fail, stage] of [
    ["assets", "asset upload"],
    ["homepage", "homepage upload"],
    ["scripts/verify-release.mjs", "live site verification"],
  ]) {
    const run = deploy(t, { fail });
    assert.equal(run.status, fail === "scripts/verify-release.mjs" ? 1 : 23);
    assert.ok(run.output.includes("failed during " + stage));
    const writes = ["assets", "homepage", "scripts/verify-release.mjs"];
    assert.deepEqual(run.calls, [
      "connect",
      ...preview,
      "backup",
      ...writes.slice(0, writes.indexOf(fail) + 1),
      "restore",
    ]);
  }
});
