<script setup lang="ts">
  import { layoutPins, pinDiameter } from "~/scene/globe/passportPins";
  import type { Place } from "~/data/trips";
  import { createProjection, radius, type Coordinates } from "~/scene/globe/projection";
  import { drawGlobe } from "~/scene/globe/renderer";

  const props = defineProps<{
    lon: number;
    lat: number;
    label: string;
    places?: readonly Place[];
    selected?: string;
    visited?: readonly string[];
    route?: number[][];
    completed?: number;
  }>();
  const emit = defineEmits<{ choose: [id: string]; grab: [] }>();

  const canvas = ref<HTMLCanvasElement>();
  const globeWidth = ref<number>();
  let resize: ResizeObserver | undefined;
  const center = ref<Coordinates>([props.lon, props.lat]);

  const { orient, project } = createProjection();
  const flight = computed(() => props.route?.map(([lon = 0, lat = 0]) => [lon / 100, lat / 100] as Coordinates) ?? []);

  const motion = useSiteMotion();
  const moved = ref(false);

  const point = (position: Coordinates) => project(center.value, position);
  const markers = computed(() =>
    layoutPins(
      (props.places ?? []).map((p) => ({ ...p, ...point([p.lon, p.lat]) })),
      radius,
      globeWidth.value,
    ),
  );
  const marker = computed(() => point([props.lon, props.lat]));

  let g: CanvasRenderingContext2D | null = null,
    anim = 0;

  function draw() {
    if (!g) return;

    drawGlobe(g, orient(center.value), !!props.places, flight.value, props.completed ?? 0, [props.lon, props.lat]);
  }

  const clamp = (a: number) => Math.min(90, Math.max(-90, a));

  function aim(smooth = false) {
    cancelAnimationFrame(anim);
    moved.value = false;

    const from = center.value;
    const delta = ((((props.lon - from[0] + 540) % 360) + 360) % 360) - 180;
    const dest = props.lat;

    if (!smooth || !motion.value) {
      center.value = [props.lon, dest];
      draw();
      return;
    }

    const start = performance.now();

    function turn(now: number) {
      const t = 1 - Math.pow(1 - Math.min(1, Math.max(0, (now - start) / 530)), 3);
      center.value = [from[0] + delta * t, from[1] + (dest - from[1]) * t];
      draw();
      if (t < 1) anim = requestAnimationFrame(turn);
    }

    anim = requestAnimationFrame(turn);
  }

  let drag: { x: number; y: number; lon: number; lat: number; id: number } | null = null;

  function down(event: PointerEvent) {
    if (event.button !== 0 || !event.isPrimary) return;

    cancelAnimationFrame(anim);
    drag = {
      x: event.clientX,
      y: event.clientY,
      lon: center.value[0],
      lat: center.value[1],
      id: event.pointerId,
    };

    canvas.value?.setPointerCapture?.(event.pointerId);
    emit("grab");
  }

  function pointAt(lon: number, lat: number) {
    cancelAnimationFrame(anim);
    moved.value = true;
    center.value = [lon, clamp(lat)];
    draw();
  }

  function move(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return;

    const factor = 160 / Math.max(canvas.value?.clientWidth || 0, 180);
    pointAt(drag.lon - (e.clientX - drag.x) * factor, drag.lat + (e.clientY - drag.y) * factor);
  }

  function nudge(e: KeyboardEvent) {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;

    e.preventDefault();
    emit("grab");

    const [lon, lat] = center.value;
    pointAt(
      lon + (e.key === "ArrowLeft" ? -20 : e.key === "ArrowRight" ? 20 : 0),
      lat + (e.key === "ArrowUp" ? 15 : e.key === "ArrowDown" ? -15 : 0),
    );
  }

  watch(
    () => [props.lon, props.lat, props.selected, props.completed],
    () => aim(!!props.places),
  );
  watch(motion, () => aim());

  onMounted(() => {
    const surface = canvas.value;
    if (!surface) return;

    if (props.places) {
      resize = new ResizeObserver(([entry]) => {
        if (entry?.contentRect.width) globeWidth.value = entry.contentRect.width;
      });
      resize.observe(surface);
    }

    g = surface.getContext("2d");
    if (g) {
      const scale = surface.width / 480;
      g.scale(scale, scale);
      draw();
    }
  });

  onBeforeUnmount(() => {
    resize?.disconnect();
    cancelAnimationFrame(anim);
  });
</script>

