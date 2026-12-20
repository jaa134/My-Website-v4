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

test("one fast update after a gap keeps the scene moving without a sudden catch-up", () => {
  for (const fps of [60, 120]) {
    const frame = 1000 / fps;
    const motion = createScrollMotion();
    motion.sample(10, 0, 735);
    assert.equal(motion.sample(20, frame, 735), 20);
    const afterGap = frame + 155;
    const first = motion.sample(140, afterGap, 735);
    const second = motion.sample(155, afterGap + frame, 735);
    assert.ok(second > first && second - first < 45);
    const third = motion.sample(155, afterGap + 2 * frame, 735);
    assert.ok(third > second && third < 155);
    assert.equal(motion.sample(155, afterGap + frame + 50, 735), 155);
  }
});

test("a slow interval expires after two quick updates, a reversal, a jump or a pause", () => {
  for (const [target, next] of [
    [140, 150],
    [20, 10],
    [700, 710],
  ]) {
    const motion = createScrollMotion();
    motion.sample(10, 0, 735);
    motion.sample(120, 80, 735);
    const position = motion.sample(target, 96, 735);
    if (target === 140) assert.ok(position < target);
    else assert.equal(position, target);
    assert.equal(motion.sample(next, 112, 735), next);
    motion.sample(next + 10, 1000, 735);
    assert.equal(motion.sample(next + 20, 1016, 735), next + 20);
  }
});
