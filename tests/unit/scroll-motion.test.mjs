import assert from "node:assert/strict";
import test from "node:test";
import { createVelocityMotion } from "../../app/scene/journey/velocityMotion.ts";

test("Velocity carries speed across uneven scroll updates and settles at the last confirmed position", () => {
  for (const fps of [60, 120]) {
    const frame = 1000 / fps;
    const motion = createVelocityMotion();
    let previous = 0;
    let now = 0;

    for (const [target, gap] of [
      [90, 2],
      [160, 1],
      [180, 7],
      [330, 1],
      [350, 9],
    ]) {
      for (let i = 0; i < (gap * fps) / 60; i++) {
        const position = motion.sample(target, now, 735);
        assert.ok(position >= previous && position <= target);
        if (i === 0) assert.ok(position > previous && position < target);
        if (i * frame >= 90) assert.equal(position, target);

        previous = position;
        now += frame;
      }
    }

    assert.equal(previous, 350);
    assert.equal(motion.sample(350, now + 1000, 735), 350);
  }
});

test("Velocity responds to reversals, jumps and resets without carrying stale speed", () => {
  const motion = createVelocityMotion();
  motion.reset(400);
  const forward = motion.sample(540, 0, 735);
  assert.ok(forward > 400);

  const reversed = motion.sample(380, 17, 735);
  assert.ok(reversed < forward && reversed >= 380);
  const next = motion.sample(260, 34, 735);
  assert.ok(next < 380 && next > 260);

  assert.equal(motion.sample(1200, 50, 735), 1200);
  assert.ok(motion.sample(1150, 66, 735) < 1200);

  assert.equal(motion.reset(200), 200);
  assert.equal(motion.sample(200, 82, 735), 200);
  assert.equal(motion.sample(350, 1000, 735), createVelocityMotion().sample(150, 0, 735) + 200);
});

test("Velocity starts moving back on the first frame without snapping across a long reversal", () => {
  const motion = createVelocityMotion();
  motion.sample(200, 0, 735);
  assert.equal(motion.sample(200, 100, 735), 200);

  const first = motion.sample(70, 150, 735);
  assert.ok(first < 200 && first > 70);

  // The page turned around again before the scene caught up.
  assert.equal(motion.sample(125, 167, 735), 125);
  assert.equal(motion.sample(125, 250, 735), 125);
});
