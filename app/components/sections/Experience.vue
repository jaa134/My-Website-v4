<script setup lang="ts">
  import { career, currentRole } from "~/data/career";
  import { links } from "~/data/profile";

  const emit = defineEmits<{ launch: [event: MouseEvent] }>();
</script>

<template>
  <section
    id="experience"
    class="block experience"
    aria-labelledby="work-title"
    tabindex="-1"
  >
    <div class="wrap history">
      <div class="heading">
        <p class="eyebrow">Career path</p>
        <h2 id="work-title">Experience<span>.</span></h2>

        <a
          class="pill"
          :href="links.resume"
          download
          >Download résumé <span aria-hidden="true">↓</span></a
        >
      </div>

      <div class="roles">
        <details
          v-for="job in career"
          :key="job.company"
          :open="job === currentRole"
        >
          <summary>
            <span class="period">{{ job.period }}</span>
            <strong>{{ job.company }}</strong>
            <span>{{ job.role }}</span><i aria-hidden="true"></i>
          </summary>

          <div class="details">
            <p
              v-for="line in job.details"
              :key="line"
            >
              {{ line }}
            </p>

            <ul aria-label="Skills">
              <li
                v-for="tool in job.tools"
                :key="tool"
              >
                {{ tool }}
              </li>
            </ul>

            <button
              v-if="job.missionControl"
              class="launch-mission"
              aria-haspopup="dialog"
              @click="emit('launch', $event)"
            >
              Launch Mission Control <span aria-hidden="true">↗</span>
            </button>
          </div>
        </details>

        <div class="education">
          <h3>Education</h3>
          <p><strong>Case Western Reserve University</strong><br />B.S. in Computer Science, cum laude · 2019</p>
          <p><strong>University of Cape Town</strong><br />Study abroad · 2017</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
  .experience {
    background: var(--paper);
  }

  .history {
    display: grid;
    grid-template-columns: 42% 1fr;
    gap: 5%;
    align-items: start;
  }

  .heading {
    position: sticky;
    top: calc(var(--edge) + 7vh);
  }

  .heading .pill {
    margin-top: 2em;
  }

  .roles {
    border-top: 1.7px solid var(--ink);
  }

  details {
    border-bottom: 1px solid #163e3959;
  }

  summary {
    display: grid;
    gap: 0.41em;
    position: relative;
    cursor: pointer;
    padding: 1.65em 3.5em 1.65em 0;
    list-style: none;
    font-size: clamp(15px, 1.24vw, 20px);
    font-weight: 500;
  }

  summary::-webkit-details-marker {
    display: none;
  }

  summary strong {
    font-size: clamp(24px, 2.45vw, 39px);
    letter-spacing: -0.05em;
    line-height: 1.06;
  }

  .period {
    font: 600 clamp(12px, 0.95vw, 16px)/1.5 var(--mono);
    text-transform: uppercase;
    color: #45635f;
    letter-spacing: 0.06em;
  }

  summary i {
    display: grid;
    place-items: center;
    position: absolute;
    right: 0;
    top: calc(50% - 20px);
    border-radius: 50%;
    border: 1px solid #163e3966;
    width: 40px;
    height: 40px;
  }

  summary i:before,
  summary i:after {
    content: "";
    position: absolute;
    width: 15px;
    height: 2px;
    background: currentColor;
  }

  summary i:after {
    transform: rotate(90deg);
  }

  [open] summary i:after {
    display: none;
  }

  [open] summary i,
  summary:hover i {
    background: var(--pine);
    color: var(--paper);
  }

  .details,
  .education {
    font-size: clamp(16px, 1.26vw, 21px);
    line-height: 1.6;
  }

  .details {
    padding-bottom: 2em;
    color: #2e4c4d;
  }

  .details p + p,
  .education p {
    margin-top: 0.9em;
  }

  ul {
    list-style: none;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.5em;
    margin-top: 1.3em;
  }

  li {
    border-radius: 4px;
    background: #e7e9dc;
    padding: 0.41em 0.75em;
    font-weight: 500;
    font-size: 0.85em;
  }

  .education {
    margin-top: 2em;
  }

  @media (max-width: 850px) {
    .history {
      grid-template-columns: 100%;
      gap: 42px;
    }

    .heading {
      position: static;
    }

    .heading .pill {
      margin-top: 1.4em;
    }
  }
</style>
