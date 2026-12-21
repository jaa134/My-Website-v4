<script setup lang="ts">
  import { quietOccupancy } from "~/data/patches";

  // Illustrative samples at two-hour intervals, from 6 AM to 10 PM.
  const buildings = [
    { name: "Gym", x: 160, y: 155, samples: [18, 71, 46, 62, 35, 75, 92, 64, 19] },
    { name: "Library", x: 278, y: 101, samples: [5, 22, 58, 64, 85, 70, 59, 81, 45] },
    { name: "Café", x: 395, y: 155, samples: [11, 68, 49, 95, 64, 38, 24, 11, 0] },
    { name: "Student center", x: 278, y: 210, samples: [7, 31, 54, 88, 73, 61, 48, 27, 12] },
    { name: "Dining hall", x: 160, y: 265, samples: [3, 83, 33, 92, 30, 26, 88, 35, 6] },
    { name: "Study hall", x: 395, y: 265, samples: [2, 14, 55, 47, 82, 77, 62, 71, 35] },
  ];

  const { earn } = useExpedition();
  const hour = ref(18);
  const selected = ref(0);

  const time = computed(() => {
    const value = hour.value;
    return (Math.floor(value) % 12 || 12) + (value % 1 ? ":30" : ":00") + (value < 12 ? " AM" : " PM");
  });

  const blocks = computed(() =>
    buildings.map((b) => {
      const t = (hour.value - 6) / 2,
        i = Math.min(Math.floor(t), b.samples.length - 2);
      const count = Math.round(b.samples[i]! * (1 - t + i) + b.samples[i + 1]! * (t - i));
      const color = count < quietOccupancy ? "#80e4bf" : count < 65 ? "#ffd18a" : "#ff884c";
      return { ...b, count, color, height: 14 + count * 0.65 };
    }),
  );

  // Paint the map back to front, preserving each building’s original number and control index.
  const mapBlocks = computed(() => [...blocks.value.entries()].sort(([, a], [, b]) => a.y - b.y));
  const current = computed(() => blocks.value[selected.value]!);

  watch(current, (building) => {
    if (building.count < quietOccupancy) earn("campus");
  });
</script>

<template>
  <div
    class="campus"
    role="group"
    aria-label="Campus occupancy simulator"
  >
    <div class="display-row">
      <strong aria-live="polite"
        >{{ current.name }} <span :style="{ color: current.color }">{{ current.count }}% full</span></strong
      ><small>Simulated data</small>
    </div>

    <svg
      viewBox="0 0 555 330"
      class="campus-map"
      aria-hidden="true"
    >
      <path
        fill="#74a9a0"
        d="M22 159 278 47l255 112v12L278 300 22 171Z"
      />
      <path
        fill="#f8ecd0"
        d="M22 159 278 32l255 127-255 128Z"
      />

      <g
        v-for="[i, b] in mapBlocks"
        :key="b.name"
        :transform="'translate(' + b.x + ' ' + b.y + ')'"
        class="building"
        @click="selected = i"
      >
        <path
          d="M-109 0 0-51 109 0 0 51Z"
          fill="#9bc5a7"
          :stroke="selected === i ? '#ff6025' : 'none'"
          stroke-width="5"
        />
        <path
          d="M-96 0 0-45 96 0 0 45Z"
          fill="#afcfac"
        />
        <path
          d="M-53 0 0-25 53 0 0 25Z"
          fill="#2d6059"
          opacity=".6"
          transform="translate(19 2)"
        />

        <g :fill="b.color">
          <path :d="'M-50 0v-' + b.height + 'l50 23v' + b.height + 'Z'" />
          <path :d="'M50 0v-' + b.height + 'l-50 23v' + b.height + 'Z'" />
          <path
            :d="'M50 0v-' + b.height + 'l-50 23v' + b.height + 'Z'"
            fill="#091d36"
            opacity=".35"
          />

          <g :transform="'translate(0 -' + b.height + ')'">
            <path
              d="M-50 0 0-23 50 0 0 23Z"
              stroke="#fff4cb"
              stroke-width="2"
            />
            <path
              d="M-44 12l38 17m12 0 38-17"
              stroke="#092e32"
              stroke-dasharray="6 3"
              stroke-width="5"
              opacity=".65"
            />

            <text
              y="6"
              text-anchor="middle"
              font-size="19"
              font-weight="700"
              fill="#092e32"
            >
              {{ i + 1 }}
            </text>
          </g>
        </g>
      </g>

      <g fill="#397268">
        <path
          v-for="spot in ['63 170', '88 183', '466 178', '480 165', '252 256', '298 254', '279 270']"
          :key="spot"
          :transform="'translate(' + spot + ')'"
          d="M0-33 12-10H6L15 0 0 5-14 0-6-10H-11Z"
        />
      </g>
    </svg>

    <div
      class="buildings"
      role="group"
      aria-label="Choose a building"
    >
      <button
        v-for="(b, i) in buildings"
        :key="b.name"
        :aria-pressed="i === selected"
        @click="selected = i"
      >
        <span>{{ i + 1 }}</span>{{ b.name }}
      </button>
    </div>

    <label
      class="display-row"
      for="campus-hour"
      ><span>Time of day</span><strong>{{ time }}</strong></label
    >

    <input
      id="campus-hour"
      v-model.number="hour"
      type="range"
      min="6"
      max="22"
      step=".5"
      :aria-valuetext="time"
    />

    <div class="quick">
      <button
        v-for="(h, i) in [6, 12, 18, 22]"
        :key="h"
        @click="hour = h"
      >
        {{ ["6 AM", "Noon", "6 PM", "10 PM"][i] }}
      </button>
    </div>
  </div>
</template>

<style scoped>
  .campus {
    width: min(100%, 590px);
  }

  .display-row,
  .quick {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 5px;
  }

  strong {
    font-size: clamp(18px, 1.55vw, 26px);
    letter-spacing: -0.03em;
  }

  small,
  .quick,
  button span {
    font: 500 12px var(--mono);
    color: #bdd7cd;
  }

  .campus-map {
    width: 100%;
    filter: drop-shadow(0 14px 18px #02101277);
  }

  .building {
    cursor: pointer;
  }

  .building:hover {
    filter: brightness(1.12);
  }

  .buildings {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 6px;
    margin-bottom: 22px;
  }

  .buildings button {
    font-size: clamp(13px, 1vw, 17px);
    border-radius: 7px;
    border: 1px solid #acdacf66;
    min-height: 44px;
  }

  .buildings button span {
    margin-right: 0.4em;
    color: inherit;
  }

  .buildings button[aria-pressed="true"] {
    background: var(--cream);
    color: var(--pine);
  }

  input {
    width: 100%;
    height: 36px;
    accent-color: #ff8e4b;
    cursor: pointer;
    margin: 0;
    display: block;
  }

  .quick button {
    min-width: 44px;
    min-height: 44px;
  }

  .quick button:hover {
    text-decoration: underline;
  }

  @media (max-width: 490px), (min-width: 801px) and (max-width: 990px) {
    .buildings {
      grid-template-columns: 1fr 1fr;
    }
  }
</style>
