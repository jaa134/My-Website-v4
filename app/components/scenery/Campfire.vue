<script setup lang="ts">
  const camp = ref<SVGSVGElement>();
  const inView = ref(false);
  let observer: IntersectionObserver | undefined;

  onMounted(() => {
    if (!camp.value || !window.IntersectionObserver) return;

    observer = new IntersectionObserver(([entry]) => {
      inView.value = entry?.isIntersecting ?? false;
    });
    observer.observe(camp.value);
  });

  onBeforeUnmount(() => observer?.disconnect());

  // Position and period of the brighter stars, in the landscape's viewBox.
  const stars = [
    [142, 124, 6.1],
    [216, 57, 4.6],
    [269, 274, 7.3],
    [329, 161, 5.2],
    [390, 45, 6.8],
    [533, 205, 5.7],
    [592, 102, 4.4],
    [702, 40, 6.5],
    [759, 171, 5.1],
    [856, 83, 7.1],
  ] as const;
</script>

<template>
  <svg
    ref="camp"
    class="camp"
    :class="{ resting: !inView }"
    viewBox="0 0 1000 800"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="camp-glow">
        <stop
          stop-color="#ffcc54"
          stop-opacity=".85"
        />
        <stop
          offset=".45"
          stop-color="#ff8d27"
          stop-opacity=".42"
        />
        <stop
          offset="1"
          stop-color="#ff4924"
          stop-opacity="0"
        />
      </radialGradient>

      <linearGradient
        id="camp-flame"
        x2="0"
        y2="1"
      >
        <stop stop-color="#ff5929" />
        <stop
          offset=".57"
          stop-color="#ff8724"
        />
        <stop
          offset="1"
          stop-color="#ffcd37"
        />
      </linearGradient>
    </defs>

    <g fill="#fff5d2">
      <path
        v-for="([x, y, period], i) in stars"
        :key="x"
        class="star"
        :transform="'translate(' + x + ' ' + y + ')'"
        :style="{ animationDuration: period + 's', animationDelay: -i * 1.7 + 's' }"
        d="M0-5 1-1 4 0 1 1 0 5-1 1-4 0-1-1Z"
      />
    </g>

    <g class="flyover">
      <path
        stroke="#dce7d6"
        stroke-width="2"
        d="M-16 0h32M0-7v-7"
      />
      <path
        fill="#6497b2"
        stroke="#c4e2ee"
        stroke-width="1.2"
        d="M-34-6h21V6h-21zM13-6h21V6H13z"
      />
      <path
        stroke="#183752"
        stroke-width="1.3"
        d="M-27-5V5m7-10V5M20-5V5m7-10V5M-33 0h19m28 0h19"
      />

      <path
        fill="#f59745"
        d="M-8-7H8V7H-8z"
      />
      <path
        fill="#ffe7ad"
        d="M-8-7H8L4-3H-8zM-6 9Q0 17 9 9Z"
      />
      <path
        fill="#8e4328"
        d="M4-3 8-7V7H4Z"
      />

      <circle
        class="beacon"
        cy="-14"
        r="2.2"
        fill="#fff8c5"
      />
    </g>

    <path
      class="ripple"
      fill="#ffedab"
      d="M371 480l38-3 24 3zm9 11 29-4 27 2zm47 11 55-3-19 3zM406 510l30-4 27 3zm-40 11 43-3 13 2z"
    />

    <g transform="translate(407 648)">
      <g
        class="firelight"
        fill="url(#camp-glow)"
      >
        <ellipse
          cy="-35"
          rx="149"
          ry="143"
        />
        <ellipse
          cy="18"
          rx="224"
          ry="75"
        />
      </g>

      <path
        class="flame"
        fill="#fa521e"
        d="M-36-2Q-61-26-47-53L-30-37Q-46-69-24-87L-21-66Q-4-83-12-132Q18-111 15-76L12-66 30-83Q39-67 31-45L48-62Q56-19 31-3L3 2Z"
      />
      <path
        class="flame gold"
        fill="url(#camp-flame)"
        d="M-33-1Q-52-29-39-43L-24-27Q-30-62-11-82L-5-59Q14-80 6-106Q32-86 22-53L17-31Q33-42 39-63Q51-21 24-1L-10 3Z"
      />
      <path
        class="flame inner"
        fill="#ffe555"
        d="M-28-3Q-35-18-29-34L-16-19Q-24-38-13-62L-4-44Q9-54 12-83Q19-57 11-40L10-24 27-47Q37-22 22-6L-4 4Z"
      />
      <path
        class="flame core"
        fill="#fffac2"
        d="M-19-1Q-28-15-19-29L-9-15Q-12-32 1-50L6-19 16-31Q25-14 13-3L-5 4Z"
      />

      <ellipse
        v-for="i in 17"
        :key="i"
        class="ember"
        :cx="((i * 23) % 71) - 35"
        :cy="-20 - ((i * 37) % 64)"
        :rx="1 + (i % 3) * 0.65"
        :ry="2 + (i % 4)"
        :fill="i % 3 ? '#ffc04c' : '#ff7126'"
        :style="{
          '--drift': 15 + ((i * 13) % 50) + 'px',
          '--lift': -95 - ((i * 19) % 86) + 'px',
          animationDuration: 2.6 + (i % 8) * 0.29 + 's',
          animationDelay: -i * 1.53 + 's',
        }"
      />

      <path
        class="flecks"
        fill="#ffe268"
        d="M-37-94l-4-9 6-8 1 9zm60-41 4-14 2 10-6 12zM56-92l2-13 3 8-5 10z"
      />
    </g>
  </svg>
