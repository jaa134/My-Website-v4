<script setup lang="ts">
  import { limit, type LogEntry, type Phase, type System } from "~/composables/useMission";

  const props = defineProps<{
    phase: Phase;
    selected?: System;
    projected: number;
    draw: number;
    log: LogEntry[];
    stable: boolean;
    warning: boolean;
    previouslyEarned: boolean;
    showSystems: boolean;
  }>();
  const emit = defineEmits<{ inspect: []; replay: []; proceed: [] }>();

  const selectedSystem = computed(() => {
    if (!props.selected) throw new Error("Command review needs a selected system");
    return props.selected;
  });

  const status = computed(() => {
    switch (props.phase) {
      case "sun":
        return {
          title: "You’re on shift.",
          message:
            "Kestrel is about to enter Earth’s shadow. Watch the solar output and keep battery draw under " +
            limit +
            " W.",
          action: "Enter eclipse",
        };

      case "alert":
        return {
          title: "Power anomaly",
          message:
            "The solar arrays are in shadow. The battery is supplying " +
            props.draw +
            " W, well above its " +
            limit +
            " W limit.",
          action: "Investigate",
        };

      case "inspect":
        return {
          title: "Find the excess load",
          message:
            "Select one system to switch off. Keep the spacecraft in contact and bring power use below " +
            limit +
            " W.",
          action: "",
        };

      case "review":
        return {
          title: "Shut down the " + selectedSystem.value.name.toLowerCase() + "?",
          message:
            selectedSystem.value.role + " Projected draw is " + props.projected + " W against a " + limit + " W limit.",
          action: "Send command",
        };

      case "uplink":
        return {
          title: "Sending command…",
          message: "Waiting for the spacecraft to confirm the change.",
          action: "Transmitting",
        };

      case "rejected":
        return {
          title: "Command blocked",
          message:
            selectedSystem.value.role +
            " You’d still draw " +
            props.projected +
            " W. Pick a larger load to reach " +
            limit +
            " W.",
          action: "Try again",
        };

      case "stable":
        return {
          title: "Power stabilized",
          message:
            "Camera off. The battery now supplies just " +
            props.draw +
            " W, enough to keep Kestrel flying until sunrise.",
          action: "Return to site",
        };

      default:
        throw new Error(`Unknown mission phase: ${props.phase satisfies never}`);
    }
  });

  const feed = ref<HTMLDetailsElement>();

  function revealLog() {
    if (feed.value?.open) feed.value.scrollIntoView({ block: "nearest", behavior: "instant" });
  }

  function closeLog() {
    if (feed.value) feed.value.open = false;
  }

  defineExpose({ closeLog });
</script>

<template>
  <div class="briefing">
    <div class="brief">
      <div class="label">
        <span
          v-if="warning"
          aria-hidden="true"
          >⚠</span
        >
        {{ stable ? "Mission complete" : warning ? "Battery alert" : "Flight briefing" }}
      </div>

      <div
        role="status"
        aria-atomic="true"
      >
        <h3>{{ status.title }}</h3>
        <p>{{ status.message }}</p>
      </div>
    </div>

    <div
      v-if="stable"
      class="reward"
    >
      <PatchIcon icon="control" />
      <span>{{ previouslyEarned ? "Patch collected" : "Patch earned" }}<strong>Flight Director</strong></span>
    </div>

    <div class="actions">
      <button
        v-if="phase === 'review'"
        class="secondary"
        @click="emit('inspect')"
      >
        Change system
      </button>

      <button
        v-if="stable"
        class="secondary"
        @click="emit('replay')"
      >
        Replay
      </button>

      <button
        v-if="phase === 'inspect' && showSystems"
        class="primary see-systems"
        @click="emit('inspect')"
      >
        View systems →
      </button>

      <button
        v-if="status.action"
        class="primary"
        :disabled="phase === 'uplink'"
        @click="emit('proceed')"
      >
        {{ status.action }}
        <span
          v-if="phase !== 'uplink'"
          aria-hidden="true"
          >→</span
        >
      </button>
    </div>
  </div>

  <details
    ref="feed"
    class="feed"
    @toggle="revealLog"
  >
    <summary>Mission log <span aria-hidden="true"></span></summary>

    <ol>
      <li
        v-for="(event, i) in log"
        :key="i"
      >
        <time>{{ event.time }}</time>{{ event.message }}
      </li>
    </ol>
  </details>
</template>

