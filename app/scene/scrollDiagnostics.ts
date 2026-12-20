export const scrollModes = ["Original", "Smoothed v2", "Velocity"] as const;
export type ScrollMode = (typeof scrollModes)[number];

// One interval between browser animation callbacks. All times are in milliseconds.
export type ScrollFrame = {
  ms: number;
  y: number;
  delta: number;
  sceneStep: number;
  height: number;
  resized: boolean;
  events: number;
  touch: boolean;
  draws: { ms: number; lag: number }[];
};

const nearResize = 150;
const precision = (n: number) => n.toFixed(1);

function metrics(frames: ScrollFrame[]) {
  const duration = frames.reduce((sum, frame) => sum + frame.ms, 0);
  const rate = (n: number) => precision((1000 * n) / duration);
  const draws = frames.flatMap((f) => f.draws);
  const times = draws.map((draw) => draw.ms).sort((a, b) => a - b);
  const lags = draws.map((draw) => draw.lag).sort((a, b) => a - b);
  const slow = frames.filter((f) => f.ms > 25).length;
  const changes = frames.filter((f) => f.delta !== 0).length;
  const p95 = Math.ceil(draws.length * 0.95) - 1;
  const percent = (n: number) => Math.round((100 * n) / frames.length) + "%";
  return {
    changed: percent(changes),
    slow: percent(slow),
    rows: {
      "Active time": precision(duration / 1000) + " s",
      Frames: String(frames.length),
      "Frame rate (FPS)": rate(frames.length),
      "Gaps over 25 ms": percent(slow),
      "Longest gap": Math.round(Math.max(...frames.map((f) => f.ms))) + " ms",
      "Scroll events/s": rate(frames.reduce((sum, f) => sum + f.events, 0)),
      "Position changes/s": rate(changes),
      "Largest scroll step": Math.round(Math.max(...frames.map((f) => Math.abs(f.delta)))) + " px",
      "Largest scene step": draws.length ? Math.round(Math.max(...frames.map((f) => f.sceneStep))) + " px" : "—",
      "Scene lag (p95)": draws.length ? Math.round(lags[p95]!) + " px" : "—",
      "Scene draws/s": rate(draws.length),
      "Scene draws": String(draws.length),
      "Scene JS (p95)": draws.length ? precision(times[p95]!) + " ms" : "—",
      "Peak scene JS": draws.length ? precision(times[times.length - 1]!) + " ms" : "—",
    },
  };
}

export function summarizeScroll(
  frames: ScrollFrame[],
  startY: number,
  startHeight: number,
  mode: ScrollMode = "Original",
) {
  // Some browsers only announce the final height. Mark both sides of a change, then
  // bridge short pauses inside a swipe without counting time spent reading the page.
  const moving: ScrollFrame[] = [];
  const steady: ScrollFrame[] = [];
  const nearby = new Set<ScrollFrame>();
  for (const direction of [1, -1]) {
    let elapsed = Infinity;
    for (let i = direction === 1 ? 0 : frames.length - 1; i >= 0 && i < frames.length; i += direction) {
      const f = frames[i]!;
      // The interval ends at this callback, so going backwards crosses the next interval.
      const interval = direction === 1 ? f.ms : (frames[i + 1]?.ms ?? 0);
      elapsed = f.resized ? 0 : elapsed + interval;
      if (elapsed <= nearResize) nearby.add(f);
    }
  }
  let lastActive = -1;
  let idle = 0;
  for (const [i, f] of frames.entries()) {
    if (!f.delta && !f.events && !f.touch && !f.resized && !f.draws.length) {
      idle += f.ms;
      continue;
    }
    const first = lastActive >= 0 && idle <= nearResize ? lastActive + 1 : i;
    for (let j = first; j <= i; j++) {
      const sample = frames[j]!;
      (nearby.has(sample) ? moving : steady).push(sample);
    }
    idle = 0;
    lastActive = i;
  }

  const range = (values: number[]) => Math.round(Math.min(...values)) + "–" + Math.round(Math.max(...values)) + " px";
  const height = range([startHeight, ...frames.map((f) => f.height)]);
  const position = range([startY, ...frames.map((f) => f.y)]);
  const changed = frames.filter((f) => f.resized).length;
  const summary = `Height ${height} · Scroll ${position}`;
  const near = moving.length ? metrics(moving) : null;
  const stable = steady.length ? metrics(steady) : null;
  let tip: string;
  if (!frames.some((f) => f.delta))
    tip = "No scroll movement recorded. Swipe through the opening scenes and try again.";
  else if (!changed) tip = "No height changes detected. Try scrolling both ways with the Safari toolbar visible.";
  else if (!near || !stable || Math.min(moving.length, steady.length) < 12)
    tip = "Short sample. Try longer swipes and reverse direction several times.";
  else
    tip = `Near resize vs. steady height, ${near.slow} vs. ${stable.slow} of gaps exceeded 25 ms. Position changed on ${near.changed} vs. ${stable.changed} of frames.`;
  const labels = Object.keys(near?.rows ?? stable?.rows ?? {}) as (keyof ReturnType<typeof metrics>["rows"])[];
  const rows = labels.map((label) => ({ label, near: near?.rows[label] ?? "—", steady: stable?.rows[label] ?? "—" }));
  const explanation = `Near resize covers ${nearResize} ms before and after a visible height change. FPS counts browser callbacks. Scroll steps track the page. Scene steps track the animation in equivalent scroll pixels between draws. Scene lag is the distance between the scene and the page at draw time. Scene JS excludes final screen presentation. 95% of draws were at or below each p95 value.`;
  const text = [
    `Scroll test · ${mode} · ${summary}`,
    changed + (changed === 1 ? " height change" : " height changes"),
    "Metric / Near resize / Steady",
    ...rows.map((row) => [row.label, row.near, row.steady].join(" / ")),
    tip,
    explanation,
  ].join("\n");
  return { mode, summary, tip, rows, explanation, text };
}

