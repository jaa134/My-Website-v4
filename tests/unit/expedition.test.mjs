import assert from "node:assert/strict";
import test from "node:test";
import { restoreProgress } from "../../app/composables/useExpedition.ts";
import { patches } from "../../app/data/patches.ts";
import { projects } from "../../app/data/projects.ts";
import { trips } from "../../app/data/trips.ts";

test("saved collections discard duplicate and retired IDs without dropping valid items", () => {
  const progress = restoreProgress({
    earned: ["flight", "old", "flight", null, "goat"],
    stamps: ["rome", "rome", {}, "unknown", "chobe"],
    photos: ["skiing", "running", "skiing", 1, "old"],
  });

  assert.deepEqual(progress, {
    earned: ["flight", "goat"],
    stamps: ["rome", "chobe"],
    photos: ["skiing", "running"],
  });

  assert.deepEqual(restoreProgress(JSON.parse(JSON.stringify(progress))), progress);
});

test("older saves and malformed fields cannot erase unrelated progress", () => {
  assert.deepEqual(restoreProgress({ earned: ["music"], stamps: ["rome"] }), {
    earned: ["music"],
    stamps: ["rome"],
    photos: [],
  });

  assert.deepEqual(restoreProgress({ earned: 7, stamps: ["rome"], photos: "running" }), {
    earned: [],
    stamps: ["rome"],
    photos: [],
  });

  assert.deepEqual(restoreProgress(null), { earned: [], stamps: [], photos: [] });
});

test("project and passport links have unique URL slugs and stable IDs are unambiguous", () => {
  for (const entries of [projects, trips, patches]) {
    const ids = entries.map(({ id }) => id);
    assert.ok(ids.every(Boolean));
    assert.equal(new Set(ids).size, entries.length);
  }

  for (const entries of [projects, trips]) {
    const slugs = entries.map(({ slug }) => slug);
    for (const slug of slugs) assert.match(slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.equal(new Set(slugs).size, entries.length);
  }
});
