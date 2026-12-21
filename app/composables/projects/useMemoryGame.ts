import { onBeforeUnmount, onMounted, ref } from "vue";

export const levels = [
  { name: "Easy", steps: 3, light: 570, gap: 230 },
  { name: "Medium", steps: 5, light: 410, gap: 185 },
  { name: "Hard", steps: 8, light: 290, gap: 135 },
] as const;

export const pads = [
  { name: "Coral", color: "#ff9169", pitch: 329.63 },
  { name: "Gold", color: "#ffda70", pitch: 440 },
  { name: "Mint", color: "#7ce7bc", pitch: 554.37 },
  { name: "Sky", color: "#83cfff", pitch: 659.25 },
] as const;

type Phase = "ready" | "watch" | "repeat" | "miss" | "won";

export function useMemoryGame(beep: (pitch: number) => void) {
  const level = ref<(typeof levels)[number]>(levels[0]);
  const phase = ref<Phase>("ready");
  const pattern = ref<number[]>([]);
  const lit = ref<number | null>(null);
  const progress = ref(0);

  let timer: ReturnType<typeof setTimeout>;

  function reset() {
    clearTimeout(timer);
    phase.value = "ready";
    progress.value = 0;
    lit.value = null;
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
    timer = setTimeout(showNext, 450);
  }

  function press(index: number) {
    const pad = pads[index];
    if (phase.value !== "repeat" || !pad) return;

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

    beep(pad.pitch);
    progress.value++;
    if (progress.value === pattern.value.length) {
      phase.value = "won";
    }
  }

  function visibilityChanged() {
    if (document.hidden && phase.value === "watch") reset();
  }

  onMounted(() => document.addEventListener("visibilitychange", visibilityChanged));

  onBeforeUnmount(() => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", visibilityChanged);
  });

  return { level, phase, pattern, lit, progress, select, play, press };
}
