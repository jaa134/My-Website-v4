import { gsap } from "gsap";
import type { Orbiter, OrbitPose } from "../spacecraft/renderer";

const clamp = (n: number) => Math.max(0, Math.min(1, n));

const ease = (a: number, b: number, t: number) => {
  const u = clamp((t - a) / (b - a));
  return u * u * (3 - 2 * u);
};

const mix = (a: number, b: number, u: number) => a + (b - a) * u;

// The four chapters share a timeline. Positions 0 through 3 are chapter stops.
export function createChoreography(root: HTMLElement) {
  function find<T extends HTMLElement = HTMLElement>(selector: string) {
    const el = root.querySelector<T>(selector);
    if (!el) throw new Error("Missing journey element " + selector);
    return el;
  }

  const stage = find(".flight");
  const canvas = find<HTMLCanvasElement>(".craft canvas");
  const still = find(".still");
  const bar = find(".track i");

  const spark = find(".spark");
  const specks = find(".specks");
  const night = find(".blue-hour");
  const horizon = find(".horizon");
  const earth = find(".earth");
  const camera = find(".cliff");
  const craft = find(".craft");

  const copies = [find(".intro"), find(".on-shift"), find(".migration"), find(".off-duty")] as const;
  const reveal = gsap.timeline({ paused: true, defaults: { ease: "power2.inOut" } });
  reveal.to(copies[0], { y: -42, autoAlpha: 0, duration: 0.23 }, 0.035);

  for (const [i, at, end] of [
    [1, 0.64, 1.13],
    [2, 1.63, 2.095],
    [3, 2.6, 3.1],
  ] as const) {
    reveal.fromTo(copies[i], { y: 38, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.25 }, at);
    if (i !== 3) reveal.to(copies[i], { y: -40, autoAlpha: 0, duration: 0.25 }, end);
  }

  function draw(t: number, width: number, height: number, model?: Orbiter) {
    let pose: OrbitPose | undefined;
    const mobile = width / height <= 1.05;

    const dusk = ease(0.025, 0.36, t),
      rise = ease(0.34, 0.89, t),
      turn = ease(1.18, 1.88, t),
      dive = ease(2.12, 2.92, t);
    const appear = ease(0.41, 0.975, t);
    const zoom = 1 + Math.pow(dive, 1.7) * 22;

    night.style.opacity = String(dusk);
    horizon.style.opacity = String(1 - ease(0.39, 0.82, t));
    stage.style.setProperty("--dusk", String(dusk));
    stage.style.setProperty("--lift", "translateY(" + rise * 105 + "%) scale(" + (1 + 0.18 * rise) + ")");

    specks.style.opacity = String(ease(0.13, 0.68, t));
    specks.style.transform = "translateY(" + (rise * 0.22 + turn * 0.07) * height + "px)";

    const ax = mix(0.39, 0.63, ease(0.11, 0.61, t)),
      ay = (mobile ? 0.454 : 0.18) - 0.18 * (ax - 0.38);
    const x = width * mix(mix(mix(ax, mobile ? 0.5 : 0.709, appear), mobile ? 0.51 : 0.25, turn), 0.5, dive);

    // Keep the spacecraft between the launch button and chapter controls on short phones.
    const compact = mobile && height <= 640;
    const orbitY = mobile ? (compact ? 0.69 : 0.674) : 0.48;
    const y = height * mix(mix(mix(ay, orbitY, appear), mobile ? 0.71 : 0.51, turn), 0.5, dive);

    const scale =
      appear *
      appear *
      mix(
        mobile ? Math.min(width * 0.117, height * (compact ? 0.065 : 0.076)) : Math.min(width * 0.07, height * 0.133),
        mobile ? Math.min(width * 0.245, height * 0.144) : Math.min(width * 0.164, height * 0.297),
        turn,
      ) *
      zoom;

    spark.style.transform = "translate3d(" + x + "px," + y + "px,0) rotate(-10deg)";
    spark.style.opacity = String(ease(0.12, 0.28, t) * (1 - ease(0.51, 0.727, t)));

    earth.style.opacity = String(ease(0.63, 0.93, t) * (1 - dive));
    earth.style.transform =
      "translate(-50%," +
      (0.55 - 0.84 * ease(0.61, 1, t) + 0.21 * turn) * height +
      "px) rotate(" +
      (-11 + 16 * turn) +
      "deg)";

    craft.style.opacity = String(ease(0.48, 0.72, t) * (1 - ease(2.47, 2.83, t)));
    camera.style.opacity = String(ease(2.44, 2.83, t));
    camera.style.transform = "scale(" + (1 + 0.155 * (1 - dive)) + ")";
    stage.style.setProperty("--shade", String(turn * (1 - ease(2.12, 2.38, t))));

    if (t > 0.475 && t < 2.85) {
      const roll = mix(-0.42 + appear * 1.02, -0.97, turn) * (1 - dive);
      pose = { x, y, scale, roll };

      if (model) {
        model.paint(
          x,
          y,
          scale,
          roll,
          mix(-0.78, -0.35, turn) * (1 - ease(0, 0.39, dive)),
          mix(0.43, 0.19, turn) * (1 - ease(0, 0.39, dive)),
          ease(0.55, 0.96, t),
        );
      } else {
        still.style.transform =
          "translate(" +
          x +
          "px," +
          y +
          "px) rotate(" +
          (0.25 - roll) +
          "rad) scale(" +
          scale / 100 +
          ") translate(-44%,-54%)";
      }
    }

    bar.style.transform = "scaleX(" + t / 3 + ")";
    reveal.time(t);

    return pose;
  }

  function showModel(visible: boolean) {
    canvas.style.visibility = visible ? "visible" : "hidden";
    still.hidden = visible;
  }

  function destroy() {
    reveal.revert();
    for (const el of [stage, night, horizon, specks, spark, earth, craft, camera, canvas, still, bar])
      el.removeAttribute("style");
    still.hidden = false;
  }

  return { stage, canvas, draw, showModel, destroy };
}
