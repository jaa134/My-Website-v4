<script setup lang="ts">
  import { geoOrthographic, geoPath, geoGraticule, geoDistance } from "d3-geo";
  import land from "~/data/datasets/land.json";
  import { layoutPins } from "~/scene/passportPins";
  type Place = { id: string; label: string; lon: number; lat: number };
  const props = defineProps<{
    lon: number;
    lat: number;
    label: string;
    places?: Place[];
    selected?: string;
    visited?: string[];
    route?: number[][];
    completed?: number;
  }>();
  const emit = defineEmits<{ choose: [id: string]; grab: [] }>();
  const canvas = ref<HTMLCanvasElement>();
  const center = ref<[number, number]>([props.lon, props.lat]);
  const drawing = geoOrthographic().translate([240, 240]).scale(220).precision(0.65).clipAngle(90);
  const grid = geoGraticule().step([30, 30])();
  const flight = computed(
    () => props.route?.map(([lon = 0, lat = 0]) => [lon / 100, lat / 100] as [number, number]) ?? [],
  );
  const motion = inject<Ref<boolean>>("motion", ref(true));
  const moved = ref(false);
  const radius = 220;
  const point = ([lon, lat]: [number, number]) => {
    const rotation = center.value;
    const coords = drawing.rotate([-rotation[0], -rotation[1]])([lon, lat])!;
    const distance = geoDistance(rotation, [lon, lat]);
    return { x: coords[0], y: coords[1], front: distance < Math.PI / 2, depth: Math.cos(distance) };
  };
  const markers = computed(() =>
    layoutPins(
      (props.places ?? []).map((p) => ({ ...p, ...point([p.lon, p.lat]) })),
      radius,
    ),
  );
  const marker = computed(() => point([props.lon, props.lat]));
  let g: CanvasRenderingContext2D | null = null,
    anim = 0;
  function draw() {
    if (!g) return;
    const c = g;
    c.clearRect(0, 0, 480, 480);
    drawing.rotate([-center.value[0], -center.value[1]]);
    const path = geoPath(drawing, c);
    c.save();
    c.beginPath();
    c.arc(240, 240, radius, 0, 2 * Math.PI);
    c.clip();
    const ocean = c.createRadialGradient(145, 107, 12, 240, 240, 258);
    ocean.addColorStop(0, "#245f72");
    ocean.addColorStop(1, "#061f33");
    c.fillStyle = ocean;
    c.fillRect(0, 0, 480, 480);
    c.beginPath();
    path({ type: "MultiPolygon", coordinates: land });
    c.fillStyle = props.places ? "#69b29d" : "#438c83";
    c.fill();
    c.strokeStyle = "#b5dacf";
    c.lineWidth = 0.7;
    c.stroke();
    c.beginPath();
    path(grid);
    c.strokeStyle = "#bdebe74d";
    c.lineWidth = 0.82;
    c.stroke();
    const shadow = c.createRadialGradient(135, 170, 42, 203, 213, 271);
    shadow.addColorStop(0, "#ccf7de13");
    shadow.addColorStop(0.64, "#12213700");
    shadow.addColorStop(0.96, "#020d25b0");
    shadow.addColorStop(1, "#86d9ff88");
    c.fillStyle = shadow;
    c.fillRect(0, 0, 480, 480);
    const full = flight.value;
    if (full.length) {
      c.lineCap = "round";
      c.beginPath();
      path({ type: "LineString", coordinates: full });
      c.strokeStyle = "#fff1cacc";
      c.lineWidth = 2.4;
      c.setLineDash([4, 6]);
      c.stroke();
      const last = Math.floor((props.completed ?? 0) * (full.length - 1));
      c.setLineDash([]);
      c.lineWidth = 4;
      c.strokeStyle = "#ff9256";
      c.beginPath();
      path({ type: "LineString", coordinates: [...full.slice(0, last + 1), [props.lon, props.lat]] });
      c.stroke();
    }
    c.restore();
    c.beginPath();
    c.arc(240, 240, radius, 0, Math.PI * 2);
    c.strokeStyle = "#99e5ea";
    c.lineWidth = 1.3;
    c.stroke();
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
    g = canvas.value?.getContext("2d") ?? null;
    if (g) {
      const scale = canvas.value!.width / 480;
      g.scale(scale, scale);
      draw();
    }
  });
  onBeforeUnmount(() => cancelAnimationFrame(anim));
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
    width: clamp(24px, 10%, 44px);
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
