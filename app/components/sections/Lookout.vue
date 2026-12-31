<script setup lang="ts">
  import { profile } from "~/data/profile";
  import type { startJourney, HeaderTheme } from "~/scene/journey/journey";

  const props = defineProps<{ motion: boolean | null }>();
  const emit = defineEmits<{ theme: [mode: HeaderTheme]; launch: [event: MouseEvent] }>();

  const story = ref<HTMLElement>();
  const step = ref(0);
  const active = ref(false);

  let journey: ReturnType<typeof startJourney> | undefined;
  let initialized = false;
  let version = 0;

  defineExpose({ pause: () => journey?.pause() });

  const labels = ["Lookout", "Orbit", "Engineering", "Off duty"];
  const prompts = ["Scroll to explore", "See the work", "Back to Earth", "Experience"];

  // Position on the scrolling star field (%), cycle length and starting phase (seconds).
  const twinkles = [
    [3, 32, 6.7, 0.2],
    [5, 45, 5.6, 1.3],
    [15, 24, 6.4, 3.8],
    [25, 21, 5.4, 4.9],
    [34, 29, 4.7, 0.4],
    [44, 41, 6.9, 5.2],
    [48, 54, 7.1, 3.3],
    [51, 20, 5.1, 2.7],
    [59, 32, 6.1, 1.9],
    [73, 25, 4.3, 3.1],
    [82, 49, 5.9, 0.8],
    [86, 26, 4.9, 2.4],
    [92, 36, 7.2, 4.5],
    [95, 55, 5.3, 2.1],
  ] as const;

  function parallax(event: PointerEvent) {
    if (!active.value || step.value !== 0 || event.pointerType !== "mouse") return;

    const stage = event.currentTarget as HTMLElement;
    stage.style.setProperty("--px", (event.clientX / window.innerWidth - 0.5) * 12 + "px");
    stage.style.setProperty("--py", (event.clientY / window.innerHeight - 0.5) * 7 + "px");
  }

  function forward() {
    if (step.value === 3) {
      document.getElementById("experience")?.scrollIntoView({ behavior: "smooth" });
    } else journey?.go(step.value + 1);
  }

  function isPastLookout(bottom: number) {
    const headerHeight = document.querySelector("header")?.offsetHeight || 80;
    return bottom <= headerHeight + 1;
  }

  function updateStaticHeader() {
    if (active.value || !story.value) return;

    const bottom = story.value.getBoundingClientRect().bottom;
    emit("theme", isPastLookout(bottom) ? "paper" : "sun");
  }

  function updateChapter(chapter: number, theme: HeaderTheme) {
    step.value = chapter;
    emit("theme", theme);
  }

  async function configureJourney(motion: boolean | null) {
    const root = story.value;
    if (!root || motion === null) return;

    // A newer motion setting or unmount supersedes any pending setup.
    const token = ++version;
    const animation = motion ? await import("~/scene/journey/journey").catch(() => null) : null;
    if (token !== version) return;

    const previous = root.getBoundingClientRect();
    journey?.destroy();
    journey = undefined;
    step.value = 0;
    active.value = Boolean(animation);
    await nextTick();
    if (token !== version) return;

    // A motion toggle or a late bundle can replace the shorter static lookout.
    // Preserve the article only when the height actually changed.
    if (isPastLookout(previous.bottom) && root.offsetHeight !== Math.round(previous.height)) {
      window.scrollTo({ top: root.offsetHeight - previous.bottom, behavior: "instant" });
    }

    // Font swaps can move the linked section while the journey expands.
    if (!initialized && document.documentElement.hasAttribute("data-restoring")) {
      await document.fonts.ready;
    }
    if (token !== version) return;

    if (!initialized) {
      // Let the pre-paint script settle the scroll position before the first draw.
      initialized = true;
      document.dispatchEvent(new Event("portfolio:journey-ready"));
    }

    if (!animation) return updateStaticHeader();

    try {
      journey = animation.startJourney(root, updateChapter);
    } catch {
      active.value = false;
      await nextTick();
      updateStaticHeader();
    }
  }

  onMounted(() => {
    window.addEventListener("scroll", updateStaticHeader, { passive: true });
    watch(() => props.motion, configureJourney, { immediate: true });
  });

  onBeforeUnmount(() => {
    ++version;
    window.removeEventListener("scroll", updateStaticHeader);
    journey?.destroy();
  });
</script>

<template>
  <div
    id="top"
    ref="story"
    class="story"
    :class="{ enabled: active }"
  >
    <div
      class="flight"
      :class="{ away: step !== 0 }"
      @pointermove="parallax"
    >
      <div
        class="scenery"
        aria-hidden="true"
      >
        <div class="horizon">
          <div class="ground">
            <div class="sunrise"><LookoutLoader /></div>
            <div class="blue-hour"></div>
            <Wilderness />
          </div>
        </div>

        <div class="specks">
          <div
            class="twinkles"
            :class="{ lit: step === 1 || step === 2 }"
          >
            <i
              v-for="[x, y, period, phase] in twinkles"
              :key="x"
              :style="{
                left: x + '%',
                top: y + '%',
                animationDuration: period + 's',
                animationDelay: -phase + 's',
              }"
            ></i>
          </div>
        </div>

        <div class="earth"></div>
        <div class="spark"></div>

        <div class="craft">
          <img
            class="still"
            src="/art/satellite.webp"
            alt=""
          /><canvas></canvas>
        </div>

        <div class="cliff"></div>
        <div class="texture"></div>
      </div>

      <MountainGoat v-show="step === 0" />

      <div class="caption intro">
        <p class="eyebrow">{{ profile.headline }}</p>
        <h1>
          Jacob<br />
          Alspaw<span>.</span>
        </h1>
        <p class="lede">I build the tools that fly satellites.<br />Sometimes I fly them, too.</p>
        <a
          class="link"
          href="#experience"
          >View my work <span aria-hidden="true">↗</span></a
        >
      </div>

      <div class="caption on-shift">
        <p class="eyebrow">Ground control</p>
        <h2>
          On<br />
          shift<span>.</span>
        </h2>
        <p class="lede">My dashboards stream thousands of metrics per second. Operators choose what to watch.</p>

        <button
          class="launch-mission"
          aria-haspopup="dialog"
          :disabled="step !== 1"
          @click="emit('launch', $event)"
        >
          Launch Mission Control <span aria-hidden="true">↗</span>
        </button>
      </div>

      <div class="caption migration">
        <p class="eyebrow">Frontend leadership</p>
        <h2>650<span>+</span></h2>
        <p class="lede">
          components moved from Vue 2 to Vue 3. I led the migration at Loft Orbital and mentored engineers through the
          change.
        </p>
      </div>

      <div class="caption off-duty">
        <p class="eyebrow">Above the valley</p>
        <h2>
          Off the<br />
          clock<span>.</span>
        </h2>
        <p class="lede">I’ve climbed routes over 1,500 feet tall. This is my kind of screen break.</p>
      </div>

      <div
        v-if="active"
        class="flight-controls"
      >
        <button
          class="next"
          type="button"
          @click="forward"
        >
          <span aria-hidden="true">↓</span>{{ prompts[step] }}
        </button>

        <div class="steps">
          <button
            v-for="(label, i) in labels"
            :key="label"
            :aria-label="'Jump to ' + label"
            :aria-current="step === i ? 'step' : undefined"
            @click="journey?.go(i)"
          >
            0{{ i + 1 }}
          </button>
        </div>
      </div>

      <div class="track"><i></i></div>
    </div>
  </div>
</template>
