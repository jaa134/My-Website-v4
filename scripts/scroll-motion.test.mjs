import assert from "node:assert/strict";
import test from "node:test";
import { createScrollMotion } from "../app/scene/scrollMotion.ts";

test("sparse touch positions produce bounded intermediate frames and stop exactly on target", () => {
  for (const fps of [60, 120]) {
    const motion = createScrollMotion();
    const frames = Array.from({ length: fps / 10 }, (_, i) => motion.sample(198, (i * 1000) / fps, 735));
    assert.ok(frames[0] > 0 && frames[0] < 198);
    assert.ok(frames.every((value, i) => value <= 198 && (i === 0 || value >= frames[i - 1])));
    assert.ok(new Set(frames).size >= 4);
    assert.equal(frames[fps / 20], 198);
    assert.equal(frames.at(-1), 198);
    const next = motion.sample(320, 100, 735);
    assert.ok(next > 198 && next < 320);
    assert.equal(motion.sample(320, 200, 735), 320);
  }
});

test("frequent input catches up without accumulating latency", () => {
  for (const fps of [60, 120]) {
    const motion = createScrollMotion();
    motion.sample(10, 0, 735);
    for (let i = 1; i <= fps; i++) {
      const y = 10 + i * 5;
      assert.equal(motion.sample(y, (i * 1000) / fps, 735), y);
    }
  }
});

test("reversals, jumps and layout resets discard pending motion", () => {
  const motion = createScrollMotion();
  assert.equal(motion.reset(200), 200);
  assert.ok(motion.sample(350, 0, 735) > 200);
  assert.equal(motion.sample(190, 17, 735), 190);
  assert.equal(motion.sample(180, 33, 735), 180);
  assert.equal(motion.sample(1400, 100, 735), 1400);
  assert.ok(motion.sample(1500, 170, 735) < 1500);
  assert.equal(motion.reset(560), 560);
  assert.equal(motion.sample(560, 180, 390), 560);
  assert.equal(motion.sample(560, 250, 390), 560);
});
