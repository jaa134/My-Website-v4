<script setup lang="ts">
  const props = defineProps<{
    net: number;
    readings: number[];
    charge: number;
    solar: number;
    elapsed: number;
    inShadow: boolean;
  }>();

  const plot = computed(() => props.readings.map((w, i) => i * 8 + "," + (24 - w * 0.53).toFixed(1)).join(" "));
</script>

<template>
  <div class="power">
    <div class="power-line">
      <span>Net power</span>
      <strong>{{ net > 0 ? "+" : "−" }}{{ Math.abs(net) }} W</strong>
    </div>

    <svg
      viewBox="0 0 280 88"
      preserveAspectRatio="none"
      aria-hidden="true"
      class="plot"
    >
      <defs>
        <linearGradient
          id="net-fill"
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop
            stop-color="currentColor"
            stop-opacity=".35"
          />
          <stop
            offset="1"
            stop-color="currentColor"
            stop-opacity="0"
          />
        </linearGradient>
      </defs>

      <path
        d="M0 0H280M0 44H280M0 88H280M0 0V88M56 0V88M112 0V88M168 0V88M224 0V88M280 0V88"
        stroke="#b0d9ff"
        opacity=".12"
      />
      <path
        d="M0 24H280"
        stroke="#bedcf9"
        stroke-dasharray="3 4"
        opacity=".6"
      />

      <polygon
        :points="'0,88 ' + plot + ' 280,88'"
        fill="url(#net-fill)"
      />
      <polyline
        :points="plot"
        fill="none"
        stroke="currentColor"
        stroke-width="2.2"
        stroke-linejoin="round"
        vector-effect="non-scaling-stroke"
      />
    </svg>
  </div>

  <dl>
    <div>
      <dt>Battery</dt>
      <dd>{{ charge.toFixed(1) }}%</dd>
    </div>
    <div>
      <dt>Solar output</dt>
      <dd>{{ solar }} W</dd>
    </div>
    <div>
      <dt>Temperature</dt>
      <dd>{{ (24 + Math.sin(elapsed * 0.24) * 0.5 - (inShadow ? 1.3 : 0)).toFixed(1) }} °C</dd>
    </div>
    <div>
      <dt>Signal</dt>
      <dd>{{ 97 + Math.round(Math.sin(elapsed * 0.7)) }}%</dd>
    </div>
  </dl>
</template>

<style scoped>
  .power-line,
  dl div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5em;
  }

  .power-line strong {
    font: var(--power-font);
    color: var(--value);
    white-space: nowrap;
  }

  dd {
    font: var(--reading-font);
    white-space: nowrap;
  }

  .plot {
    width: 100%;
    height: clamp(56px, 9vh, 108px);
    color: var(--value);
    margin: 1em 0 0.6em;
    overflow: visible;
  }

  dl div {
    padding: 0.58em 0;
    border-bottom: 1px solid var(--line);
  }

  dl div:last-child {
    border: none;
    padding-bottom: 0;
  }

  dt {
    color: var(--dim);
  }

  @media (max-width: 900px), (max-height: 560px) {
    .power {
      min-width: 0;
    }

    dl div {
      padding: 0.34em 0;
    }

    dl div:first-child {
      padding-top: 0;
    }

    .plot {
      height: 70px;
      margin: 0.85em 0 0;
    }
  }

  @media (max-width: 620px) and (height > 560px) {
    .plot {
      height: 46px;
    }

    dl {
      display: grid;
      grid-template-columns: 1fr 1fr;
      column-gap: 1.15em;
      row-gap: 0.46em;
      border-top: 1px solid var(--line);
      margin-top: 10px;
      padding-top: 10px;
    }

    dl div {
      padding: 0;
      border: 0;
      font-size: 13px;
    }
  }

  @media (max-width: 374px) {
    dl {
      column-gap: 10px;
    }

    dl div {
      display: block;
      font-size: 12px;
    }
  }

  @media (max-height: 680px) and (max-width: 900px), (max-height: 560px) {
    .plot {
      height: 34px;
      margin-top: 6px;
    }
  }

  @media (max-height: 370px), (max-width: 620px) and (max-height: 560px) {
    .power-line {
      flex-wrap: wrap;
      gap: 0 4px;
      font-size: 12px;
    }

    dl {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px 8px;
    }

    dl div {
      display: block;
      border: 0;
      padding: 0;
      font-size: 12px;
    }
  }
</style>
