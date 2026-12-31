<script setup lang="ts">
  import type { Component } from "vue";
  import { CampusDemo, ClockArt, MemoryAlarm, MusicDeck, OrbitReplay } from "#components";
  import { projects } from "~/data/projects";

  type ProjectId = (typeof projects)[number]["id"];

  // PiClock uses both columns, so its controls and clock render separately below.
  const demos = {
    orbit: OrbitReplay,
    music: MusicDeck,
    campus: CampusDemo,
  } satisfies Record<Exclude<ProjectId, "alarm">, Component>;

  const { current: selectedProject, select: selectProject, hasNavigated } = useSectionLink("projects", projects);

  const alarmSilenced = ref(false);

  watch(selectedProject, () => {
    alarmSilenced.value = false;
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
          v-for="(project, index) in projects"
          :key="project.id"
          type="button"
          :aria-pressed="selectedProject.id === project.id"
          @click="selectProject(index)"
        >
          <span aria-hidden="true">{{ String(index + 1).padStart(2, "0") }}</span>
          {{ project.name }}
        </button>
      </div>

      <div
        class="exhibit"
        :class="selectedProject.id"
      >
        <article>
          <div aria-live="polite">
            <p class="tools">{{ selectedProject.tools }}</p>
            <h3>{{ selectedProject.headline }}</h3>
            <p class="summary">{{ selectedProject.body }}</p>
          </div>

          <MemoryAlarm
            v-if="selectedProject.id === 'alarm'"
            class="alarm-controls"
            @silenced="alarmSilenced = $event"
          />

          <div class="actions">
            <a
              :href="selectedProject.url"
              target="_blank"
              rel="noopener"
              class="link"
            >
              {{ selectedProject.action }} ↗
            </a>
          </div>
        </article>

        <div
          :key="selectedProject.id"
          class="demo"
          :class="{ present: hasNavigated }"
        >
          <div
            v-if="selectedProject.id === 'alarm'"
            class="clock"
          >
            <ClockArt :silenced="alarmSilenced" />
          </div>

          <component
            :is="demos[selectedProject.id]"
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

  html[data-restoring="bookmark"] .choices,
  html[data-restoring="bookmark"] .exhibit {
    visibility: hidden;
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

  .choices button::after {
    content: "";
    position: absolute;
    inset: auto 0 -1px;
    height: 3px;
    background: #ff803e;
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 0.3s;
  }

  html[data-restoring] .choices button::after {
    transition: none;
  }

  .choices button[aria-pressed="true"]::after {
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

  .demo {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    place-items: center;
    width: 100%;
    min-width: 0;
  }

  .demo.present {
    animation: present 0.48s ease-out;
  }

  @keyframes present {
    from {
      opacity: 0;
      transform: translateY(18px) rotate(-3deg);
    }
  }

  .alarm .actions {
    margin-top: 0.8em;
  }

  .alarm .demo {
    aspect-ratio: 1.4;
  }

  .clock {
    width: 94%;
    transform: rotate(-9deg);
    filter: drop-shadow(0 25px 14px #00101066);
  }

  @media (max-width: 800px) {
    .exhibit {
      grid-template-columns: 100%;
      gap: 28px;
      padding-top: 20px;
    }

    .demo {
      grid-row: 1;
      justify-self: center;
      max-width: 580px;
    }

    .alarm .demo {
      width: min(90%, 435px);
    }

    .alarm article {
      display: flex;
      flex-direction: column;
    }

    .alarm-controls {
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
