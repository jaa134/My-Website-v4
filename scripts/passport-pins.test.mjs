import assert from "node:assert/strict";
import test from "node:test";
import { geoDistance, geoOrthographic } from "d3-geo";
import { trips } from "../app/data/trips.ts";
import { layoutPins } from "../app/scene/globe/passportPins.ts";

const projection = geoOrthographic().translate([240, 240]).scale(220);
function frame(lon, lat) {
  projection.rotate([-lon, -lat]);
  const places = trips.map((p) => {
    const coords = [p.lon, p.lat];
    const [x, y] = projection(coords);
    return { ...p, x, y, depth: Math.cos(geoDistance([lon, lat], coords)) };
  });
  const pins = layoutPins(places, projection.scale());
  for (const pin of pins) {
    const location = places.find((p) => p.id === pin.id);
    assert.ok(location.depth > 0);
    assert.deepEqual([pin.baseX, pin.baseY], [location.x, location.y]);
    assert.ok(Math.hypot(pin.x - 240, pin.y - 240) <= 220.001);
    for (const other of pins) {
      if (other === pin || Math.min(pin.visibility, other.visibility) < 1) continue;
      assert.ok(distance(pin, other) >= 48, pin.id + " overlaps " + other.id);
    }
  }
  return new Map(pins.map((pin) => [pin.id, pin]));
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

test("Rome and Split stay separate through the former position jump", () => {
  const before = frame(7.71, -18.42);
  const after = frame(7.46, -18.42);
  for (const id of ["rome", "split"]) {
    assert.ok(distance(before.get(id), after.get(id)) < 2);
  }
});

test("each destination remains selectable when centered", () => {
  for (const place of trips) {
    const pin = frame(place.lon, place.lat).get(place.id);
    assert.equal(pin.visibility, 1);
    assert.deepEqual([pin.baseX, pin.baseY], [240, 240]);
  }
});

test("small turns move pins smoothly, including when their neighbors cross the rim", () => {
  function sweep(start, end, at) {
    let last = at(start);
    for (let angle = start + 0.25; angle <= end; angle += 0.25) {
      const next = at(angle);
      for (const [id, pin] of next) {
        const prev = last.get(id);
        if (prev) assert.ok(distance(prev, pin) < 3, id + " jumped at " + angle);
        else assert.ok(pin.visibility < 0.05, id + " appeared abruptly");
      }
      for (const [id, pin] of last) {
        if (!next.has(id)) assert.ok(pin.visibility < 0.05, id + " disappeared abruptly");
      }
      last = next;
    }
  }
  for (const lat of [-60, -18.42, 0, 12, 42, 80]) sweep(-180, 180, (lon) => frame(lon, lat));
  for (const lon of [-122, -44, 16, 86]) sweep(-90, 90, (lat) => frame(lon, lat));
});
