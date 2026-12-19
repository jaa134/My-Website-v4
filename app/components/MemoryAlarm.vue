<script setup lang="ts">
  const emit = defineEmits<{ silenced: [off: boolean] }>();
  const { earn } = useExpedition();
  const levels = [
    { name: "Easy", steps: 3, light: 570, gap: 230 },
    { name: "Medium", steps: 5, light: 410, gap: 185 },
    { name: "Hard", steps: 8, light: 290, gap: 135 },
  ];
  const pads = [
    { name: "Coral", color: "#ff9169", pitch: 329.63 },
    { name: "Gold", color: "#ffda70", pitch: 440 },
    { name: "Mint", color: "#7ce7bc", pitch: 554.37 },
    { name: "Sky", color: "#83cfff", pitch: 659.25 },
  ];
  type Phase = "ready" | "watch" | "repeat" | "miss" | "won";
  const level = ref(levels[0]!);
  const phase = ref<Phase>("ready");
  const pattern = ref<number[]>([]);
  const lit = ref<number | null>(null);
  const progress = ref(0);
  const sound = ref(false);
  const noSound = ref(false);
  const control = ref<HTMLButtonElement>();
  let timer: ReturnType<typeof setTimeout>;
  let audio: AudioContext | undefined;

  const action = computed(
    () =>
      ({
        ready: "Start",
        watch: "Stop",
        repeat: "Replay",
        miss: "Try again",
        won: "Play again",
      })[phase.value],
  );
  const prompt = computed(
    () =>
      ({
        ready: "Watch the lights, then repeat the pattern.",
        watch: "Watch the pattern…",
        repeat: "Your turn. Tap the buttons in order.",
        miss: "Missed step " + (progress.value + 1) + ". Try the same pattern again.",
        won: "Alarm off. Good morning!",
      })[phase.value],
  );

  function toggleSound() {
    if (sound.value) {
      sound.value = false;
      return;
    }
    try {
      audio ??= new AudioContext();
      sound.value = true;
      void audio.resume().catch(unavailable);
    } catch {
      unavailable();
    }
  }
  function unavailable() {
    sound.value = false;
    noSound.value = true;
  }
  function beep(frequency: number) {
    if (!sound.value || !audio) return;
    const at = audio.currentTime;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(0.085, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.19);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(at);
    oscillator.stop(at + 0.2);
  }

  function reset() {
    clearTimeout(timer);
    phase.value = "ready";
    progress.value = 0;
    lit.value = null;
    emit("silenced", false);
  }
  function select(option: (typeof levels)[number]) {
    if (level.value.name === option.name) return;
    reset();
    level.value = option;
  }
  function newPattern() {
    // Leave each light unambiguous and give the next round a different opening note.
    let previous = pattern.value[0];
    return Array.from({ length: level.value.steps }, () => {
      const choices = pads.map((_, i) => i).filter((i) => i !== previous);
      const next = choices[Math.floor(Math.random() * choices.length)]!;
      previous = next;
      return next;
    });
  }
  function showNext() {
    if (progress.value === pattern.value.length) {
      progress.value = 0;
      phase.value = "repeat";
      return;
    }
    const index = pattern.value[progress.value]!;
    progress.value++;
    lit.value = index;
    beep(pads[index]!.pitch);
    timer = setTimeout(() => {
      lit.value = null;
      timer = setTimeout(showNext, level.value.gap);
    }, level.value.light);
  }
  function play() {
    if (phase.value === "watch") return reset();
    if (phase.value === "ready" || phase.value === "won") pattern.value = newPattern();
    reset();
    phase.value = "watch";
    control.value?.focus({ preventScroll: true });
    timer = setTimeout(showNext, 450);
  }
  function press(index: number) {
    if (phase.value !== "repeat") return;
    clearTimeout(timer);
    lit.value = index;
    timer = setTimeout(() => {
      lit.value = null;
    }, 190);
    if (pattern.value[progress.value] !== index) {
      beep(155);
      phase.value = "miss";
      return;
    }
    beep(pads[index]!.pitch);
    progress.value++;
    if (progress.value === pattern.value.length) {
      phase.value = "won";
      emit("silenced", true);
      earn("alarm");
    }
  }
  function keydown(event: KeyboardEvent) {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    if (/^[1-4]$/.test(event.key)) press(Number(event.key) - 1);
  }
  function visibilityChanged() {
    if (document.hidden && phase.value === "watch") reset();
  }
  onMounted(() => document.addEventListener("visibilitychange", visibilityChanged));
  onBeforeUnmount(() => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", visibilityChanged);
    void audio?.close();
  });
</script>

