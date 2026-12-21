<script setup lang="ts">
  import type { HeaderTheme } from "~/scene/journey/journey";
  import { links } from "~/data/profile";
  import { patches } from "~/data/patches";

  defineProps<{ theme: HeaderTheme }>();

  const awards = useTemplateRef("awards");
  const { progress } = useExpedition();
  const menu = ref(false);

  function onFocusOut(event: FocusEvent) {
    const header = event.currentTarget as HTMLElement;
    if (event.relatedTarget instanceof Node && !header.contains(event.relatedTarget)) menu.value = false;
  }

  function openAwards(event: MouseEvent) {
    menu.value = false;
    // WebKit can leave a tapped button unfocused. Give the dialog a focus target to restore.
    if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus({ preventScroll: true });
    awards.value?.open();
  }
</script>

<template>
  <header
    class="site-header"
    :class="[theme, { open: menu }]"
    @focusout="onFocusOut"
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
      :aria-label="'Open achievements, ' + progress.earned.length + '/' + patches.length + ' earned'"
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

    <SiteNavigation v-model:open="menu" />
  </header>

  <div
    v-if="menu"
    class="backdrop"
    @click="menu = false"
  ></div>

  <AwardsPanel ref="awards" />
</template>
