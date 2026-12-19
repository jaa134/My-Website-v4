import assert from "node:assert/strict";
import test from "node:test";
import { createRenderer, ref } from "vue";
import { limit, systems, useMission } from "../app/scene/mission.ts";

// Mount the composable with Vue's real lifecycle and a clock controlled by the test.
function launch(t, motion = true) {
  t.mock.timers.enable({ apis: ["setTimeout", "setInterval"] });
  globalThis.document = { hidden: false };
  const renderer = createRenderer({ createComment: () => ({}), insert() {}, remove() {} });
  const award = t.mock.fn();
  let sim;
  const app = renderer.createApp({
    setup() {
      sim = useMission(ref(motion), award);
      return () => null;
    },
  });
  app.mount({});
  let active = true;
  const close = () => {
    if (active) app.unmount();
    active = false;
  };
  t.after(() => {
    close();
    delete globalThis.document;
  });
  return { sim, award, close, tick: (ms) => t.mock.timers.tick(ms) };
}

test("solar output drops in eclipse and the graph follows the battery", (t) => {
  const { sim, tick } = launch(t);
  assert.ok(sim.net.value > 0);
  document.hidden = true;
  tick(9000);
  assert.equal(sim.elapsed.value, 0);
  document.hidden = false;
  tick(6000);
  assert.equal(sim.phase.value, "alert");
  assert.equal(sim.solar.value, 0);
  assert.equal(sim.readings.value.at(-1), -98);
  const charge = sim.charge.value;
  tick(3000);
  assert.ok(sim.charge.value < charge);
  assert.equal(sim.readings.value.length, 36);
});

test("unsafe selections are blocked, the imager clears the alert, and replay resets the budget", (t) => {
  const { sim, award, tick } = launch(t);
  const camera = systems.find((item) => item.id === "camera");
  sim.choose(camera);
  sim.send();
  assert.equal(sim.phase.value, "sun");
  sim.eclipse();
  for (const system of systems.filter((item) => item !== camera)) {
    sim.investigate();
    sim.choose(system);
    assert.ok(sim.projected.value > limit);
    sim.send();
    sim.choose(camera);
    tick(1100);
    assert.equal(sim.phase.value, "rejected");
    assert.equal(sim.draw.value, 98);
    assert.equal(award.mock.callCount(), 0);
  }
  sim.investigate();
  sim.choose(camera);
  sim.send();
  sim.send();
  assert.equal(sim.phase.value, "uplink");
  tick(1100);
  assert.equal(sim.phase.value, "stable");
  assert.equal(sim.draw.value, 34);
  assert.equal(sim.readings.value.at(-1), -34);
  assert.equal(award.mock.callCount(), 1);
  sim.reset();
  assert.equal(sim.phase.value, "sun");
  assert.equal(sim.draw.value, 98);
  assert.equal(sim.selected.value, undefined);
  assert.equal(sim.log.value.length, 1);
});

test("motion off waits for the visitor, then accepts commands without a delay", (t) => {
  const { sim, award, tick } = launch(t, false);
  tick(30000);
  assert.equal(sim.phase.value, "sun");
  sim.eclipse();
  sim.choose(systems.find((item) => item.id === "camera"));
  sim.send();
  assert.equal(sim.stable.value, true);
  assert.equal(award.mock.callCount(), 1);
});

test("leaving during transmission cancels the award and the flight clock", (t) => {
  const { sim, award, tick, close } = launch(t);
  sim.eclipse();
  sim.choose(systems.find((item) => item.id === "camera"));
  sim.send();
  close();
  tick(3000);
  assert.equal(award.mock.callCount(), 0);
  assert.equal(sim.elapsed.value, 0);
});
