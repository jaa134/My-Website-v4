<script setup lang="ts">
  import type { OrbitPose } from "~/scene/spacecraft/renderer";

  const props = defineProps<{ motion: boolean; pause: () => OrbitPose | undefined }>();
  const { mission, flight, launchMission, endMission } = useMissionDialog(() => props.pause());

  defineExpose({ launchMission });
</script>

<template>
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
</template>
