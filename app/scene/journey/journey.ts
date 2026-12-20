import { gsap } from "gsap";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { createVelocityMotion } from "./velocityMotion";
import { createChoreography } from "./choreography";
import { mountOrbiter, type Orbiter, type OrbitPose } from "../spacecraft/renderer";

export type HeaderTheme = "sun" | "dark" | "paper";

// All time values below are scroll positions. The four stops are 0, 1, 2 and 3.
export function startJourney(root: HTMLElement, report: (step: number, mode: HeaderTheme) => void) {
  const scene = createChoreography(root);
  const { stage, canvas } = scene;
  const header = document.querySelector("header");
  let width = 0,
    height = 0,
    distance = 1,
    paperStart = 0;
  let model: Orbiter | undefined;
  let pose: OrbitPose | undefined;

  let disposeOrbiter: (() => void) | undefined;
  let t = 0;
  const touchMotion = matchMedia("(pointer: coarse)").matches ? createVelocityMotion() : null;
  const lenis = matchMedia("(pointer:fine)").matches ? new Lenis({ lerp: 0.13, autoRaf: false, anchors: false }) : null;
  const tick = (time: number) => lenis?.raf(time * 1000);
  let lastStep = -1;
  let lastMode: HeaderTheme | undefined;
  let frame: number | undefined;

  function draw() {
    pose = scene.draw(t, width, height, model);
  }
  function showOrbiter(orbiter: Orbiter) {
    model = orbiter;
    model.resize(width, height);
    scene.showModel(true);
    draw();
  }
  function showStill() {
    model = undefined;
    scene.showModel(false);
    draw();
  }
  function update(y: number, resized = false) {
    const progress = Math.min(1, Math.max(0, y / distance)) * 3;
    const step = Math.round(progress);
    const mode = y >= paperStart ? "paper" : progress < 0.195 ? "sun" : "dark";
    if (step !== lastStep || mode !== lastMode) {
      report(step, mode);
      lastStep = step;
      lastMode = mode;
    }
    if (!resized && progress === t) return;
    t = progress;

    if (t > 0.03 && t < 2.85) disposeOrbiter ??= mountOrbiter(canvas, showOrbiter, showStill);
    draw();
  }

  function syncPosition(resized = false) {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
    const y = window.scrollY;
    touchMotion?.reset(y);
    update(y, resized);
  }

  // Read the latest position even between scroll events. Stop as soon as we catch up.
  function scheduleUpdate() {
    frame ??= requestAnimationFrame((now) => {
      frame = undefined;
      const y = window.scrollY;
      if (!touchMotion) return update(y);
      const sceneY = y > 0 && y < distance ? touchMotion.sample(y, now, height) : touchMotion.reset(y);
      update(sceneY);
      if (sceneY !== y) scheduleUpdate();
    });
  }

  // Measure only when the layout changes. The toolbar can move without changing any of these boxes.
  function measure() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const resized = width !== w || height !== h;
    if (resized) {
      width = w;
      height = h;
      model?.resize(w, h);
    }
    const storyHeight = root.offsetHeight;
    distance = Math.max(1, storyHeight - height);
    paperStart = storyHeight - (header?.offsetHeight ?? 80) - 1;
    syncPosition(resized);
  }
  const observer = new ResizeObserver(measure);
  observer.observe(stage);
  observer.observe(root);
  if (header) observer.observe(header, { box: "border-box" });
  measure();

  if (lenis) gsap.ticker.add(tick);
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  return {
    pause() {
      // Stop wheel inertia and an in-flight chapter jump before showing the dialog.
      lenis?.reset();
      window.scrollTo({ top: window.scrollY, behavior: "instant" });
      syncPosition();
      return lastStep === 1 ? pose : undefined;
    },
    go(stop: number) {
      const y = (stop / 3) * distance;
      if (lenis) lenis.scrollTo(y, { duration: 1.1 });
      else window.scrollTo({ top: y, behavior: "smooth" });
    },
    destroy() {
      disposeOrbiter?.();
      scene.destroy();
      observer.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      if (frame !== undefined) cancelAnimationFrame(frame);
      gsap.ticker.remove(tick);
      lenis?.destroy();
    },
  };
}
