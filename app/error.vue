<script setup lang="ts">
  import type { NuxtError } from "#app";

  const { error } = defineProps<{ error: NuxtError }>();
  const { motion } = useMotion();

  const missing = error.statusCode === 404;
  const description = missing
    ? "Even the mountain goat can’t find this page."
    : "Something went wrong loading the portfolio.";

  useSeoMeta({
    title: missing ? "404 · Page not found — Jacob Alspaw" : "Something went wrong — Jacob Alspaw",
    robots: "noindex",
    description,
    themeColor: "#0b1e35",
  });
</script>

<template>
  <main
    class="off-trail"
    :class="{ quiet: !motion }"
  >
    <div
      class="valley"
      aria-hidden="true"
    >
      <div class="stars"></div>
      <div class="ridge"></div>

      <img
        v-if="missing"
        class="marker"
        src="/art/trail-sign.svg"
        alt=""
        width="640"
        height="600"
      />
    </div>

    <a
      class="signature"
      href="/"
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
          d="M4 43 27 9l8 11L46 4l32 39H44L27 20l-8 13h9l7 10H4zm37-17 6 8h12L46 23z"
          fill-rule="evenodd"
        />
      </svg>
      Jacob Alspaw
    </a>

    <div class="message">
      <p class="eyebrow">{{ missing ? "404 · Page not found" : "Error " + error.statusCode }}</p>
      <h1>{{ missing ? "Off trail" : "Lost signal" }}<span>.</span></h1>
      <p class="description">{{ description }}</p>

      <a
        class="pill"
        href="/"
      >
        <svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M21 12H3m8-8-8 8 8 8" />
        </svg>
        Back to the lookout
      </a>
    </div>
  </main>
</template>

<style scoped>
  .off-trail {
    position: relative;
    isolation: isolate;
    display: grid;
    grid-template-rows: auto 1fr;
    min-height: 100vh;
    min-height: max(100svh, 31vw);
    padding: 0 var(--gutter);
    overflow: hidden;
    color: var(--cream);
    background: #081b32;
  }

  .valley,
  .stars,
  .ridge,
  .valley::after {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  .valley {
    z-index: -1;
    background:
      linear-gradient(90deg, #031426b8, transparent 65%),
      url("/art/night.webp") 70% 32% / cover no-repeat;
  }

  .stars {
    bottom: 46%;
    background: url("/art/stars.png");
    mask-image: linear-gradient(black, black 35%, transparent 78%);
  }

  .stars::after {
    content: "";
    position: absolute;
    top: 27%;
    left: 46%;
    width: clamp(3rem, 9vw, 10rem);
    height: 2px;
    transform: rotate(-16deg);
    background: linear-gradient(90deg, transparent, #ffecbb);
    filter: drop-shadow(0 0 4px #ffd689);
    animation: meteor 10s ease-out infinite;
  }

  @keyframes meteor {
    0% {
      opacity: 0;
      transform: rotate(-16deg) translateX(-100%);
    }

    7% {
      opacity: 1;
    }

    18%,
    100% {
      opacity: 0;
      transform: rotate(-16deg) translateX(160%);
    }
  }

  .ridge {
    top: 73%;
    background: #041728;
    clip-path: polygon(0 85%, 20% 100%, 40% 97%, 53% 88%, 67% 69%, 80% 56%, 93% 31%, 100% 9%, 100% 100%, 0 100%);
  }

  .marker {
    position: absolute;
    bottom: -1px;
    left: 59%;
    transform: translateX(-50%);
    width: min(39vw, 60vh);
    height: auto;
  }

  .valley::after {
    content: "";
    background: url("/art/grain.png");
    opacity: 0.08;
    mix-blend-mode: screen;
  }

  .signature {
    display: inline-flex;
    align-items: center;
    gap: 0.9em;
    justify-self: start;
    min-height: var(--edge);
    font-weight: 700;
    letter-spacing: -0.04em;
    font-size: clamp(16px, 1.35vw, 21px);
  }

  .signature svg {
    width: clamp(42px, 4.2vw, 72px);
  }

  .message {
    align-self: center;
    margin-block: 2.5rem max(5rem, 17svh);
    max-width: 51%;
  }

  .eyebrow {
    color: #ffb37b;
  }

  h1 {
    font-size: clamp(64px, 11vw, 190px);
    margin: 0.15em 0;
  }

  .description {
    font-size: clamp(17px, 1.6vw, 26px);
    letter-spacing: -0.025em;
    text-wrap: balance;
  }

  .pill {
    margin-top: clamp(24px, 3.8vh, 48px);
    color: var(--ink);
    background: #ff8b49;
    gap: 0.75em;
  }

  .pill:hover {
    background: var(--cream);
  }

  a:focus-visible {
    outline-color: var(--cream);
  }

  @media (max-aspect-ratio: 1/1) {
    .off-trail {
      grid-template-rows: auto auto;
      align-content: start;
      padding-bottom: max(43svh, 61vw);
    }

    .valley {
      background: linear-gradient(#07172c, #0d223c 45%, #041728);
    }

    .valley::before {
      content: "";
      position: absolute;
      inset: auto 0 0;
      height: max(61svh, 79vw);
      background: url("/art/night.webp") 85% bottom / auto 100% no-repeat;
      mask-image: linear-gradient(transparent, black 24%);
    }

    .stars {
      bottom: 34%;
    }

    .stars::after {
      top: 16%;
      left: 76%;
    }

    .marker {
      width: min(78vw, 46svh);
      left: 28%;
    }

    .message {
      margin-block: clamp(1rem, 10svh - 1.7rem, 5rem) 0;
      max-width: 100%;
    }

    h1 {
      font-size: 18vw;
    }

    .description {
      max-width: 21em;
    }
  }

  @media (max-height: 690px) and (orientation: portrait) {
    .message {
      margin-top: 1rem;
    }

    .valley::before {
      height: max(53svh, 72vw);
    }
  }

  @media (max-height: 520px) and (orientation: landscape) {
    .signature {
      min-height: 46px;
    }

    .message {
      margin-block: 1rem 2.8rem;
    }

    h1 {
      font-size: min(19vh, 10vw);
    }

    .pill {
      margin-top: 1rem;
    }
  }
</style>
