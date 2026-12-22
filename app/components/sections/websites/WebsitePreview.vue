<script setup lang="ts">
  import type { Website } from "~/data/websites";

  defineProps<{
    site: Website;
    sizes: string;
  }>();
</script>

<template>
  <article>
    <a
      :href="site.url"
      target="_blank"
      rel="noopener"
      aria-description="Opens in a new tab"
    >
      <h3>
        {{ site.name }}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <path d="M5 19 19 5M5 5h14v14" />
        </svg>
      </h3>

      <div class="preview">
        <div
          class="address"
          aria-hidden="true"
        >
          {{ site.host }}
        </div>

        <div class="screenshot">
          <img
            :src="site.src"
            :srcset="site.srcset"
            :sizes="sizes"
            width="1500"
            height="875"
            loading="lazy"
            decoding="async"
            fetchpriority="low"
            :alt="site.alt"
          />
        </div>
      </div>
    </a>

    <p>{{ site.description }}</p>
  </article>
</template>

<style scoped>
  /* Read the project name before its screenshot description. */
  a {
    display: flex;
    flex-direction: column-reverse;
    border-radius: 12px;
  }

  .preview {
    container-type: inline-size;
    overflow: hidden;
    background: var(--paper);
    border-radius: 12px;
    box-shadow:
      0 0 0 1px #0d343638,
      0 3px 0 #0d343629,
      0 12px 24px -12px #0d343652;
    transition: transform 0.25s ease;
  }

  .address {
    padding: 0.8em 1em;
    font: 500 clamp(11px, 0.95vw, 15px)/1.2 var(--mono);
    text-align: center;
    color: #345354;
    border-bottom: 1px solid #0d343626;
    overflow-wrap: anywhere;
  }

  @container (min-width: 17rem) {
    .address {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
    }

    .address::before {
      content: "";
      width: 0.6em;
      aspect-ratio: 1;
      border-radius: 50%;
      background: var(--orange);
      box-shadow:
        1em 0 #e9ae42,
        2em 0 #5d9684;
    }
  }

  /* Reserve the image space even when the browser skips rendering offscreen previews. */
  .screenshot {
    aspect-ratio: 12 / 7;
    content-visibility: auto;
  }

  img {
    width: 100%;
    height: auto;
  }

  h3 {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: clamp(18px, 1.6vw, 28px) 0 8px;
    font-size: clamp(26px, 2.6vw, 44px);
  }

  svg {
    width: clamp(32px, 2.85vw, 46px);
    padding: 0.26em;
    border-radius: 50%;
    background: var(--pine);
    color: var(--paper);
    transition: background-color 0.2s ease;
  }

  p {
    color: #2e4c4d;
    font-size: clamp(16px, 1.3vw, 22px);
    text-wrap: balance;
  }

  @media (hover: hover) {
    a:hover .preview {
      transform: translateY(-4px);
    }

    a:hover svg {
      background: var(--orange);
      color: var(--ink);
    }
  }
</style>
