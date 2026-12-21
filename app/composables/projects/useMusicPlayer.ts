import type { Ref } from "vue";
import tracks from "~/data/datasets/music.json";

export function useMusicPlayer(
  audio: Readonly<Ref<HTMLAudioElement | null>>,
  motion: Readonly<Ref<boolean>>,
  onPlay: () => void,
) {
  const index = ref(0);
  const track = computed(() => tracks[index.value]!);

  const time = ref(0);
  const playing = ref(false);
  const failed = ref(false);

  let frame = 0;
  const source = ref<string>();
  let resume = false;

  // These short clips can seek locally even when the host serves only whole MP3 files.
  onMounted(() => {
    watch(
      track,
      async ({ id }, _, onCleanup) => {
        const controller = new AbortController();
        let url: string | undefined;

        onCleanup(() => {
          controller.abort();
          if (url) URL.revokeObjectURL(url);
        });

        source.value = undefined;
        failed.value = false;

        try {
          const clip = await $fetch<Blob>("/music/" + id + ".mp3", {
            responseType: "blob",
            signal: controller.signal,
          });
          if (controller.signal.aborted) return;

          url = URL.createObjectURL(clip);
          source.value = url;
          await nextTick();

          if (resume && !controller.signal.aborted) {
            resume = false;
            await listen();
          }
        } catch {
          if (!controller.signal.aborted) {
            resume = false;
            failed.value = true;
          }
        }
      },
      { immediate: true },
    );
  });

  function sync() {
    const player = audio.value;
    if (player) time.value = player.currentTime;
  }

  function pulse() {
    cancelAnimationFrame(frame);
    sync();
    if (playing.value && motion.value) frame = requestAnimationFrame(pulse);
  }

  watch(motion, pulse);

  function start() {
    playing.value = true;
    onPlay();
    pulse();
  }

  function stop() {
    playing.value = false;
    cancelAnimationFrame(frame);
  }

  async function listen() {
    failed.value = false;
    try {
      await audio.value?.play();
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        stop();
        failed.value = true;
      }
    }
  }

  function change(dir: number) {
    resume = playing.value || resume;
    audio.value?.pause();
    stop();

    time.value = 0;
    index.value = (index.value + tracks.length + dir) % tracks.length;
  }

  function seek(event: Event) {
    const next = Number((event.target as HTMLInputElement).value);
    if (audio.value) audio.value.currentTime = next;
    time.value = next;
  }

  onBeforeUnmount(() => {
    audio.value?.pause();
    stop();
  });

  function toggle() {
    if (playing.value) audio.value?.pause();
    else void listen();
  }

  return { index, track, time, playing, failed, source, start, stop, sync, change, toggle, seek };
}
