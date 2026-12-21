<script setup lang="ts">
  const { earn, progress } = useExpedition();
  const found = computed(() => progress.value.earned.includes("goat"));
</script>

<template>
  <div class="slope">
    <div class="landscape">
      <button
        class="goat"
        aria-label="Mountain goat"
        :aria-pressed="found"
        @click="earn('goat')"
      >
        <svg
          viewBox="0 0 72 62"
          aria-hidden="true"
        >
          <ellipse
            cx="33"
            cy="55"
            rx="28"
            ry="3"
            fill="#101f25"
            opacity=".33"
          />

          <g
            stroke="#203538"
            stroke-linejoin="round"
            stroke-width="1.4"
          >
            <path
              fill="#b4bfb2"
              d="M18 32 31 38 24 54h-4l1-12-5-5M41 35h10l-6 9-6 10h-4l4-13Z"
            />
            <path
              fill="#fff7db"
              d="M12 28 5 21l1 8 6 4-1 6 3 2v14h5l2-12 2-2 2 3 5-3 4 3 5-3 3 1 4 12h5l-2-13 4-12-3-13-8 4-5 4-12-1Z"
            />

            <g class="head">
              <path
                fill="#182a30"
                d="M52 13Q48 3 39 3q8 3 9 13m10-2Q55 5 46 3q7 4 8 13"
              />
              <path
                fill="#fff7db"
                d="M41 22 47 15l-5-5 9 2 7 1 10 10-2 4-6 1-3 8-3-6-3 5-4-6"
              />
              <circle
                cx="57"
                cy="19"
                r="1.4"
                fill="#203538"
              />
              <path
                fill="#203538"
                d="m64 23 4 1-2 3Z"
              />
            </g>

            <path
              v-if="found"
              fill="#ff6532"
              d="M41 19q3 10 14 14l-2 5-9-6-11 5 4-8 4-1-3-6z"
            />
          </g>
        </svg>
      </button>
    </div>
  </div>
</template>

<style scoped>
  .slope {
    position: absolute;
    inset: 0;
    pointer-events: none;
    opacity: calc(1 - var(--dusk, 0) * 0.4);
    transform: var(--lift, none);
  }

  .goat {
    position: absolute;
    left: 60.7%;
    top: 86.8%;
    width: clamp(44px, 4.1%, 80px);
    height: clamp(44px, 5vw, 78px);
    display: grid;
    place-items: end center;
    pointer-events: auto;
    transform: translate(-50%, -100%);
    animation: walk 14s ease-in-out infinite;
    filter: drop-shadow(0 2px 2px #092c3877);
  }

  @media (aspect-ratio > 16/9) {
    .slope .landscape {
      container-type: inline-size;
    }
  }

  .goat svg {
    width: 90%;
    overflow: visible;
    animation: turn 14s infinite;
  }

  .goat:hover,
  .goat:focus-visible,
  .goat[aria-pressed="true"] {
    animation-play-state: paused;
  }

  .goat[aria-pressed="true"] svg {
    animation-play-state: paused;
  }

  .goat:hover svg,
  .goat:focus-visible svg {
    animation-play-state: paused;
    scale: 1.12;
    transform-origin: bottom;
  }

  .head {
    transform-origin: 45px 25px;
    animation: nod 5s infinite;
  }

  @keyframes walk {
    0%,
    12%,
    100% {
      translate: 0 0;
    }

    24% {
      translate: 1.2cqw -0.9vh;
    }

    36%,
    58% {
      translate: 2.6cqw -1.6vh;
    }

    65% {
      translate: 2.5cqw -1.6vh;
    }

    85% {
      translate: 0 0;
    }
  }

  @keyframes turn {
    0%,
    59%,
    92%,
    100% {
      transform: rotateY(0deg);
    }

    64%,
    86% {
      transform: rotateY(180deg);
    }
  }

  @keyframes nod {
    0%,
    35%,
    76%,
    100% {
      transform: rotate(0);
    }

    51%,
    65% {
      transform: rotate(36deg);
    }
  }

  @container flight (max-aspect-ratio: 105/100) {
    .goat {
      top: 84.6%;
      left: 62.8%;
    }
  }

  @container flight (max-height: 450px) {
    .goat {
      top: 83%;
      left: 63%;
    }
  }
</style>