</template>

<style scoped>
  .camp {
    display: block;
    pointer-events: none;
    background: url("/art/campsite.svg") center / 100% 100% no-repeat;
  }

  .camp.resting * {
    animation-play-state: paused;
  }

  .star,
  .beacon {
    animation: gleam 2.4s ease-in-out infinite;
  }

  @keyframes gleam {
    0%,
    100% {
      opacity: 0.18;
    }

    48% {
      opacity: 1;
    }

    70% {
      opacity: 0.45;
    }

    84% {
      opacity: 0.64;
    }
  }

  .flyover {
    transform: translate(630px, 88px) rotate(-13deg);
    animation: pass 22s linear -4s infinite;
  }

  @keyframes pass {
    0% {
      opacity: 0;
      transform: translate(160px, 191px) rotate(-28deg);
    }

    8% {
      opacity: 1;
    }

    20% {
      transform: translate(341px, 108px) rotate(-21deg);
    }

    40% {
      transform: translate(535px, 66px) rotate(-12deg);
    }

    60% {
      transform: translate(733px, 71px) rotate(-3deg);
    }

    67% {
      opacity: 1;
    }

    78%,
    100% {
      opacity: 0;
      transform: translate(897px, 115px) rotate(12deg);
    }
  }

  .ripple {
    animation: shimmer 4s ease-in-out infinite alternate;
  }

  @keyframes shimmer {
    from {
      opacity: 0.3;
      transform: translateX(-7px);
    }

    to {
      opacity: 0.88;
      transform: translateX(9px);
    }
  }

  .flame {
    transform-origin: 0 0;
    animation: flicker 1.6s ease-in-out infinite alternate;
  }

  .gold {
    animation-duration: 1.07s;
    animation-direction: alternate-reverse;
  }

  .inner {
    animation-duration: 0.83s;
  }

  .core {
    animation-duration: 0.69s;
    animation-direction: alternate-reverse;
  }

  @keyframes flicker {
    0% {
      transform: skewX(-8deg) scale(0.93, 1.04);
    }

    17% {
      transform: skewX(2deg) scale(1.01, 0.82);
    }

    29% {
      transform: skewX(-4deg) scale(0.88, 1.12);
    }

    54% {
      transform: skewX(-10deg) scale(1, 0.91);
    }

    69% {
      transform: skewX(-3deg) scale(1.05, 0.99);
    }

    82% {
      transform: skewX(1deg) scale(0.97, 0.79);
    }

    100% {
      transform: skewX(-6deg) scale(0.88, 1.06);
    }
  }

  .firelight {
    opacity: 0.6;
    animation: warmth 1.6s ease-in-out infinite alternate;
  }

  @keyframes warmth {
    0%,
    29%,
    69%,
    100% {
      opacity: 0.76;
    }

    17%,
    54%,
    82% {
      opacity: 0.4;
    }
  }

  .flecks {
    animation: float-up 1.4s ease-out infinite;
  }

  @keyframes float-up {
    0% {
      opacity: 0;
      transform: translate(-3px, 25px);
    }

    32% {
      opacity: 1;
    }

    100% {
      opacity: 0;
      transform: translate(8px, -19px);
    }
  }

  .ember {
    opacity: 0;
    animation: rise 4s ease-out infinite;
  }

  @keyframes rise {
    0% {
      opacity: 0;
      transform: translate(0, 0);
    }

    18% {
      opacity: 1;
    }

    44% {
      transform: translate(calc(var(--drift) * 0.3), calc(var(--lift) * 0.55)) rotate(7deg);
    }

    67% {
      opacity: 0.72;
    }

    100% {
      opacity: 0;
      transform: translate(var(--drift), var(--lift)) rotate(-9deg);
    }
  }
</style>