<template>
  <div
    class="memory"
    role="group"
    aria-label="PiClock memory challenge"
    @keydown="keydown"
  >
    <div class="settings">
      <div
        class="levels"
        role="group"
        aria-label="Difficulty"
      >
        <button
          v-for="option in levels"
          :key="option.name"
          type="button"
          :aria-pressed="level.name === option.name"
          @click="select(option)"
        >
          {{ option.name }}
        </button>
      </div>
      <button
        class="sound"
        type="button"
        :aria-pressed="sound"
        :disabled="noSound"
        :aria-label="noSound ? 'Sound unavailable' : 'Sound effects'"
        @click="toggleSound"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linejoin="round"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d="M3 9h4l5-4v14l-5-4H3Z" />
          <path
            v-if="sound"
            d="M16 8q3 4 0 8m3-11q5 7 0 14"
          />
          <path
            v-else
            d="m16 10 5 5m0-5-5 5"
          />
        </svg>
        {{ noSound ? "No audio" : sound ? "Sound on" : "Sound off" }}
      </button>
    </div>
    <div
      class="pads"
      role="group"
      aria-label="Tap a light or press keys 1 to 4"
    >
      <button
        v-for="(pad, i) in pads"
        :key="pad.name"
        type="button"
        class="pad"
        :class="{ lit: lit === i, wrong: lit === i && phase === 'miss' }"
        :style="{ '--key': pad.color }"
        :aria-disabled="phase !== 'repeat'"
        :aria-keyshortcuts="String(i + 1)"
        :aria-label="i + 1 + ', ' + pad.name"
        @click="press(i)"
      >
        {{ i + 1 }}
      </button>
    </div>
    <div
      class="feedback"
      role="status"
      aria-atomic="true"
    >
      {{ prompt }}
      <span
        v-if="phase === 'watch'"
        class="sr"
        >{{ pattern.map((n) => n + 1).join(", ") }}</span
      >
      <span
        v-if="phase === 'repeat'"
        class="sr"
        >{{ progress }} of {{ level.steps }} correct.</span
      >
    </div>
    <div class="round">
      <button
        ref="control"
        type="button"
        class="pill"
        @click="play"
      >
        {{ action }}
        <span aria-hidden="true">{{
          phase === "watch" ? "■" : phase === "repeat" || phase === "miss" ? "↻" : "▶"
        }}</span>
      </button>
      <div class="meter">
        <span>{{ phase === "ready" ? level.steps + " steps" : progress + " / " + level.steps }}</span>
        <div
          class="dots"
          aria-hidden="true"
        >
          <i
            v-for="n in level.steps"
            :key="n"
            :class="{ filled: n <= progress }"
          ></i>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .memory {
    width: min(100%, 430px);
    margin-top: clamp(20px, 2vw, 32px);
    container-type: inline-size;
  }
  .settings,
  .round {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 6px;
  }
  .levels {
    display: flex;
    border: 1px solid #fff3d955;
    border-radius: 25px;
  }
  .levels button {
    border-radius: 24px;
    min-height: 44px;
    padding: 0 clamp(9px, 3.35cqw, 16px);
    font-size: 14px;
  }
  .levels button[aria-pressed="true"] {
    background: var(--cream);
    color: var(--pine);
    font-weight: 700;
  }
  .sound {
    display: flex;
    align-items: center;
    gap: 7px;
    min-height: 44px;
    color: #c6ded4;
    font-size: 14px;
  }
  .sound svg {
    width: 20px;
  }
  .sound[aria-pressed="true"] {
    color: #ffad7d;
  }
  .pads {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: clamp(8px, 3cqw, 14px);
    margin: 19px 0 20px;
  }
  .pad {
    position: relative;
    min-height: clamp(58px, 19cqw, 78px);
    border: 1px solid var(--key);
    border-radius: 12px;
    color: var(--key);
    font: 700 clamp(20px, 6cqw, 27px) var(--mono);
    background: linear-gradient(#ffffff0b, transparent), #10282f;
    box-shadow:
      0 5px 0 #031b20,
      inset 0 -3px 0 #0002;
    transition:
      background-color 0.08s,
      color 0.08s,
      box-shadow 0.08s;
  }
  .pad::before {
    content: "";
    position: absolute;
    width: 22%;
    height: 3px;
    top: 10%;
    left: 39%;
    border-radius: 5px;
    background: currentColor;
  }
  .pad[aria-disabled="true"] {
    cursor: default;
  }
  .pad.lit {
    color: #082d32;
    background-color: var(--key);
    box-shadow:
      inset 0 0 0 2px #fff9,
      0 0 18px -4px var(--key);
  }
  .pad.wrong {
    background-color: #ffab9c;
    box-shadow: inset 0 0 0 2px #832e1e;
  }
  .feedback {
    font-size: clamp(14px, 4.5cqw, 17px);
    font-weight: 500;
    line-height: 1.38;
    min-height: 2.76em;
    color: #e4f3e9;
  }
  .pill {
    color: var(--ink);
    background: #ff894f;
    gap: 0.8em;
  }
  .pill:hover {
    background: var(--cream);
  }
  .meter {
    display: flex;
    flex-direction: column;
    gap: 7px;
    align-items: flex-end;
    color: #bfd3cc;
    font: 500 13px var(--mono);
  }
  .dots {
    display: flex;
    gap: 5px;
  }
  .dots i {
    background: #598181;
    width: clamp(7px, 2.5cqw, 11px);
    height: 5px;
    border-radius: 2px;
  }
  .dots .filled {
    background: #ff995f;
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    clip-path: inset(50%);
    overflow: hidden;
  }
  @container (max-width: 306px) {
    .sound {
      width: 44px;
      justify-content: center;
      font-size: 0;
      gap: 0;
    }
    .levels button {
      font-size: 13px;
    }
    .pill {
      padding-inline: 1.1em;
    }
  }
  @media (max-width: 800px) {
    .memory {
      margin: 0 auto 32px;
    }
  }
</style>
