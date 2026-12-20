<script setup lang="ts">
  import type { ScrollMeasurement } from "~/scene/journey";
  import {
    recordingSeconds,
    recordScroll,
    scrollModes,
    type ScrollMode,
    type summarizeScroll,
  } from "~/scene/scrollDiagnostics";
  import { createScrollMotion } from "~/scene/scrollMotion";
  import { createVelocityMotion } from "~/scene/velocityMotion";

  const createMotion = {
    Original: () => undefined,
    "Smoothed v2": createScrollMotion,
    Velocity: createVelocityMotion,
  };
  const props = defineProps<{ active: boolean; story: HTMLElement; touch: boolean }>();
  const mode = ref<ScrollMode>(props.touch ? "Smoothed v2" : "Original");
  const emit = defineEmits<{ measure: [test?: ScrollMeasurement] }>();
  const panel = ref<HTMLDialogElement>();
  const recording = ref(false);
  const result = shallowRef<ReturnType<typeof summarizeScroll>>();
  const { copy, status } = useClipboard();
  let session: ReturnType<typeof recordScroll> | undefined;

  function start() {
    panel.value?.close();
    result.value = undefined;
    status.value = "idle";
    recording.value = true;
    window.scrollTo({ top: 0, behavior: "instant" });
    session = recordScroll(props.story, mode.value, finish);
    emit("measure", { draw: session.draw, motion: createMotion[mode.value]() });
  }
  function finish(note?: string) {
    if (!session) return;
    emit("measure");
    const report = session.stop();
    session = undefined;
    recording.value = false;
    if (note) {
      report.tip = note + " " + report.tip;
      report.text += "\n" + note;
    }
    result.value = report;
    panel.value?.showModal();
    if (panel.value) panel.value.scrollTop = 0;
  }
  onMounted(() => {
    if (props.touch && new URLSearchParams(location.search).get("mode") === "velocity") mode.value = "Velocity";
    panel.value?.showModal();
  });
  watch(
    () => props.active,
    (active) => {
      if (!active) finish("Motion turned off.");
    },
  );
  onBeforeUnmount(() => {
    emit("measure");
    session?.stop();
  });
</script>

