import assert from "node:assert/strict";
import test from "node:test";
import { createOrbitTrack } from "../../app/scene/globe/orbitTrack.ts";

test("the map crosses the date line continuously while the globe wraps its longitude", () => {
  const route = createOrbitTrack([
    [17900, 1000, 4110],
    [18100, 2000, 4190],
  ]);

  const mid = route.at(0.5);
  assert.deepEqual([mid.x, mid.y, mid.km], [720, 150, 415]);
  assert.equal(mid.latitude, 15);

  assert.equal(route.at(0.25).longitude, 179.5);
  assert.equal(route.at(0.75).longitude, -179.5);
  assert.equal(route.at(0.75).x - route.at(0.25).x, 2);
});

test("a replay clamps to the actual first and last samples and keeps the final heading", () => {
  const route = createOrbitTrack([
    [0, 0, 4090],
    [100, 100, 4100],
    [200, 100, 4110],
  ]);

  assert.deepEqual(route.at(-1), route.at(0));
  assert.deepEqual(route.at(2), route.at(1));
  assert.equal(route.at(1).angle, 0);
  assert.equal(route.at(1).longitude, 2);
  assert.equal(route.at(1).km, 411);
  assert.throws(() => createOrbitTrack([[0, 0, 4100]]), /two samples/);
});
