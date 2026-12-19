<script setup lang="ts">
  import { systems, type System } from "~/composables/useMission";

  defineProps<{
    canSelect: boolean;
    selected?: System;
    stable: boolean;
    draw: number;
  }>();
  const emit = defineEmits<{ select: [system: System] }>();
</script>

<template>
  <button
    v-for="item in systems"
    :key="item.id"
    class="subsystem"
    :data-system="item.id"
    :disabled="!canSelect"
    :aria-pressed="selected?.id === item.id && !stable"
    @click="emit('select', item)"
  >
    <svg
      width="24"
      viewBox="0 0 24 24"
      stroke="currentColor"
      fill="none"
      stroke-width="1.5"
      aria-hidden="true"
    >
      <path
        v-if="item.id === 'computer'"
        d="M5 5h14v14H5zM9 9h6v6H9zM8 2v3m8-3v3M8 19v3m8-3v3M2 8h3m-3 8h3m14-8h3m-3 8h3"
      />
      <g v-else-if="item.id === 'camera'">
        <circle
          cx="12"
          cy="12"
          r="9.5"
        />
        <circle
          cx="12"
          cy="12"
          r="5.5"
        />
        <path d="M9.5 12a2.5 2.5 0 0 1 2.5-2.5" />
      </g>
      <path
        v-else
        d="M5 6a9 9 0 0 0 13 13L5 6Zm6 7 4-4M12 5a7 7 0 0 1 7 7M12 2a10 10 0 0 1 10 10M9 18l-3 4h9l-2-3"
      />
    </svg>
    <span>{{ item.name }}</span>
    <b>{{ stable && selected?.id === item.id ? "Off" : item.watts + " W" }}</b>
    <i
      ><i
        :style="{
          width: (stable && selected?.id === item.id ? 0 : (item.watts / draw) * 100) + '%',
        }"
      ></i
    ></i>
  </button>
  <div class="total">
    <span>Power use</span><b>{{ draw }} W</b>
  </div>
</template>

<style scoped>
  .subsystem {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: 0.55em;
    padding: 0.92em 0.45em;
    font-weight: 500;
    text-align: left;
    width: 100%;
    border: 1px solid transparent;
    border-radius: 6px;
    transition: background 0.25s;
  }
  .subsystem svg {
    width: 1.35em;
    color: var(--dim);
  }
  .subsystem b {
    font: var(--reading-font);
    font-size: 0.95em;
    white-space: nowrap;
  }
  .subsystem > i {
    height: 4px;
    grid-column: 2/-1;
    background: #a5dafa26;
  }
  .subsystem > i > i {
    display: block;
    height: 100%;
    background: #8ecde9;
    transition: width 0.6s;
  }
  .subsystem:disabled {
    cursor: default;
    opacity: 1;
  }
  .subsystem:enabled {
    border-color: var(--line);
    background: #17314a7a;
  }
  .subsystem + .subsystem {
    margin-top: 0.4em;
  }
  .subsystem[aria-pressed="true"],
  .subsystem:enabled:hover {
    border-color: var(--ember);
    background: #ff905117;
  }
  .subsystem[aria-pressed="true"] > i > i {
    background: var(--ember);
  }
  .total b {
    font: var(--power-font);
    color: var(--value);
    white-space: nowrap;
  }
  .total {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5em;
    border-top: 1px solid var(--line);
    padding-top: 0.9em;
    margin-top: 1em;
  }
  @media (max-width: 1160px) {
    .subsystem {
      font-size: 13px;
      gap: 0.48em;
    }
  }
  @media (max-width: 900px), (max-height: 560px) {
    .subsystem {
      grid-template-columns: auto minmax(108px, 1fr) 1fr 44px;
      min-height: 44px;
      padding: 0.5em 0.7em;
      gap: 0.75em;
      font-size: 14px;
    }
    .subsystem > i {
      grid-area: 1 / 3 / 2 / 4;
    }
    .subsystem b {
      grid-column: 4;
      text-align: right;
    }
    .total {
      margin-top: 10px;
      padding-top: 8px;
    }
  }
  @media (max-width: 374px) {
    .subsystem {
      font-size: 13px;
      gap: 0.5em;
      grid-template-columns: auto 1fr auto;
    }
    .subsystem b {
      grid-column: 3;
    }
    .subsystem > i {
      display: none;
    }
  }
</style>
