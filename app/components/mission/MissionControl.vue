<script setup lang="ts">
  import type { OrbitPose } from "~/scene/spacecraft/renderer";
  import { useMission, type System } from "~/composables/useMission";

  const props = defineProps<{ origin?: OrbitPose; motion: boolean }>();
  const emit = defineEmits<{ exit: [] }>();

  const { earn, progress } = useExpedition();
  const previouslyEarned = ref(progress.value.earned.includes("flight"));

  const {
    phase,
    selected,
    inShadow,
    stable,
    canSelect,

    projected,
    draw,
    charge,
    solar,
    net,
    readings,

    elapsed,
    clock,
    log,

    reset,
    eclipse,
    investigate,
    choose,
    send,
  } = useMission(toRef(props, "motion"), () => earn("flight"));

  const views = ["Telemetry", "Systems", "Command"] as const;
  type View = (typeof views)[number];
  const view = ref<View>("Telemetry");

  const panel = ref<HTMLElement>();
  const rack = ref<HTMLElement>();
  const deck = ref<HTMLElement>();
  const command = ref<{ closeLog: () => void }>();

  const warning = computed(() => inShadow.value && !stable.value);

  function show(next: View, focus = false) {
    view.value = next;
    command.value?.closeLog();
    if (!focus) return;

    nextTick(() => {
      const target = next === "Systems" ? rack.value : next === "Command" ? deck.value : panel.value;
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "nearest", behavior: "instant" });
    });
  }

  function inspect() {
    investigate();
    show("Systems", true);
  }

  function preview(system: System) {
    if (!canSelect.value) return;

    choose(system);
    show("Command", true);
  }

  function proceed() {
    switch (phase.value) {
      case "sun":
        eclipse();
        show("Telemetry", true);
        break;

      case "alert":
      case "rejected":
        inspect();
        break;

      case "review":
        show("Command");
        send();
        break;

      case "stable":
        emit("exit");
        break;
    }
  }

  function replay() {
    previouslyEarned.value = true;
    reset();
    show("Telemetry", true);
  }
</script>

<template>
  <div
    class="console"
    :class="{ warning, stable }"
    :data-view="view"
  >
    <div class="mast">
      <svg
        aria-hidden="true"
        viewBox="0 0 48 48"
        width="44"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <circle
          cx="24"
          cy="24"
          r="15"
        />
        <ellipse
          cx="24"
          cy="24"
          rx="25"
          ry="8"
          transform="rotate(-38 24 24)"
        />
        <circle
          cx="37"
          cy="9"
          r="4"
          fill="currentColor"
          stroke="none"
        />
        <path d="M24 15v18m-9-9h18" />
      </svg>

      <h2>Mission Control<span>.</span></h2>
      <span class="sim">Simulation</span>
      <span class="link-state"><i></i> Connected</span>
      <time>{{ clock }} UTC</time>
    </div>

    <div class="workspace">
      <MissionOrbiter
        class="viewer"
        :motion="motion"
        :origin="origin"
        :shadow="inShadow"
      />

      <div
        class="switcher"
        role="group"
        aria-label="Console panels"
      >
        <button
          v-for="item in views"
          :key="item"
          :aria-pressed="view === item"
          @click="show(item)"
        >
          {{ item }}
        </button>
      </div>

      <section
        ref="panel"
        class="readings"
        tabindex="-1"
        aria-label="Telemetry"
      >
        <h3 class="label">Telemetry</h3>
        <MissionTelemetry
          :net="net"
          :readings="readings"
          :charge="charge"
          :solar="solar"
          :elapsed="elapsed"
          :in-shadow="inShadow"
        />
      </section>

      <section
        ref="rack"
        class="systems"
        tabindex="-1"
        aria-label="Spacecraft systems"
      >
        <h3 class="label">Systems</h3>
        <MissionSystems
          :can-select="canSelect"
          :selected="selected"
          :stable="stable"
          :draw="draw"
          @select="preview"
        />
      </section>

      <section
        ref="deck"
        class="deck"
        aria-label="Command"
        tabindex="-1"
      >
        <MissionCommand
          ref="command"
          :phase="phase"
          :selected="selected"
          :projected="projected"
          :draw="draw"
          :log="log"
          :stable="stable"
          :warning="warning"
          :previously-earned="previouslyEarned"
          :show-systems="view !== 'Systems'"
          @inspect="inspect"
          @replay="replay"
          @proceed="proceed"
        />
      </section>
    </div>
  </div>
