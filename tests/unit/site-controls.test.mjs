import assert from "node:assert/strict";
import test from "node:test";
import { useClipboard } from "../../app/composables/useClipboard.ts";
import { useMotion } from "../../app/composables/useMotion.ts";
import { mountComposable } from "./mount-composable.mjs";

function mockBrowserApi(t, name, value) {
  const original = Object.getOwnPropertyDescriptor(globalThis, name);
  Object.defineProperty(globalThis, name, { value, configurable: true });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, name, original);
    else delete globalThis[name];
  });
}

test("motion follows the device until the visitor saves a preference", (t) => {
  const media = Object.assign(new EventTarget(), { matches: true });
  mockBrowserApi(t, "matchMedia", () => media);

  const storage = new Map();
  mockBrowserApi(t, "localStorage", {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
  });

  const { result, close } = mountComposable(t, useMotion);
  assert.equal(result.ready.value, true);
  assert.equal(result.motion.value, false);

  media.dispatchEvent(Object.assign(new Event("change"), { matches: false }));
  assert.equal(result.motion.value, true);

  result.toggleMotion();
  assert.equal(storage.get("portfolio-motion"), "false");
  media.matches = false;
  media.dispatchEvent(Object.assign(new Event("change"), { matches: false }));
  assert.equal(result.motion.value, false);

  close();
  const next = mountComposable(t, useMotion);
  assert.equal(next.result.motion.value, false);

  storage.clear();
  media.dispatchEvent(Object.assign(new Event("change"), { matches: false }));
  assert.equal(next.result.motion.value, true);
  assert.equal(result.motion.value, false);
});

test("motion still toggles when storage is blocked", (t) => {
  mockBrowserApi(t, "matchMedia", () => Object.assign(new EventTarget(), { matches: true }));
  const blocked = () => {
    throw new Error("Storage unavailable");
  };
  mockBrowserApi(t, "localStorage", { getItem: blocked, setItem: blocked });

  const { result } = mountComposable(t, useMotion);
  assert.equal(result.motion.value, false);
  result.toggleMotion();
  assert.equal(result.motion.value, true);
});

test("clipboard feedback resets three seconds after the latest success or failure", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const clipboard = { writeText: t.mock.fn() };
  mockBrowserApi(t, "navigator", { clipboard });
  const { result } = mountComposable(t, useClipboard);

  await result.copy("contact@example.com");
  assert.deepEqual(clipboard.writeText.mock.calls[0].arguments, ["contact@example.com"]);
  assert.equal(result.status.value, "copied");

  t.mock.timers.tick(2000);
  clipboard.writeText = () => Promise.reject(new Error("Denied"));
  await result.copy("contact@example.com");
  t.mock.timers.tick(2999);
  assert.equal(result.status.value, "failed");

  t.mock.timers.tick(1);
  assert.equal(result.status.value, "idle");
});

test("clipboard responses after unmount cannot change the feedback", async (t) => {
  const pending = Promise.withResolvers();
  mockBrowserApi(t, "navigator", { clipboard: { writeText: () => pending.promise } });
  const { result, close } = mountComposable(t, useClipboard);

  const copying = result.copy("contact@example.com");
  close();
  pending.resolve();
  await copying;
  assert.equal(result.status.value, "idle");
});
