// Follow native scroll in pixels. Only the artwork takes intermediate steps.
export function createScrollMotion() {
  let position = 0;
  let target = 0;
  let origin = 0;
  let direction = 0;
  let changedAt = -Infinity;
  let previousGap = 0;
  let duration = 0;

  function reset(y: number) {
    position = target = y;
    direction = 0;
    changedAt = -Infinity;
    previousGap = 0;
    return y;
  }

  function sample(y: number, now: number, height: number) {
    if (y !== target) {
      const delta = y - target;
      // Follow reversals and large jumps immediately, without chasing an old destination.
      const snap = delta * direction < 0 || Math.abs(delta) > height * 0.6;
      direction = Math.sign(delta);
      origin = position;
      target = y;
      // A quick pair can arrive between long gaps as the toolbar moves. Keep the
      // longer of the last two intervals so one fast update doesn't end smoothing.
      const gap = now - changedAt;
      duration = snap ? 0 : Math.min(60, Math.max(gap, previousGap) * 0.9);
      // Treat a quarter-second pause as a new swipe.
      previousGap = snap || gap >= 250 ? 0 : gap;
      changedAt = now;
    }
    if (position === target) return target;
    // Credit one frame up front so the scene responds on the first callback.
    const elapsed = now - changedAt + 16;
    position = elapsed >= duration ? target : origin + (target - origin) * (elapsed / duration);
    return position;
  }

  return { reset, sample };
}