<template>
  <div
    class="sphere"
    :class="{ travel: places }"
  >
    <div class="planet">
      <canvas
        ref="canvas"
        width="840"
        height="840"
        tabindex="0"
        role="img"
        :aria-label="label + '. Drag or use arrow keys to rotate.'"
        @pointerdown="down"
        @pointermove="move"
        @pointerup="drag = null"
        @lostpointercapture="drag = null"
        @pointercancel="drag = null"
        @keydown="nudge"
      ></canvas>

      <svg
        v-if="places"
        class="leaders"
        viewBox="0 0 480 480"
        aria-hidden="true"
      >
        <g
          v-for="pin in markers"
          :key="pin.id"
          :opacity="pin.visibility"
        >
          <template v-if="Math.hypot(pin.x - pin.baseX, pin.y - pin.baseY) > 6">
            <line
              :x1="pin.baseX"
              :y1="pin.baseY"
              :x2="pin.x"
              :y2="pin.y"
              stroke="#ffeec7"
              stroke-width="1.6"
            />
            <circle
              :cx="pin.baseX"
              :cy="pin.baseY"
              r="3.5"
              fill="#ffead1"
            />
          </template>
        </g>
      </svg>

      <button
        v-for="pin in markers"
        :key="pin.id"
        type="button"
        class="pin"
        :aria-label="'Visit ' + pin.label"
        :aria-pressed="pin.id === selected"
        :class="{ stamped: visited?.includes(pin.id) }"
        :style="{ left: pin.x / 4.8 + '%', top: pin.y / 4.8 + '%', '--visibility': pin.visibility }"
        @click="pin.id === selected ? aim(true) : emit('choose', pin.id)"
      >
        <span aria-hidden="true"></span>
      </button>

      <svg
        v-if="!places && marker.front"
        class="sat"
        viewBox="0 0 36 36"
        :style="{ left: marker.x / 4.8 + '%', top: marker.y / 4.8 + '%' }"
        aria-hidden="true"
      >
        <circle
          cx="18"
          cy="18"
          r="16"
          fill="#071f27"
          stroke="#ff9350"
          stroke-width="2"
        />

        <g
          transform="rotate(-32 18 18)"
          fill="#fff4cd"
        >
          <path d="M6 14h6v8H6zm18 0h6v8h-6zM9 17h18v2H9z" />
          <path
            d="M14 12h8v12h-8z"
            fill="#ff9050"
          />
        </g>
      </svg>
    </div>

    <div class="hint">
      <button
        v-if="moved"
        type="button"
        @click="aim(true)"
      >
        Recenter globe ↺</button
      ><span v-else>↔ Drag to spin{{ places ? " · Tap a pin" : "" }}</span>
    </div>
  </div>
</template>

<style scoped>
  .sphere {
    width: 100%;
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
    background: url("/art/stars.png") center/cover;
  }

  .sphere.travel {
    background: none;
  }

  .planet {
    position: relative;
    width: min(85%, 380px);
    aspect-ratio: 1;
  }

  .travel .planet {
    width: min(100%, 475px);
  }

  canvas {
    display: block;
    cursor: grab;
    touch-action: pan-y pinch-zoom;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    filter: drop-shadow(0 6px 16px #01151747);
  }

  canvas:active {
    cursor: grabbing;
  }

  .leaders {
    position: absolute;
    inset: 0;
    pointer-events: none;
    width: 100%;
    height: 100%;
  }

  .pin {
    position: absolute;
    transform: translate(-50%, -50%) scale(var(--visibility));
    opacity: var(--visibility);
    width: v-bind("pinDiameter + 'px'");
    aspect-ratio: 1;
    display: grid;
    place-items: center;
    border-radius: 50%;
  }

  .pin span {
    display: grid;
    place-items: center;
    width: 13px;
    height: 13px;
    border-radius: 100%;
    background: #fff4ce;
    box-shadow:
      0 0 0 2px #0d383a99,
      0 0 0 6px #ffffff20;
  }

  .pin.stamped span {
    background: #ffad6f;
  }

  .pin[aria-pressed="true"] span,
  .pin:hover span {
    background: var(--orange);
    box-shadow:
      0 0 0 3px #ffefc8,
      0 0 0 8px #ff915c66;
  }

  .pin[aria-pressed="true"] {
    z-index: 1;
  }

  .sat {
    position: absolute;
    transform: translate(-50%, -50%);
    pointer-events: none;
    width: 11%;
    filter: drop-shadow(0 0 5px #ff9744aa);
  }

  .hint {
    display: grid;
    place-items: center;
    min-height: 44px;
    font-size: 14px;
    font-weight: 500;
  }

  .hint button {
    min-height: 44px;
    text-decoration: underline;
    text-underline-offset: 4px;
  }
</style>
