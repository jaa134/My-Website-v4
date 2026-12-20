<script setup lang="ts">
  import type { Component } from "vue";
  import { OrbitReplay } from "#components";
  import { projects } from "~/data/projects";

  // PiClock has controls in the article and artwork in the display.
  type ProjectId = (typeof projects)[number]["id"];
  const load = {
    alarm: () => import("~/components/projects/piclock/MemoryAlarm.vue"),
    clock: () => import("~/components/projects/piclock/ClockArt.vue"),
    music: () => import("~/components/projects/synchrony/MusicDeck.vue"),
    campus: () => import("~/components/projects/cwruded/CampusDemo.vue"),
  };
  const MemoryAlarm = defineAsyncComponent(load.alarm);
  const ClockArt = defineAsyncComponent(load.clock);
  const demos = {
    orbit: OrbitReplay,
    music: defineAsyncComponent(load.music),
    campus: defineAsyncComponent(load.campus),
  } satisfies Record<Exclude<ProjectId, "alarm">, Component>;

  // Warm only the demo the visitor is pointing at. A click can retry a failed preload.
  function prepare(id: ProjectId) {
    if (id === "orbit" || id === current.value.id) return;
    void load[id]().catch(() => {});
    if (id === "alarm") void load.clock().catch(() => {});
  }

  const { index, select } = useSectionLink("projects", projects);
  const current = computed(() => projects[index.value]!);
  const silenced = ref(false);
  watch(index, () => {
    silenced.value = false;
  });
</script>
<template>
  <section
    id="projects"
    class="bench block"
    aria-labelledby="projects-title"
    tabindex="-1"
  >
    <div class="wrap">
      <p class="eyebrow">Selected projects</p>
      <h2 id="projects-title">The workbench<span>.</span></h2>
      <div
        class="choices"
        role="group"
        aria-label="Choose a project"
      >
        <button
          v-for="(project, i) in projects"
          :key="project.id"
          :aria-pressed="index === i"
          @pointerenter="prepare(project.id)"
          @focus="prepare(project.id)"
          @click="select(i)"
        >
          <span>0{{ i + 1 }}</span
          >{{ project.name }}
        </button>
      </div>
      <div
        class="exhibit"
        :class="current.id"
      >
        <article>
          <div aria-live="polite">
            <p class="tools">{{ current.tools }}</p>
            <h3>{{ current.headline }}</h3>
            <p class="summary">{{ current.body }}</p>
          </div>
          <MemoryAlarm
            v-if="current.id === 'alarm'"
            @silenced="silenced = $event"
          />
          <div class="actions">
            <a
              :href="current.url"
              target="_blank"
              rel="noopener"
              class="link"
              >{{ current.action }} ↗</a
            >
          </div>
        </article>
        <div
          :key="current.id"
          class="object"
        >
          <div
            v-if="current.id === 'alarm'"
            class="clock"
          >
            <ClockArt :silenced="silenced" />
          </div>
          <component
            :is="demos[current.id]"
            v-else
          />
        </div>
      </div>
    </div>
  </section>
</template>
<style scoped>
  .bench {
    background: #092e32;
    color: #fff2d5;
  }
  .choices {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    margin-top: clamp(32px, 4vw, 70px);
    border-block: 1px solid #fff3d94d;
  }
  .choices button {
    position: relative;
    display: flex;
    align-items: center;
    gap: 1em;
    text-align: left;
    font-size: clamp(16px, 1.55vw, 28px);
    padding: 1.03em 0;
    letter-spacing: -0.035em;
    font-weight: 500;
    color: #bfd3cc;
  }
  .choices span {
    font: 500 0.65em var(--mono);
    letter-spacing: 0;
    color: #fba881;
  }
  .choices button[aria-pressed="true"],
  .choices button:hover {
    color: var(--cream);
  }
  .choices button:after {
    content: "";
    position: absolute;
    inset: auto 0 -1px;
    height: 3px;
    background: #ff803e;
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 0.3s;
  }
  .choices button[aria-pressed="true"]:after {
    transform: scaleX(1);
  }
  .exhibit {
    display: grid;
    grid-template-columns: 43% 52%;
    gap: 5%;
    align-items: center;
    min-height: clamp(420px, 35vw, 650px);
    padding-top: clamp(36px, 3.6vw, 70px);
  }
  .tools {
    font: 500 clamp(11px, 1vw, 16px)/1.6 var(--mono);
    color: #a1c6bb;
  }
  h3 {
    font-size: clamp(34px, 4.3vw, 76px);
    line-height: 1;
    letter-spacing: -0.056em;
    margin: 0.33em 0 0.4em;
    max-width: 12em;
    text-wrap: balance;
  }
  .summary {
    font-size: clamp(16px, 1.45vw, 24px);
    line-height: 1.5;
    max-width: 32em;
    color: #d4e4dc;
  }
  .actions {
    display: flex;
    margin-top: 1.8em;
  }
  .alarm .actions {
    margin-top: 0.8em;
  }
  .object {
    aspect-ratio: 1.4;
    display: grid;
    place-items: center;
    grid-template-columns: minmax(0, 1fr);
    animation: present 0.48s ease-out;
    position: relative;
  }
  @keyframes present {
    from {
      opacity: 0;
      transform: translateY(18px) rotate(-3deg);
    }
  }
  .clock {
    width: 94%;
    transform: rotate(-9deg);
    filter: drop-shadow(0 25px 14px #00101066);
    transition: transform 0.4s;
  }
  .exhibit:not(.alarm) .object {
    aspect-ratio: auto;
    min-width: 0;
    width: 100%;
  }
  @media (max-width: 800px) {
    .exhibit {
      grid-template-columns: 100%;
      gap: 28px;
      padding-top: 20px;
    }
    .object {
      grid-row: 1;
      width: min(90%, 435px);
      justify-self: center;
    }
    .exhibit:not(.alarm) .object {
      max-width: 580px;
    }
    .alarm article {
      display: flex;
      flex-direction: column;
    }
    .alarm .memory {
      order: -1;
    }
    .choices {
      grid-template-columns: repeat(2, 1fr);
    }
    .choices button {
      padding: 0.83em 0;
      font-size: 16px;
      gap: 0.7em;
    }
    .choices button:nth-child(-n + 2) {
      border-bottom: 1px solid #fff3d94d;
    }
    .summary {
      max-width: none;
    }
    .actions {
      margin-top: 1.3em;
    }
  }
</style>
