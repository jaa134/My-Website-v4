<script setup lang="ts">
  import type { OrbitPose } from "~/scene/journey";
  import { useMission, systems, limit } from "~/scene/mission";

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
  const feed = ref<HTMLDetailsElement>();
  const warning = computed(() => inShadow.value && !stable.value);
  const plot = computed(() => readings.value.map((w, i) => i * 8 + "," + (24 - w * 0.53).toFixed(1)).join(" "));
  const status = computed(() => {
    switch (phase.value) {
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
            draw.value +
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
          title: "Shut down the " + selected.value!.name.toLowerCase() + "?",
          message:
            selected.value!.role + " Projected draw is " + projected.value + " W against a " + limit + " W limit.",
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
            selected.value!.role +
            " You’d still draw " +
            projected.value +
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
            draw.value +
            " W, enough to keep Kestrel flying until sunrise.",
          action: "Return to site",
        };
      default:
        throw new Error(`Unknown mission phase: ${phase.value satisfies never}`);
    }
  });

  function show(next: View, focus = false) {
    view.value = next;
    if (feed.value) feed.value.open = false;
    if (!focus) return;
    nextTick(() => {
      const target = next === "Systems" ? rack.value : next === "Command" ? deck.value : panel.value;
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "nearest", behavior: "instant" });
    });
  }
  function revealLog() {
    if (feed.value?.open) feed.value.scrollIntoView({ block: "nearest", behavior: "instant" });
  }
  function inspect() {
    investigate();
    show("Systems", true);
  }
  function preview(system: (typeof systems)[number]) {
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
    :data-phase="phase"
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
      </section>

      <section
        ref="rack"
        class="systems"
        tabindex="-1"
        aria-label="Spacecraft systems"
      >
        <h3 class="label">Systems</h3>
        <button
          v-for="item in systems"
          :key="item.id"
          class="subsystem"
          :data-system="item.id"
          :disabled="!canSelect"
          :aria-pressed="selected?.id === item.id && !stable"
          @click="preview(item)"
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
      </section>

      <section
        ref="deck"
        class="deck"
        aria-label="Command"
        tabindex="-1"
      >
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
              @click="inspect"
            >
              Change system
            </button>
            <button
              v-if="stable"
              class="secondary"
              @click="replay"
            >
              Replay
            </button>
            <button
              v-if="phase === 'inspect' && view !== 'Systems'"
              class="primary see-systems"
              @click="inspect"
            >
              View systems →
            </button>
            <button
              v-if="status.action"
              class="primary"
              :disabled="phase === 'uplink'"
              @click="proceed"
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
  .label,
  .feed summary {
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
  .switcher,
  .see-systems {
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
  .console button:focus-visible,
  summary:focus-visible {
    outline-color: var(--ember);
    outline-offset: 2px;
  }
  .label {
    color: var(--dim);
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .label:before {
    content: "";
    width: 20px;
    height: 2px;
    background: var(--ember);
  }
  .readings h3,
  .systems h3 {
    margin-bottom: 1.25em;
  }
  .power-line,
  .total,
  dl div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5em;
  }
  .power-line strong,
  .total b,
  dd,
  .subsystem b {
    font: 500 1em/1.3 var(--mono);
    white-space: nowrap;
  }
  .power-line strong,
  .total b {
    color: var(--value);
    font-size: 1.2em;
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
    font-size: 0.95em;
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
  .total {
    border-top: 1px solid var(--line);
    padding-top: 0.9em;
    margin-top: 1em;
  }
  .deck {
    grid-area: command;
    min-width: 0;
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
    .subsystem {
      font-size: 13px;
      gap: 0.48em;
    }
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
      flex: 1 0 clamp(146px, 27dvh, 340px);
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
    .mast time {
      display: none;
    }
    .sim {
      font-size: 10px;
      margin-left: auto;
      letter-spacing: 0.045em;
    }
    .readings {
      display: block;
    }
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
    .readings,
    .systems {
      padding: 10px;
    }
    dl {
      column-gap: 10px;
    }
    dl div {
      display: block;
      font-size: 12px;
    }
    .briefing {
      padding: 14px;
    }
    .switcher button {
      font-size: 12px;
    }
    .actions button {
      flex-basis: 120px;
    }
  }
  @media (max-height: 680px) and (max-width: 900px), (max-height: 560px) {
    .workspace {
      gap: 7px;
      padding-top: 3px;
    }
    .viewer {
      flex-basis: clamp(115px, 23dvh, 156px);
      max-height: 31dvh;
    }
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
    .plot {
      height: 34px;
      margin-top: 6px;
    }
    .readings,
    .systems {
      padding-block: 8px;
    }
  }
  @media (min-width: 660px) and (max-height: 560px) {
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
</style>
