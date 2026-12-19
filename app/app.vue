<script setup lang="ts">
  import { address, links } from "~/data/portfolio";
  import { patches } from "~/composables/useExpedition";
  import type { OrbitPose } from "~/scene/journey";

  const lookout = ref<{ pause: () => OrbitPose | undefined }>();
  const mission = ref<HTMLDialogElement>();
  const flight = shallowRef<{ origin?: OrbitPose; trigger: HTMLElement; y: number }>();
  function launchMission(event: MouseEvent) {
    const dialog = mission.value;
    if (!dialog || dialog.open) return;
    const trigger = event.currentTarget as HTMLElement;
    const origin = lookout.value?.pause();
    flight.value = { origin, trigger, y: window.scrollY };
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  function endMission() {
    if (!flight.value) return;
    const { trigger, y } = flight.value;
    flight.value = undefined;
    trigger.focus({ preventScroll: true });
    if (window.scrollY !== y) window.scrollTo({ top: y, behavior: "instant" });
  }

  const theme = ref<"sun" | "dark" | "paper">("sun");
  const motion = ref(true);
  const menu = ref(false);
  const awards = ref<{ open: () => void }>();
  const { progress } = useExpedition();
  provide("motion", motion);
  const toggle = ref<HTMLButtonElement>();
  const copied = ref(false);
  const copyFailed = ref(false);
  const nav = [
    ["Experience", "experience"],
    ["Projects", "projects"],
    ["About", "about"],
    ["Passport", "passport"],
    ["Contact", "contact"],
  ] as const;
  let timeout: ReturnType<typeof setTimeout>;
  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      copied.value = true;
      copyFailed.value = false;
    } catch {
      copied.value = false;
      copyFailed.value = true;
    }
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      copied.value = false;
      copyFailed.value = false;
    }, 3000);
  }
  function openAwards() {
    menu.value = false;
    awards.value?.open();
  }
  function closeMenu(e: KeyboardEvent) {
    if (e.key === "Escape" && menu.value) {
      menu.value = false;
      toggle.value?.focus();
    }
  }
  function changeMotion() {
    motion.value = !motion.value;
    try {
      localStorage.setItem("portfolio-motion", String(motion.value));
    } catch {
      // The setting still applies for this visit when storage is unavailable.
    }
  }
  const ready = ref(false);
  onMounted(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => {
      let saved = null;
      try {
        saved = localStorage.getItem("portfolio-motion");
      } catch {
        // Fall back to the device's motion preference.
      }
      motion.value = saved === null ? !media.matches : saved === "true";
    };
    preference();
    ready.value = true;
    media.addEventListener("change", preference);
    window.addEventListener("keydown", closeMenu);
    onBeforeUnmount(() => {
      window.removeEventListener("keydown", closeMenu);
      media.removeEventListener("change", preference);
      clearTimeout(timeout);
    });
  });
</script>
<template>
  <div
    class="site"
    :class="{ quiet: !motion }"
  >
    <a
      class="skip"
      href="#experience"
      >Skip to work</a
    >
    <header
      class="site-header"
      :class="[theme, { open: menu }]"
      @focusout="
        (e) => {
          if (e.relatedTarget && !(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) menu = false;
        }
      "
    >
      <a
        class="brand"
        href="#top"
        aria-label="Jacob Alspaw, back to the lookout"
        @click="menu = false"
      >
        <svg
          viewBox="0 0 82 48"
          aria-hidden="true"
        >
          <circle
            cx="58"
            cy="12"
            r="11"
            fill="#f3692e"
          />
          <path
            fill="currentColor"
            d="M4 43 27 9l8 11L46 4l32 39H44L27 20l-8 13h9l7 10H4zm37-17 6 8h12L46 17z"
            fill-rule="evenodd"
          />
        </svg>
      </a>
      <button
        class="patch-button"
        aria-haspopup="dialog"
        :aria-label="'Open achievements, ' + progress.earned.length + ' earned'"
        @click="openAwards"
      >
        <svg
          width="23"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          aria-hidden="true"
        >
          <path d="M3 5l9-3 9 3v7q0 6-9 10-9-4-9-10Z" />
          <path d="m6 14 4-6 3 4 2-2 3 4Z" /></svg
        ><span>{{ progress.earned.length }}/{{ patches.length }}</span>
      </button>
      <a
        class="cv"
        :href="links.resume"
        target="_blank"
        rel="noopener"
        >Résumé <span aria-hidden="true">↗</span></a
      >
      <button
        ref="toggle"
        class="menu-button"
        aria-controls="site-links"
        :aria-expanded="menu"
        @click="menu = !menu"
      >
        {{ menu ? "Close ×" : "Menu ☰" }}
      </button>
      <nav
        id="site-links"
        aria-label="Primary"
      >
        <a
          v-for="[name, id] in nav"
          :key="id"
          :href="'#' + id"
          @click="menu = false"
          >{{ name }}</a
        >
      </nav>
    </header>
    <div
      v-if="menu"
      class="backdrop"
      @click="menu = false"
    ></div>
    <AwardsPanel ref="awards" />
    <dialog
      ref="mission"
      class="mission"
      data-lenis-prevent
      aria-label="Mission Control"
      @close="endMission"
    >
      <button
        class="exit-mission"
        aria-label="Close Mission Control"
        autofocus
        @click="mission?.close()"
      >
        <svg
          aria-hidden="true"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
        >
          <path d="M3 3L17 17M17 3L3 17" />
        </svg>
      </button>
      <Suspense v-if="flight">
        <LazyMissionControl
          :origin="flight.origin"
          :motion="motion"
          @exit="mission?.close()"
        />
        <template #fallback><p class="connecting">Connecting to the simulator…</p></template>
      </Suspense>
    </dialog>
    <main>
      <Lookout
        ref="lookout"
        :motion="ready && motion"
        @theme="theme = $event"
        @launch="launchMission"
      />
      <Experience @launch="launchMission" />
      <Workbench />
      <Journal />
      <Passport />
    </main>
    <footer
      id="contact"
      class="contact"
      tabindex="-1"
    >
      <div class="contact-main">
        <div class="wrap">
          <p class="eyebrow">Contact</p>
          <h2>Get in touch<span>.</span></h2>
          <p class="invite">Tell me about your next project, or a climb I should try.</p>
          <div class="email-line">
            <a :href="'mailto:' + address">{{ address }}</a>
            <button
              type="button"
              aria-live="polite"
              @click="copyAddress"
            >
              {{ copied ? "Copied ✓" : copyFailed ? "Select the address to copy" : "Copy email" }}
            </button>
          </div>
          <div class="socials">
            <a
              v-for="(url, name) in links.social"
              :key="name"
              :href="url"
              target="_blank"
              rel="noopener"
              >{{ name }} ↗</a
            >
          </div>
        </div>
        <Campfire />
      </div>
      <div class="wrap base">
        <span>© Jacob Alspaw</span>
        <button
          :aria-pressed="motion"
          @click="changeMotion"
        >
          Motion {{ motion ? "on" : "off" }}
        </button>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  </div>
</template>
