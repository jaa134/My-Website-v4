<script setup lang="ts">
  import { start, tracks } from "~/data/datasets/tracks.json";

  const host = ref<HTMLElement>();
  const selected = ref(0);
  const globe = ref(true);
  const { earn } = useExpedition();
  const track = computed(() => tracks[selected.value]!);
  const elapsed = ref(0);
  const playing = ref(false);
  const speed = 240;
  let frame = 0;
  let observer: IntersectionObserver | undefined;

  // The world artwork uses an equirectangular projection. The same unwrapped
  // ground track is repeated on both sides so crossings stay continuous.
  const points = computed(() =>
    track.value.samples.map(([lon = 0, lat = 0, km = 0]) => ({
      x: 360 + lon / 50,
      y: 180 - lat / 50,
      km: km / 10,
    })),
  );
  const path = computed(() => points.value.map((p) => p.x.toFixed(2) + "," + p.y.toFixed(2)));
  const whole = computed(() => path.value.join(" "));
  const position = computed(() => {
    const samples = points.value;
    const phase = (elapsed.value / track.value.duration) * (samples.length - 1);
    const i = Math.min(samples.length - 2, Math.floor(phase));
    const a = samples[i]!,
      b = samples[i + 1]!;
    const blend = (v: number, w: number) => v + (w - v) * (phase - i);
    const x = blend(a.x, b.x),
      y = blend(a.y, b.y);
    const lon = (((x % 720) + 720) % 720) / 2 - 180,
      lat = 90 - y / 2;
    return {
      x,
      y,
      longitude: lon,
      latitude: lat,
      km: Math.round(blend(a.km, b.km)),
      lat: Math.abs(lat).toFixed(1) + "°" + (lat < 0 ? "S" : "N"),
      lon: Math.abs(lon).toFixed(1) + "°" + (lon < 0 ? "W" : "E"),
      angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
      trail: path.value.slice(0, i + 1).join(" ") + " " + x.toFixed(2) + "," + y.toFixed(2),
    };
  });
  const instant = computed(() => new Date(Date.parse(start) + Math.round(elapsed.value) * 1000));
  const clock = computed(() => instant.value.toISOString().slice(11, 19));
  const day = computed(() =>
    instant.value.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }),
  );
  const ended = computed(() => elapsed.value >= track.value.duration);
  const buttonLabel = computed(() => (playing.value ? "Pause" : ended.value ? "Replay" : "Play"));

  watch(ended, (done) => {
    if (done) earn("orbit");
  });
  function pause() {
    playing.value = false;
    cancelAnimationFrame(frame);
  }
  function select(i: number) {
    if (i === selected.value) return;
    pause();
    selected.value = i;
    elapsed.value = 0;
  }
  function toggle() {
    if (playing.value) return pause();
    if (ended.value) elapsed.value = 0;
    const initial = elapsed.value;
    const began = performance.now();
    playing.value = true;
    function step(now: number) {
      if (!playing.value) return;
      elapsed.value = Math.min(track.value.duration, initial + (Math.max(0, now - began) * speed) / 1000);
      if (ended.value) pause();
      else frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  }
  function seek(event: Event) {
    pause();
    elapsed.value = (event.target as HTMLInputElement).valueAsNumber;
  }
  function handleVisibility() {
    if (document.hidden) pause();
  }
  onMounted(() => {
    document.addEventListener("visibilitychange", handleVisibility);
    if (host.value && "IntersectionObserver" in window) {
      observer = new IntersectionObserver((entries) => {
        if (!entries[0]?.isIntersecting) pause();
      });
      observer.observe(host.value);
    }
  });
  onBeforeUnmount(() => {
    pause();
    observer?.disconnect();
    document.removeEventListener("visibilitychange", handleVisibility);
  });
</script>
<template>
  <section
    ref="host"
    class="replay"
    aria-label="NoradTrack orbit simulation"
  >
    <div class="legend">
      <span>Orbit simulation</span>
      <time :datetime="start.slice(0, 10)">{{ day }}</time>
    </div>
    <div
      class="targets"
      role="group"
      aria-label="Choose a satellite"
    >
      <button
        v-for="(item, i) in tracks"
        :key="item.id"
        type="button"
        :aria-pressed="selected === i"
        @click="select(i)"
      >
        {{ item.name }}
      </button>
    </div>
    <div
      class="views"
      role="group"
      aria-label="Display mode"
    >
      <button
        :aria-pressed="globe"
        @click="globe = true"
      >
        Globe
      </button>
      <button
        :aria-pressed="!globe"
        @click="globe = false"
      >
        Map
      </button>
    </div>
    <GeoGlobe
      v-if="globe"
      :key="track.id"
      :lon="position.longitude"
      :lat="position.latitude"
      :label="track.name + ' ground track'"
      :route="track.samples"
      :completed="elapsed / track.duration"
      @grab="pause"
    />
    <div
      v-else
      class="map"
    >
      <svg
        viewBox="0 0 720 360"
        aria-hidden="true"
        focusable="false"
      >
        <g
          v-for="offset in [-720, 0, 720]"
          :key="offset"
          :transform="'translate(' + offset + ' 0)'"
        >
          <polyline
            :points="whole"
            fill="none"
            stroke="#fff4ce"
            stroke-opacity=".88"
            stroke-width="2.5"
            stroke-dasharray="6 7"
          />
          <polyline
            :points="position.trail"
            fill="none"
            stroke="#ff9256"
            stroke-width="4.3"
            stroke-linejoin="round"
            stroke-linecap="round"
          />
          <g :transform="'translate(' + position.x + ' ' + position.y + ')'">
            <circle
              r="28"
              fill="#ff9256"
              opacity=".18"
            />
            <circle
              r="18"
              fill="#061f28"
              stroke="#ff9256"
              stroke-width="2.4"
            />
            <g
              :transform="'rotate(' + position.angle + ')'"
              fill="#fff2d5"
            >
              <path
                d="M-4-5H4L8 0 4 5H-4Z"
                fill="#ff9256"
              />
              <path d="M-7-12H5V-7H-7ZM-7 7H5V12H-7Z" />
              <path
                stroke="#fff2d5"
                stroke-width="2"
                d="M-1-4V-8M-1 4V8"
              />
            </g>
          </g>
        </g>
      </svg>
    </div>
    <div
      class="status"
      role="group"
      :aria-label="track.name + ' position'"
    >
      <span>{{ position.lat }} &nbsp;{{ position.lon }}</span>
      <span>{{ position.km }} km up</span>
    </div>
    <div class="transport">
      <button
        type="button"
        class="play"
        :aria-label="buttonLabel + ' ' + track.name + ' orbit'"
        @click="toggle"
      >
        <svg
          viewBox="0 0 20 20"
          aria-hidden="true"
        >
          <path
            v-if="playing"
            fill="currentColor"
            d="M4 3h4v14H4zm8 0h4v14h-4z"
          />
          <path
            v-else-if="ended"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            d="M3 9a7 7 0 1 1 1 5M3 3v6h6"
          />
          <path
            v-else
            fill="currentColor"
            d="M5 2l13 8-13 8z"
          />
        </svg>
        {{ buttonLabel }}
      </button>
      <div class="timeline">
        <div class="scale">
          <time :datetime="instant.toISOString()">{{ clock }} UTC</time><span>×{{ speed }}</span>
        </div>
        <input
          type="range"
          min="0"
          :max="track.duration"
          step="1"
          :value="Math.round(elapsed)"
          :style="{ '--progress': (elapsed / track.duration) * 100 + '%' }"
          :aria-label="track.name + ' orbit time'"
          :aria-valuetext="
            clock + ' UTC, ' + position.lat + ', ' + position.lon + ', altitude ' + position.km + ' kilometres'
          "
          @pointerdown="pause"
          @input="seek"
        />
      </div>
    </div>
  </section>
</template>
<style scoped>
  .replay {
    width: 100%;
    min-width: 0;
    color: var(--cream);
    container-type: inline-size;
  }
  .legend,
  .scale,
  .status {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    font: 500 clamp(11px, 2.4cqw, 14px)/1.4 var(--mono);
    font-variant-numeric: tabular-nums;
  }
  .legend {
    color: #b6d4c8;
  }
  .legend span {
    color: #ffc69a;
    text-transform: uppercase;
    letter-spacing: 0.07em;
  }
  .targets {
    margin: 14px 0 16px;
    display: flex;
    gap: 7px;
  }
  .targets button {
    flex: 1;
    border-radius: 6px;
    min-height: 44px;
    border: 1px solid #8bb5a777;
    color: #e3eee5;
    font-size: clamp(14px, 3cqw, 17px);
    font-weight: 500;
  }
  .targets button:hover {
    border-color: #f7e9cd;
  }
  .targets button[aria-pressed="true"] {
    background: var(--cream);
    color: var(--ink);
    font-weight: 700;
  }
  .views {
    display: flex;
    gap: 1.4em;
    justify-content: center;
    margin: -9px 0 6px;
  }
  .views button {
    min-height: 44px;
    font-size: 14px;
    font-weight: 700;
    color: #b2cec6;
  }
  .views button[aria-pressed="true"] {
    color: var(--cream);
    text-decoration: underline;
    text-decoration-color: #ff9256;
    text-underline-offset: 6px;
    text-decoration-thickness: 2px;
  }
  .map {
    width: 100%;
    aspect-ratio: 2;
    overflow: hidden;
    border-radius: 8px;
    position: relative;
    background: #072328 url("/art/world.svg") center/100% 100% no-repeat;
  }
  .map:after {
    content: "";
    position: absolute;
    inset: 0;
    box-shadow: inset 0 0 0 1px #89c6b545;
    border-radius: inherit;
    pointer-events: none;
  }
  .map svg {
    width: 100%;
    height: auto;
    overflow: hidden;
  }
  .status {
    color: #c5e0d5;
    padding: 10px 1px 0;
  }
  .status span:last-child {
    color: #ffbf93;
  }
  .transport {
    display: flex;
    align-items: center;
    gap: clamp(12px, 4cqw, 24px);
    margin-top: 18px;
  }
  .play {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    background: #ff955f;
    border-radius: 26px;
    min-width: 104px;
    min-height: 46px;
    font-weight: 700;
    color: #0b3032;
    font-size: 15px;
  }
  .play svg {
    width: 17px;
    height: 17px;
  }
  .play:hover {
    background: var(--cream);
  }
  .timeline {
    flex: 1;
    min-width: 0;
  }
  .scale {
    margin-bottom: -6px;
    color: #c5e0d5;
    pointer-events: none;
  }
  .scale span {
    color: var(--cream);
  }
  input {
    display: block;
    cursor: pointer;
    appearance: none;
    min-width: 0;
    width: 100%;
    height: 44px;
    margin: 0;
    padding: 0;
    background: linear-gradient(to right, #ff995d var(--progress), #63827d var(--progress)) center / 100% 4px no-repeat;
    accent-color: #ffa165;
  }
  input::-webkit-slider-thumb {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    appearance: none;
    background: var(--cream);
    border: 2px solid #ff995d;
  }
  input::-moz-range-thumb {
    width: 15px;
    height: 15px;
    border-radius: 50%;
    background: var(--cream);
    border: 2px solid #ff995d;
  }
  input::-moz-range-track {
    background: transparent;
  }
  @container (max-width:320px) {
    .play {
      min-width: 88px;
      font-size: 14px;
    }
    .play svg {
      width: 14px;
    }
  }
</style>