<template>
  <Teleport to=".site-header">
    <button
      v-if="recording"
      type="button"
      class="test-toggle stop"
      @click="finish()"
    >
      Stop & review
    </button>
    <button
      v-else
      type="button"
      class="test-toggle"
      @click="panel?.showModal()"
    >
      Scroll test
    </button>
  </Teleport>
  <Teleport to="body">
    <dialog
      ref="panel"
      class="scroll-test"
      aria-labelledby="scroll-title"
      data-lenis-prevent
    >
      <button
        type="button"
        aria-label="Close scroll test"
        class="close"
        @click="panel?.close()"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 18 18"
          aria-hidden="true"
        >
          <path
            d="M3 3 15 15M15 3 3 15"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          />
        </svg>
      </button>
      <p class="eyebrow">{{ result ? result.mode + " · Journey" : "Journey diagnostics" }}</p>
      <h2 id="scroll-title">{{ result ? "Scroll report" : "Scroll test" }}<span>.</span></h2>
      <template v-if="result">
        <p class="range">{{ result.summary }}</p>
        <table
          v-if="result.rows.length"
          aria-label="Active scrolling by visible screen height"
        >
          <thead>
            <tr>
              <th scope="col">Active scroll</th>
              <th scope="col">Near resize</th>
              <th scope="col">Steady</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in result.rows"
              :key="row.label"
            >
              <th scope="row">{{ row.label }}</th>
              <td>{{ row.near }}</td>
              <td>{{ row.steady }}</td>
            </tr>
          </tbody>
        </table>
        <p class="tip">{{ result.tip }}</p>
        <details class="fine">
          <summary>How to read this</summary>
          <p>{{ result.explanation }}</p>
        </details>
        <p
          v-if="status === 'failed'"
          role="status"
          class="fine"
        >
          Select the report below to copy it manually.
        </p>
        <textarea
          v-if="status === 'failed'"
          readonly
          aria-label="Select and copy report"
          :value="result.text"
          @focus="($event.target as HTMLTextAreaElement).select()"
        />
      </template>
      <template v-else-if="active">
        <p>Swipe both ways through the opening scenes. Let the toolbar hide and reappear.</p>
        <p
          v-if="touch"
          class="fine"
        >
          Compare Velocity with Smoothed v2. Try the same swipes, stop suddenly and reverse direction.
        </p>
        <p class="tip">
          Tap <b>Stop & review</b> or wait {{ recordingSeconds }} seconds. Leaving the scenes also ends the test.
        </p>
        <p class="fine">Timing and scroll measurements stay on this device. No screenshots or video.</p>
      </template>
      <p v-if="!active">Motion is off. Close this panel, turn on motion in the footer and tap Scroll test to return.</p>
      <div class="actions">
        <div
          v-if="active && touch"
          class="modes"
          role="group"
          :aria-label="result ? 'Mode for next run' : 'Scene smoothing'"
        >
          <button
            v-for="option in scrollModes"
            :key="option"
            type="button"
            :aria-pressed="mode === option"
            @click="mode = option"
          >
            {{ option }}
          </button>
        </div>
        <button
          v-if="result"
          type="button"
          class="pill"
          aria-live="polite"
          @click="copy(result.text)"
        >
          {{ status === "copied" ? "Copied ✓" : "Copy report" }}
        </button>
        <button
          v-if="active"
          type="button"
          :class="result ? 'retry' : 'pill'"
          @click="start"
        >
          {{ result ? "Record again" : "Start recording" }}
        </button>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
  :global(.site-header:has(.test-toggle) :is(.cv, .patch-button)) {
    display: none;
  }
  .test-toggle {
    order: 2;
    min-height: 44px;
    padding: 0 16px;
    background: var(--pine);
    color: var(--cream);
    border: 1px solid var(--cream);
    border-radius: 32px;
    font-size: 14px;
    font-weight: 700;
    white-space: nowrap;
  }
  .stop::before {
    content: "";
    display: inline-block;
    width: 9px;
    height: 9px;
    margin-right: 8px;
    background: #ff894d;
    border-radius: 2px;
  }
  .scroll-test {
    background: var(--paper);
    color: var(--pine);
    border: 0;
    width: min(440px, 94vw);
    max-width: 94vw;
    max-height: 94svh;
    overscroll-behavior: contain;
    scroll-padding-bottom: 116px;
    border-radius: 18px;
    padding: clamp(14px, 5vw, 24px);
    font-size: 16px;
    line-height: 1.4;
    letter-spacing: -0.015em;
  }
  .scroll-test::backdrop {
    background: #031b23ba;
  }
  .close {
    position: absolute;
    top: 6px;
    right: 6px;
    border-radius: 50%;
    outline-offset: -3px;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
  }
  h2 {
    font-size: clamp(36px, 12vw, 54px);
    margin: 12px 0 8px;
  }
  .tip {
    font-size: 14px;
    font-weight: 600;
    margin-top: 10px;
  }
  .range,
  .fine {
    font-size: 13px;
    color: #375859;
  }
  .fine {
    margin-top: 6px;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 9px;
    text-align: right;
    font-size: clamp(12px, 3.5vw, 14px);
  }
  th,
  td {
    line-height: 1.25;
    padding: 1.5px 5px;
    border-bottom: 1px solid #0d343620;
  }
  thead {
    color: var(--cream);
    background: var(--pine);
  }
  tbody th,
  thead th:first-child {
    text-align: left;
  }
  tbody th {
    padding-left: 0;
    font-weight: 500;
  }
  td {
    font: 600 0.94em var(--mono);
  }
  td:nth-child(2) {
    background: #f4652e14;
  }
  summary {
    cursor: pointer;
    font-weight: 700;
  }
  .modes {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-basis: 100%;
    font-size: 14px;
    font-weight: 700;
  }
  .modes button {
    flex: 1 0 auto;
    padding: 0 6px;
    min-height: 44px;
    border-radius: 22px;
    border: 1px solid #0d343680;
  }
  .modes [aria-pressed="true"] {
    color: var(--cream);
    background: var(--pine);
  }
  .actions {
    position: sticky;
    bottom: -6px;
    padding: 8px 0 0;
    background: var(--paper);
    box-shadow:
      0 12px 0 2px var(--paper),
      0 24px var(--paper);
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 4px;
  }
  .actions button {
    font-size: 14px;
    min-height: 44px;
  }
  .pill {
    flex: 1;
    padding: 0 8px;
  }
  .retry {
    flex: 1;
    padding: 0 6px;
    font-weight: 700;
  }
  textarea {
    width: 100%;
    height: 80px;
    margin-top: 10px;
    font-size: 16px;
  }
</style>