</template>

<style scoped>
  .console {
    --dim: #abc3d6;
    --line: #a3d1f337;
    --ember: #ff955e;
    --mint: #72e2c1;
    --value: var(--mint);
    --reading-font: 500 1em/1.3 var(--mono);
    --power-font: 500 1.2em/1.3 var(--mono);
    --side: max(var(--inset), (100% - 1580px) / 2);

    height: 100%;
    background:
      radial-gradient(ellipse at 50% 39%, #18436878, transparent 55%),
      linear-gradient(90deg, #030e1c98, transparent 42% 58%, #030e1c98),
      url("/art/stars.png") repeat,
      #040e1e;
    color: #eaf6ff;
    overflow-y: auto;
    overflow-x: hidden;
    overscroll-behavior: contain;
    padding-bottom: max(14px, env(safe-area-inset-bottom));
    font-size: clamp(14px, 1.12vw, 19px);
    line-height: 1.45;
    color-scheme: dark;
  }

  .warning {
    --value: var(--ember);
  }

  .mast {
    position: sticky;
    top: 0;
    z-index: 2;
    display: flex;
    align-items: center;
    gap: clamp(10px, 1.35vw, 24px);
    height: calc(var(--bar) + env(safe-area-inset-top));
    padding: env(safe-area-inset-top) calc(65px + max(var(--inset), env(safe-area-inset-right))) 0
      max(var(--inset), env(safe-area-inset-left));
    border-bottom: 1px solid var(--line);
    background: #050f1ef7;
  }

  .mast svg {
    color: var(--ember);
    flex: none;
  }

  .mast h2 {
    font-size: clamp(24px, 2.3vw, 44px);
    color: var(--cream);
  }

  .mast h2 span {
    color: var(--ember);
  }

  .mast time,
  .link-state,
  .sim,
  :deep(.label),
  :deep(.feed summary) {
    font: 600 clamp(11px, 0.82vw, 14px)/1.4 var(--mono);
    letter-spacing: 0.085em;
    text-transform: uppercase;
  }

  .mast time {
    color: var(--dim);
    font-weight: 500;
  }

  .sim {
    border: 1px solid #ffac775e;
    color: #ffb07f;
    padding: 0.27em 0.65em;
    border-radius: 4px;
  }

  .link-state {
    display: flex;
    align-items: center;
    gap: 0.8em;
    margin-left: auto;
  }

  .link-state i {
    width: 7px;
    height: 7px;
    border-radius: 100%;
    background: var(--mint);
    box-shadow: 0 0 12px #7bffd198;
  }

  .workspace {
    margin: 0 var(--side);
    min-height: calc(100% - var(--bar) - env(safe-area-inset-top));
    display: grid;
    align-items: center;
    grid-template-columns: clamp(230px, 22.2vw, 355px) minmax(0, 1fr) clamp(230px, 22.2vw, 355px);
    grid-template-rows: minmax(374px, 1fr) auto;
    grid-template-areas: "left center right" "command command command";
    column-gap: clamp(20px, 2vw, 40px);
    padding-top: clamp(18px, 3.4dvh, 44px);
    row-gap: clamp(18px, 3.4dvh, 44px);
  }

  .switcher {
    display: none;
  }

  .viewer {
    grid-area: center;
    height: 100%;
    max-height: 740px;
  }

  .readings,
  .systems {
    position: relative;
    min-width: 0;
    background: linear-gradient(115deg, #0c2036ed, #091526ba);
    border-block: 1px solid var(--line);
    padding: clamp(14px, 1.5vw, 26px);
    border-radius: 3px;
  }

  .readings {
    grid-area: left;
  }

  .systems {
    grid-area: right;
  }

  .console section {
    scroll-margin: calc(var(--bar) + 10px) 0 16px;
  }

  .console section:focus {
    outline: none;
  }

  .console :deep(button:focus-visible),
  :deep(summary:focus-visible) {
    outline-color: var(--ember);
    outline-offset: 2px;
  }

  :deep(.label) {
    color: var(--dim);
    display: flex;
    align-items: center;
    gap: 10px;
  }

  :deep(.label:before) {
    content: "";
    width: 20px;
    height: 2px;
    background: var(--ember);
  }

  .readings h3,
  .systems h3 {
    margin-bottom: 1.25em;
  }

  .deck {
    grid-area: command;
    min-width: 0;
  }

  @media (max-width: 900px), (max-height: 560px) {
    .workspace {
      display: flex;
      flex-direction: column;
      align-items: stretch;
      justify-content: flex-start;
      padding-top: 10px;
      gap: 12px;
    }

    .mast {
      gap: 10px;
    }

    .mast svg {
      width: 32px;
    }

    .mast h2 {
      font-size: clamp(21px, 5vw, 30px);
    }

    .link-state {
      display: none;
    }

    .mast time {
      margin-left: auto;
    }

    .viewer {
      /* Give the panels and primary action their space before sizing the satellite. */
      flex: 1 0 76px;
      height: auto;
      max-height: 43dvh;
    }

    .switcher {
      display: flex;
      border-bottom: 1px solid var(--line);
    }

    .switcher button {
      flex: 1;
      min-height: 44px;
      font-size: clamp(13px, 2.2vw, 16px);
      color: var(--dim);
      border-bottom: 2px solid transparent;
      font-weight: 700;
    }

    .switcher [aria-pressed="true"] {
      color: var(--cream);
      border-color: var(--ember);
    }

    .console:not([data-view="Telemetry"]) .readings,
    .console:not([data-view="Systems"]) .systems,
    .readings h3,
    .systems h3 {
      display: none;
    }

    .readings,
    .systems {
      padding: 12px 14px;
    }

    .readings {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
      align-items: center;
    }
  }

  @media (max-width: 620px) {
    .mast time {
      display: none;
    }

    .sim {
      font-size: 10px;
      margin-left: auto;
      letter-spacing: 0.045em;
    }
  }

  @media (max-width: 620px) and (height > 560px) {
    .readings {
      display: block;
    }
  }

  @media (max-width: 374px) {
    .mast svg {
      display: none;
    }

    .mast h2 {
      font-size: 19px;
    }

    .mast {
      gap: 4px;
      padding-right: 63px;
    }

    .sim {
      font-size: 9px;
      padding: 3px 4px;
    }

    .readings,
    .systems {
      padding: 10px;
    }

    .switcher button {
      font-size: 12px;
    }
  }

  @media (max-height: 680px) and (max-width: 900px), (max-height: 560px) {
    .workspace {
      gap: 7px;
      padding-top: 3px;
    }

    .viewer {
      max-height: 31dvh;
    }

    .readings,
    .systems {
      padding-block: 8px;
    }
  }

  @media (min-width: 540px) and (max-height: 560px) {
    .workspace {
      display: grid;
      grid-template-columns: 2fr 3fr;
      grid-template-areas: "center switch" "center panel" "command command";
      grid-template-rows: 44px auto auto;
      column-gap: 18px;
    }

    .switcher {
      grid-area: switch;
    }

    .readings,
    .systems {
      grid-area: panel;
    }

    .viewer {
      height: 100%;
      max-height: none;
    }

    .console[data-view="Command"] .workspace {
      grid-template-areas: "center switch" "center command";
      grid-template-rows: 44px 1fr;
    }
  }

  @media (max-height: 370px), (max-width: 620px) and (max-height: 560px) {
    .workspace {
      row-gap: 4px;
    }

    .readings {
      grid-template-columns: 2fr 3fr;
      gap: 8px;
      padding: 6px 10px;
    }
  }
</style>
