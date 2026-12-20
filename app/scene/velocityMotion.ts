// Used only by the optional touch recorder. Estimate speed from native updates
// and keep moving between them, never beyond the last confirmed scroll position.
export function createVelocityMotion() {
  let position = 0;
  let target = 0;
  let changedAt = -Infinity;
  let lastFrame = -Infinity;
  let velocity = 0;

  function reset(y: number) {
    position = target = y;
    velocity = 0;
    changedAt = lastFrame = -Infinity;
    return y;
  }

  function sample(y: number, now: number, height: number) {
    // The journey stops scheduling frames at rest. Don't spend the idle time
    // advancing the first frame of a new movement.
    const dt = Math.min(position === target ? 1000 / 60 : 32, now - lastFrame);
    lastFrame = now;
    if (y !== target) {
      const delta = y - target;
      const reversed = delta * velocity < 0;
      // If a reversal lands inside the gap, align immediately so the scene
      // doesn't keep moving the wrong way. Otherwise start a fresh swipe.
      if (Math.abs(delta) > height * 0.6 || (reversed && delta * (y - position) <= 0)) return reset(y);

      // Blend the new distance with 60 ms of travel at the previous speed.
      // After a pause, start with the observed ~75 ms gap during toolbar motion.
      const gap = now - changedAt;
      velocity = reversed || gap >= 250 ? delta / 75 : (velocity * 60 + delta) / (60 + gap);
      target = y;
      changedAt = now;
    }

    // A little extra speed closes the gap during continuous input. Finish
    // within 90 ms of the last sample even when a fast swipe ends abruptly.
    const remaining = target - position;
    const timeLeft = 90 - (now - changedAt);
    const fraction = timeLeft <= dt ? 1 : dt / timeLeft;
    const step = Math.max(Math.abs(velocity) * 1.15 * dt, Math.abs(remaining) * fraction);
    position = step >= Math.abs(remaining) ? target : position + Math.sign(remaining) * step;
    return position;
  }

  return { reset, sample };
}
