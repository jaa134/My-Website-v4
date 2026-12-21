export type Orbiter = ReturnType<typeof import("./orbiter").createOrbiter>;
export type OrbitPose = { x: number; y: number; scale: number; roll: number };

// Both views start on a still illustration. Load Three.js only when a canvas is needed.
export function mountOrbiter(canvas: HTMLCanvasElement, ready: (model: Orbiter) => void, fallback: () => void) {
  let model: Orbiter | undefined;
  let disposed = false;

  function dispose() {
    disposed = true;
    canvas.removeEventListener("webglcontextlost", lost);
    model?.dispose();
    model = undefined;
  }

  function lost() {
    if (disposed) return;

    dispose();
    fallback();
  }

  async function load() {
    if (!window.WebGL2RenderingContext) return;

    try {
      const { createOrbiter } = await import("./orbiter");
      if (disposed) return;

      const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
      if (!context) return;

      model = createOrbiter(canvas, context);
      canvas.addEventListener("webglcontextlost", lost);
      ready(model);
    } catch {
      lost();
    }
  }

  void load();
  return dispose;
}
