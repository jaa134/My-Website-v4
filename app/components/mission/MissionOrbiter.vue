<script setup lang="ts">
  import type { OrbitPose } from "~/scene/journey";
  import type { createOrbiter } from "~/scene/orbiter";

  const props = defineProps<{ origin?: OrbitPose; motion: boolean; shadow: boolean }>();
  const canvas = ref<HTMLCanvasElement>();
  const mount = ref<HTMLDivElement>();
  const ready = ref(false);
  let model: ReturnType<typeof createOrbiter> | undefined;
  let resize: ResizeObserver | undefined;
  let frame = 0;
  let active = true;
  let width = 0,
    height = 0,
    last = 0,
    angle = 0;

  function render(time: number) {
    if (!model) return;
    frame = requestAnimationFrame(render);
    if (time - last < 32 || !width || !height) return;
    if (props.motion) angle += Math.min(time - last, 60) * 0.00036;
    last = time;
    model.paint(
      width / 2,
      height / 2,
      Math.min(width * 0.112, height * 0.158),
      0.35 + 0.125 * Math.sin(angle),
      -0.57 - 0.26 * Math.cos(angle * 0.7),
      0.34 + 0.13 * Math.sin(angle * 0.55),
      1,
    );
    ready.value = true;
  }
  function release() {
    cancelAnimationFrame(frame);
    resize?.disconnect();
    model?.dispose();
    model = undefined;
    ready.value = false;
  }

  onMounted(async () => {
    const host = mount.value!;
    const surface = canvas.value!;
    if (!props.motion) return;
    const start = props.origin;
    const box = host.getBoundingClientRect();
    if (start && box.width && box.height && host.animate) {
      const x = start.x - box.left - box.width / 2;
      const y = start.y - box.top - box.height / 2;
      const factor = start.scale / Math.min(box.width * 0.112, box.height * 0.158);
      host.animate(
        [
          {
            transform: `translate(${x}px, ${y}px) rotate(${0.35 - start.roll}rad) scale(${factor})`,
          },
          { transform: "none" },
        ],
        { duration: 850, easing: "cubic-bezier(.2,.72,.22,1)" },
      );
    }
    if (!window.WebGL2RenderingContext) return;
    try {
      const { createOrbiter } = await import("~/scene/orbiter");
      if (!active || !surface.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" }))
        return;
      model = createOrbiter(surface);
      surface.addEventListener("webglcontextlost", release);
      resize = new ResizeObserver(() => {
        width = host.clientWidth;
        height = host.clientHeight;
        if (width && height) model?.resize(width, height);
      });
      resize.observe(host);
      frame = requestAnimationFrame(render);
    } catch {
      release();
    }
  });
  onBeforeUnmount(() => {
    active = false;
    canvas.value?.removeEventListener("webglcontextlost", release);
    release();
  });
</script>
<template>
  <div
    class="scope"
    :class="{ shadow }"
  >
    <div
      class="horizon-view"
      aria-hidden="true"
    ></div>
    <svg
      class="reticle"
      viewBox="0 0 400 400"
      fill="none"
      stroke="#a5dcfc"
      stroke-width="1"
      aria-hidden="true"
    >
      <circle
        cx="200"
        cy="200"
        r="179"
        opacity=".35"
        stroke-dasharray="1 6.03"
        stroke-width="7"
      />
      <circle
        cx="200"
        cy="200"
        r="166"
        opacity=".23"
      />
      <circle
        cx="200"
        cy="200"
        r="120"
        opacity=".2"
        stroke-dasharray="4 6"
      />
      <path
        d="M200 9v27m0 328v27M9 200h27m328 0h27M76 76l8 8m232 232 8 8M76 324l8-8m232-232 8-8"
        opacity=".75"
      />
      <g
        stroke="#ff9258"
        stroke-width="2.5"
      >
        <path d="M51 127a166 166 0 0 1 85-80M349 273a166 166 0 0 1-85 80" />
        <circle
          cx="136"
          cy="47"
          r="3"
          fill="currentColor"
        />
        <circle
          cx="264"
          cy="353"
          r="3"
          fill="currentColor"
        />
      </g>
    </svg>
    <div class="identity">
      <strong>Kestrel–01</strong>
      <span><i aria-hidden="true"></i>{{ shadow ? "Eclipse" : "Sunlit" }}</span>
    </div>
    <div
      ref="mount"
      class="vehicle"
      aria-hidden="true"
    >
      <img
        v-show="!ready"
        src="/art/satellite.webp"
        alt=""
      />
      <canvas
        ref="canvas"
        :style="{ opacity: ready ? 1 : 0 }"
      ></canvas>
    </div>
    <div class="location">
      <span>Alt <b>547 km</b></span>
      <span>Vel <b>7.6 km/s</b></span>
    </div>
  </div>
</template>
<style scoped>
  .scope {
    position: relative;
    min-width: 0;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 16px clamp(10px, 2vw, 30px);
    isolation: isolate;
    font: 500 clamp(11px, 0.85vw, 14px)/1.2 var(--mono);
    color: #b5cee0;
    letter-spacing: 0.045em;
  }
  .horizon-view {
    position: absolute;
    inset: 46% -12% 0;
    z-index: -1;
    background: url("/art/earth.webp") center top / max(100%, 70vh) auto no-repeat;
    mask-image:
      linear-gradient(90deg, transparent, #000 22% 78%, transparent),
      linear-gradient(transparent, #000 16% 72%, transparent);
    mask-composite: intersect;
    opacity: 0.62;
    transition:
      opacity 1.8s,
      filter 1.8s;
  }
  .shadow .horizon-view {
    opacity: 0.3;
    filter: saturate(1.5) brightness(0.72);
  }
  .reticle {
    height: 92%;
    width: 100%;
    position: absolute;
    inset: 4% 0;
    z-index: -1;
  }
  .identity,
  .location {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
  .identity {
    text-transform: uppercase;
    letter-spacing: 0.09em;
  }
  .identity strong,
  .location b {
    color: #e3f3ff;
  }
  .identity span {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .identity i {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #ffb967;
    box-shadow: 0 0 11px #ff924577;
  }
  .shadow .identity i {
    background: transparent;
    box-shadow: inset 4px -2px #e1f4ff;
  }
  .vehicle,
  canvas,
  img {
    position: absolute;
    width: 100%;
    height: 100%;
    inset: 0;
    pointer-events: none;
  }
  img {
    width: 82%;
    height: 76%;
    object-fit: contain;
    margin: auto;
  }
  @media (max-width: 900px), (max-height: 560px) {
    .scope {
      padding: 8px 0;
    }
    .horizon-view {
      inset-inline: -4%;
      background-size: 110% auto;
    }
  }
</style>
