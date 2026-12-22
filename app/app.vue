<script setup lang="ts">
  import type { HeaderTheme } from "~/scene/journey/journey";

  // With no pages directory, Nuxt would serve the portfolio for every path.
  if (!["/", "/index.html"].includes(useRoute().path)) {
    throw createError({ statusCode: 404, statusMessage: "Page not found", fatal: import.meta.client });
  }

  usePortfolioHead();

  const lookout = useTemplateRef("lookout");
  const dialog = useTemplateRef("dialog");
  const theme = ref<HeaderTheme>("sun");

  const { motion, ready, toggleMotion } = useMotion();
  provide(motionKey, motion);

  const { load: loadProgress } = useExpedition();
  onMounted(loadProgress);

  function launchMission(event: MouseEvent) {
    dialog.value?.launchMission(event);
  }
</script>

<template>
  <div :class="{ quiet: !motion }">
    <a
      class="skip"
      href="#experience"
      >Skip to work</a
    >

    <SiteHeader :theme="theme" />

    <MissionDialog
      ref="dialog"
      :motion="motion"
      :pause="() => lookout?.pause()"
    />

    <main>
      <Lookout
        ref="lookout"
        :motion="ready ? motion : null"
        @ready.once="focusLinkedSection"
        @theme="theme = $event"
        @launch="launchMission"
      />
      <Experience @launch="launchMission" />
      <WebsiteGallery />
      <Workbench />
      <Journal />
      <Passport />
    </main>

    <SiteFooter
      :motion="motion"
      @toggle-motion="toggleMotion"
    />
  </div>
</template>
