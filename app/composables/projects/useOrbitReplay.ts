import type { Ref } from "vue";
import { start, tracks } from "~/data/datasets/tracks.json";
import { createOrbitTrack } from "~/scene/globe/orbitTrack";

export function useOrbitReplay(host: Readonly<Ref<HTMLElement | null>>) {
  const selected = ref(0);
  const track = computed(() => tracks[selected.value]!);

  const elapsed = ref(0);
  const playing = ref(false);
  const speed = 240;

  let frame = 0;
  let observer: IntersectionObserver | undefined;

  const route = computed(() => createOrbitTrack(track.value.samples));
  const whole = computed(() => route.value.whole);
  const fraction = computed(() => elapsed.value / track.value.duration);
  const position = computed(() => route.value.at(fraction.value));

  const epoch = Date.parse(start);
  const instant = computed(() => new Date(epoch + Math.round(elapsed.value) * 1000));
  const ended = computed(() => elapsed.value >= track.value.duration);

  function pause() {
    playing.value = false;
    cancelAnimationFrame(frame);
  }

  function select(i: number) {
    if (!tracks[i] || i === selected.value) return;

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

  return {
    selected,
    track,
    elapsed,
    speed,
    playing,

    whole,
    fraction,
    position,
    instant,
    ended,

    pause,
    select,
    toggle,
    seek,
  };
}