<style scoped>
  .see-systems {
    display: none;
  }

  .briefing {
    position: relative;
    background: linear-gradient(110deg, #10283f, #081729);
    border-radius: 6px;
    border: 1px solid var(--line);
    padding: clamp(20px, 2vw, 36px);
    display: flex;
    align-items: center;
    gap: clamp(14px, 2.4vw, 42px);
  }

  .brief {
    flex: 1;
    min-width: 0;
  }

  .brief .label {
    color: var(--ember);
    min-height: 18px;
  }

  .brief .label span {
    font-size: 21px;
    line-height: 1;
  }

  .warning .briefing {
    border-color: #ff955e69;
  }

  .warning .brief .label:before {
    display: none;
  }

  .stable .brief .label {
    color: var(--mint);
  }

  .stable .brief .label:before {
    background: currentColor;
  }

  .brief h3 {
    margin: 0.24em 0 0.23em;
    font-size: clamp(24px, 2.12vw, 40px);
    color: var(--cream);
  }

  .brief p {
    color: #c1d7e9;
    max-width: 69ch;
    text-wrap: pretty;
  }

  .actions,
  .reward {
    display: flex;
    align-items: center;
    gap: 1em;
  }

  .actions {
    flex-wrap: wrap;
    justify-content: flex-end;
  }

  .actions:empty {
    display: none;
  }

  .actions button {
    min-height: 46px;
    border-radius: 60px;
    padding: 0.82em 1.35em;
    font-weight: 700;
    line-height: 1.2;
  }

  .primary {
    background: var(--ember);
    color: #0b1624;
  }

  .primary span {
    margin-left: 0.75em;
  }

  .primary:hover {
    background: #ffb885;
  }

  .primary:disabled {
    opacity: 0.8;
    cursor: wait;
  }

  .secondary {
    border: 1px solid #a7c6e272;
  }

  .secondary:hover {
    background: #a7c6e21c;
  }

  .reward {
    font-size: 0.9em;
    color: var(--dim);
    gap: 0.8em;
  }

  .reward svg {
    background: #bd4e24;
    border-radius: 50%;
    width: clamp(44px, 4.6vw, 74px);
    color: var(--cream);
    animation: badge-in 0.52s ease-out;
  }

  @keyframes badge-in {
    from {
      transform: scale(0.74) rotate(-18deg);
      opacity: 0;
    }
  }

  .reward strong {
    display: block;
    font-size: 1.16em;
    color: var(--cream);
  }

  .feed summary {
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 10px;
    list-style: none;
    color: var(--dim);
    width: fit-content;
    min-height: 48px;
  }

  summary::-webkit-details-marker {
    display: none;
  }

  .feed summary span:after {
    content: "+";
    font-size: 17px;
  }

  .feed[open] summary span:after {
    content: "−";
  }

  .feed ol {
    list-style: none;
    padding: 0;
    margin: 0;
    border-top: 1px solid var(--line);
  }

  .feed li {
    display: flex;
    gap: 1em;
    padding: 0.65em 0;
    font-size: 0.9em;
    border-bottom: 1px solid var(--line);
  }

  .feed time {
    font-family: var(--mono);
    color: var(--mint);
  }

  @media (max-width: 1160px) {
    .briefing {
      gap: 16px;
    }

    .actions {
      gap: 0.7em;
    }

    .actions button {
      padding: 0.79em 1.1em;
    }
  }

  @media (max-width: 900px), (max-height: 560px) {
    .briefing {
      flex-wrap: wrap;
      padding: 17px;
    }

    .brief {
      flex: 1 0 min(100%, 350px);
    }

    .actions {
      justify-content: flex-start;
    }

    .actions .see-systems {
      display: block;
    }

    .reward {
      flex: 1 0 180px;
    }

    .console[data-view="Command"] .briefing {
      padding-block: 24px;
    }

    .console:not([data-view="Command"]) .feed {
      display: none;
    }

    .console:not([data-view="Command"]) .brief .label {
      display: none;
    }

    .console:not([data-view="Command"]) .brief h3 {
      margin-top: 0;
      color: var(--value);
    }
  }

  @media (max-width: 620px) {
    .actions {
      flex: 1 0 100%;
      flex-direction: row-reverse;
    }

    .actions button {
      flex: 1;
      padding: 0.8em 0.55em;
      font-size: 13px;
    }

    .actions button:only-child {
      font-size: 14px;
    }

    .primary span {
      margin-left: 0.28em;
    }
  }

  @media (max-width: 374px) {
    .briefing {
      padding: 14px;
    }

    .actions button {
      flex-basis: 120px;
    }
  }

  @media (max-height: 680px) and (max-width: 900px), (max-height: 560px) {
    .briefing,
    .console[data-view="Command"] .briefing {
      gap: 10px;
      padding: 12px;
    }

    .brief h3 {
      font-size: 20px;
    }

    .brief p {
      font-size: 13px;
    }
  }

  @media (min-width: 540px) and (max-height: 560px) {
    .console:not([data-view="Command"]) .brief {
      flex: 1;
    }

    .console:not([data-view="Command"]) .actions {
      flex: none;
    }
  }

  @media (max-height: 370px), (max-width: 620px) and (max-height: 560px) {
    .briefing {
      padding-block: 8px;
    }
  }
</style>