export const recordingSeconds = 15;

export function recordScroll(story: HTMLElement, mode: ScrollMode, finish: (note?: string) => void) {
  const viewport = window.visualViewport;
  const width = window.innerWidth;
  const scale = viewport?.scale;
  const limit = story.offsetHeight - story.querySelector<HTMLElement>(".flight")!.clientHeight;
  const visibleHeight = () => Math.round(viewport?.height ?? window.innerHeight);
  const frames: ScrollFrame[] = [];
  const startHeight = visibleHeight();
  const startY = window.scrollY;
  let height = startHeight;
  let y = startY;
  let sceneY = startY;
  let sceneStep = 0;
  let last: number | undefined;
  let events = 0;
  let touch = false;
  let draws: ScrollFrame["draws"] = [];

  function scroll() {
    events++;
  }
  function swipe() {
    touch = true;
  }
  function resize() {
    if (width !== window.innerWidth || scale !== viewport?.scale)
      finish("Stopped because screen width or zoom changed.");
  }
  function visibility() {
    if (document.hidden) finish("Stopped when the tab was hidden.");
  }
  function sample() {
    const now = performance.now();
    const nextY = window.scrollY;
    const nextHeight = visibleHeight();
    if (nextY > limit + 1) {
      finish("Reached the end of the journey.");
      return;
    }
    if (last !== undefined && now > last) {
      frames.push({
        ms: now - last,
        y: nextY,
        delta: nextY - y,
        sceneStep,
        height: nextHeight,
        resized: height !== nextHeight,
        events,
        touch,
        draws,
      });
    }
    last = now;
    y = nextY;
    height = nextHeight;
    events = 0;
    touch = false;
    draws = [];
    sceneStep = 0;
    frame = requestAnimationFrame(sample);
  }
  let frame = requestAnimationFrame(sample);
  const timeout = window.setTimeout(() => finish(), recordingSeconds * 1000);
  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener("touchmove", swipe, { passive: true });
  window.addEventListener("resize", resize);
  viewport?.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", visibility);
  return {
    draw(ms: number, position: number, pageY: number) {
      sceneStep = Math.max(sceneStep, Math.abs(position - sceneY));
      sceneY = position;
      draws.push({ ms, lag: Math.abs(position - pageY) });
    },
    stop() {
      cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("touchmove", swipe);
      window.removeEventListener("resize", resize);
      viewport?.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", visibility);
      return summarizeScroll(frames, startY, startHeight, mode);
    },
  };
}
