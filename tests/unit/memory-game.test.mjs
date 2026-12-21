import assert from "node:assert/strict";
import test from "node:test";
import { levels, pads, useMemoryGame } from "../../app/composables/projects/useMemoryGame.ts";
import { mountComposable } from "./mount-composable.mjs";

function startGame(t) {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  globalThis.document = Object.assign(new EventTarget(), { hidden: false });

  const beep = t.mock.fn();
  const { result: game, close } = mountComposable(t, () => useMemoryGame(beep));

  // Vue removes the visibility listener during unmount, before this cleanup.
  t.after(() => {
    delete globalThis.document;
  });

  const tick = (ms) => t.mock.timers.tick(ms);

  function watchPattern() {
    const { light, gap } = game.level.value;
    game.play();
    assert.equal(game.phase.value, "watch");
    tick(450);

    for (const index of game.pattern.value) {
      assert.equal(game.lit.value, index);
      assert.equal(beep.mock.calls.at(-1).arguments[0], pads[index].pitch);
      tick(light);
      assert.equal(game.lit.value, null);
      tick(gap);
    }

    assert.equal(game.phase.value, "repeat");
    return game.pattern.value;
  }

  return { game, beep, tick, watchPattern, close };
}

test("each difficulty plays distinct consecutive lights and retries the same round after a miss", (t) => {
  const { game, watchPattern } = startGame(t);

  for (const level of levels) {
    game.select(level);
    const pattern = watchPattern();
    assert.equal(pattern.length, level.steps);
    assert.ok(pattern.every((pad, i) => pad !== pattern[i - 1]));

    game.press((pattern[0] + 1) % pads.length);
    assert.equal(game.phase.value, "miss");
    assert.deepEqual(watchPattern(), pattern);

    pattern.forEach(game.press);
    assert.equal(game.phase.value, "won");
    assert.equal(game.progress.value, level.steps);
    assert.notEqual(watchPattern()[0], pattern[0]);
  }
});

test("stopping, hiding the page and leaving PiClock cancel remaining notes", (t) => {
  const { game, beep, tick, close } = startGame(t);

  game.play();
  game.play();
  tick(500);
  assert.equal(game.phase.value, "ready");
  assert.equal(beep.mock.callCount(), 0);

  game.play();
  tick(450);
  document.hidden = true;
  document.dispatchEvent(new Event("visibilitychange"));
  assert.equal(game.phase.value, "ready");
  assert.equal(game.lit.value, null);

  document.hidden = false;
  game.play();
  close();
  tick(5000);
  assert.equal(beep.mock.callCount(), 1);
});
