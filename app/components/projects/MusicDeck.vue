<script setup lang="ts">
  import tracks from "~/data/datasets/music.json";
  const { earn } = useExpedition();
  const audio = ref<HTMLAudioElement>();
  const index = ref(0);
  const track = computed(() => tracks[index.value]!);
  const time = ref(0);
  const playing = ref(false);
  const failed = ref(false);
  const ratio = computed(() => time.value / track.value.duration);
  const spin = computed(() => (time.value * track.value.bpm) / 240);
  const motion = inject<Ref<boolean>>("motion", ref(true));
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

  function clock(n: number) {
    return Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
  }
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
    earn("music");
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
</script>
<template>
  <div
    class="deck"
    :class="track.id"
    role="group"
    aria-label="Synchrony sample player"
  >
    <audio
      ref="audio"
      :src="source"
      preload="metadata"
      @playing="start"
      @pause="stop"
      @ended="stop"
      @timeupdate="sync"
      @error="failed = true"
    ></audio>
    <div
      class="sleeve"
      aria-hidden="true"
    >
      <div
        class="record"
        :class="{ spinning: playing }"
        :style="{ transform: motion ? 'rotate(' + spin + 'turn)' : undefined }"
      ></div>
      <div class="cover">
        <b>Syn<br />chrony.</b><small>Side 0{{ index + 1 }}</small>
      </div>
    </div>
    <div class="song">
      <div aria-live="polite">
        <small>Original demo · {{ track.bpm }} BPM</small><strong>{{ track.title }}</strong>
      </div>
      <div class="transport">
        <button
          aria-label="Previous track"
          @click="change(-1)"
        >
          <svg viewBox="0 0 20 20"><path d="M2 3h2v14H2zm3 7 12-7v14Z" /></svg>
        </button>
        <button
          class="listen"
          :disabled="!source"
          :aria-label="(playing ? 'Pause ' : 'Play ') + track.title"
          @click="playing ? audio?.pause() : listen()"
        >
          <svg viewBox="0 0 20 20">
            <path :d="playing ? 'M4 3h4v14H4zm8 0h4v14h-4z' : 'M5 2l13 8-13 8z'" />
          </svg>
        </button>
        <button
          aria-label="Next track"
          @click="change(1)"
        >
          <svg viewBox="0 0 20 20"><path d="M18 3h-2v14h2zm-3 7L3 3v14Z" /></svg>
        </button>
      </div>
    </div>
    <div class="wave">
      <i
        v-for="(n, i) in track.peaks"
        :key="i"
        :style="{ height: n * 0.74 + '%' }"
        :class="{
          played: i / track.peaks.length < ratio,
          beat: playing && motion && Math.abs(i - ratio * track.peaks.length) < 1.3,
        }"
      ></i>
      <input
        type="range"
        :disabled="!source"
        min="0"
        :max="track.duration"
        step=".1"
        :value="time"
        :aria-valuetext="clock(time)"
        aria-label="Seek through track"
        @input="seek"
      />
    </div>
    <div class="times">
      <span>{{ clock(time) }}</span><span
        v-if="failed"
        role="alert"
        >This track couldn’t play.</span
      ><span>{{ clock(track.duration) }}</span>
    </div>
  </div>
</template>
<style scoped>
  .deck {
    width: min(100%, 535px);
    --label: #ff8848;
    padding: 4% 0;
  }
  .night-pass {
    --label: #b2a7ff;
  }
  .still-water {
    --label: #75d7ba;
  }
  .sleeve {
    position: relative;
    isolation: isolate;
    width: min(49%, 260px);
    aspect-ratio: 1;
    margin: 4% auto 10%;
    transform: translateX(-20%) rotate(-8deg);
    filter: drop-shadow(0 14px 18px #02101266);
  }
  .cover {
    display: grid;
    width: 100%;
    height: 100%;
    border-radius: 3%;
    place-items: center;
    background: repeating-radial-gradient(circle at 90% 110%, var(--label) 0 6%, #faead0 6.4% 9%);
    color: #092e32;
    container-type: inline-size;
    position: relative;
  }
  .cover b {
    font:
      800 23cqw/0.85 Barlow,
      Impact,
      sans-serif;
    letter-spacing: -0.04em;
    text-transform: uppercase;
  }
  .cover small {
    position: absolute;
    bottom: 6%;
    left: 7%;
    font: 700 5cqw var(--mono);
    background: var(--cream);
    padding: 2%;
  }
  .record {
    position: absolute;
    height: 97%;
    aspect-ratio: 1;
    left: 51%;
    top: 1.5%;
    border-radius: 50%;
    z-index: -1;
    background:
      radial-gradient(circle, #092e32 1%, var(--label) 1.1% 22%, transparent 22.2%),
      conic-gradient(#01050a88, #7795a855, #02080e99, #7795a855, #02080e88),
      repeating-radial-gradient(circle, #070b13 0 2px, #1a2437 2px 4px);
  }
  .record:after {
    content: "";
    position: absolute;
    border: 3px solid #112e39;
    border-top-color: transparent;
    border-radius: 50%;
    inset: 37%;
  }
  .spinning {
    will-change: transform;
  }
  .song,
  .times,
  .transport,
  .wave {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .song {
    gap: 10px;
    flex-wrap: wrap;
  }
  .song small,
  .times {
    font: 500 12px var(--mono);
    color: #bdd7cd;
  }
  .song strong {
    display: block;
    font-size: clamp(24px, 2.3vw, 34px);
    letter-spacing: -0.04em;
  }
  .transport button {
    width: 44px;
    min-height: 44px;
    display: grid;
    place-items: center;
  }
  .transport svg {
    width: 22px;
    fill: currentColor;
  }
  .transport .listen {
    background: var(--label);
    color: var(--pine);
    border-radius: 50%;
    width: 50px;
    height: 50px;
  }
  .transport button:hover {
    color: white;
  }
  .wave {
    position: relative;
    height: 65px;
    gap: 2px;
    margin: 8px 0 2px;
  }
  .wave i {
    flex: 1;
    background: #588181;
    border-radius: 5px;
    transition: transform 0.12s;
  }
  .wave i.played {
    background: var(--label);
  }
  .wave i.beat {
    transform: scaleY(1.35);
    background: white;
  }
  .wave input {
    position: absolute;
    inset: 0;
    opacity: 0;
    width: 100%;
    cursor: pointer;
    margin: 0;
  }
  .wave:focus-within {
    outline: 2px solid var(--cream);
    outline-offset: 3px;
  }
</style>
