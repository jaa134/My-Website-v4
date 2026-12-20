import assert from "node:assert/strict";
import test from "node:test";
import { summarizeScroll } from "../app/scene/scrollDiagnostics.ts";

function frame(overrides = {}) {
  return {
    ms: 20,
    y: 100,
    delta: 10,
    sceneStep: 0,
    height: 664,
    resized: false,
    events: 1,
    touch: false,
    draws: [{ ms: 2, lag: 0 }],
    ...overrides,
  };
}
const idle = (ms) => frame({ ms, delta: 0, events: 0, draws: [] });
const metric = (report, label) => report.rows.find((row) => row.label === label);

test("a height change includes the preceding and following 150 ms without double counting", () => {
  const frames = Array.from({ length: 32 }, (_, i) =>
    frame({ ms: 20, resized: i === 10 || i === 15, height: i >= 10 && i < 15 ? 745 : 664 }),
  );
  const report = summarizeScroll(frames, 0, 664);
  assert.deepEqual(metric(report, "Frames"), { label: "Frames", near: "20", steady: "12" });
  assert.equal(metric(report, "Frame rate (FPS)").near, "50.0");
  assert.match(report.text, /Height 664–745 px/);
  assert.match(report.text, /2 height changes/);
});

test("frame gaps, native events, position changes and drawing work are independent", () => {
  const frames = [
    idle(300),
    frame({
      ms: 50,
      delta: -30,
      sceneStep: 12,
      events: 3,
      draws: [
        { ms: 1, lag: 48 },
        { ms: 4, lag: 16 },
      ],
    }),
    idle(25),
    frame({ ms: 25, delta: 0, events: 0, touch: true, draws: [] }),
    idle(900),
  ];
  const report = summarizeScroll(frames, 0, 664);
  for (const [label, value] of Object.entries({
    "Frame rate (FPS)": "30.0",
    "Scroll events/s": "30.0",
    "Position changes/s": "10.0",
    "Gaps over 25 ms": "33%",
    "Longest gap": "50 ms",
    "Largest scroll step": "30 px",
    "Largest scene step": "12 px",
    "Scene lag (p95)": "48 px",
    "Scene draws/s": "20.0",
    "Scene draws": "2",
    "Peak scene JS": "4.0 ms",
  }))
    assert.deepEqual(metric(report, label), { label, steady: value, near: "—" });
  assert.match(report.tip, /No height changes/);
});

test("idle periods and missing samples never produce invented values", () => {
  for (const frames of [[], [idle(16), idle(1000)]]) {
    const report = summarizeScroll(frames, 0, 664);
    assert.match(report.tip, /No scroll movement/);
    assert.deepEqual(report.rows, []);
    assert.doesNotMatch(report.text, /NaN|Infinity/);
  }
  const report = summarizeScroll([frame(), idle(2000), frame({ draws: [] })], 0, 664);
  assert.equal(metric(report, "Frames").steady, "2");
  assert.equal(metric(report, "Scene draws").steady, "1");
});

test("Velocity reports the 95th percentile of scene distance independently from draw time", () => {
  const draws = Array.from({ length: 20 }, (_, i) => ({ ms: i, lag: 100 - i }));
  const report = summarizeScroll([frame({ draws })], 0, 664, "Velocity");
  assert.match(report.text, /Scroll test · Velocity/);
  assert.equal(metric(report, "Scene lag (p95)").steady, "99 px");
  assert.equal(metric(report, "Scene JS (p95)").steady, "18.0 ms");
});
