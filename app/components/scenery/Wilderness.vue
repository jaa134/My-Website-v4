<script setup lang="ts">
  const snowy = ref(false);

  onMounted(() => {
    snowy.value = Math.random() < 0.24;
  });
</script>

<template>
  <div
    class="landscape"
    aria-hidden="true"
  >
    <FirstLight />

    <div class="daylight">
      <svg
        class="cloud far"
        viewBox="0 0 420 36"
      >
        <path
          fill="#fff7db"
          d="M0 28 99 26 118 19 158 18 180 12 199 14 224 6 262 4 297 16 334 17 352 23 420 27 271 26 243 31 87 29Z"
        />
        <path
          fill="#fbd99f"
          d="M204 33 258 31 324 33 268 35Z"
        />
      </svg>

      <svg
        class="cloud near"
        viewBox="0 0 380 35"
      >
        <path
          fill="#fffae0"
          d="M0 22 135 15 164 7 176 8 185 4 226 13 255 12 268 16 380 18 231 20 182 22 158 18Z"
        />
        <path
          fill="#fff7dc"
          d="M123 30 196 24 210 26 238 27 189 30Z"
        />
      </svg>

      <div class="flock">
        <svg
          viewBox="0 0 136 62"
          fill="#254748"
        >
          <g
            v-for="(bird, i) in ['translate(55 42)', 'translate(101 19) scale(.85)', 'translate(20 25) scale(.68)']"
            :key="i"
            :transform="bird"
          >
            <g
              class="wings"
              :style="{ animationDelay: -i * 0.29 + 's' }"
            >
              <path d="M-23-6Q-9-9 0-2Q8-12 24-10Q11-9 0 5Q-10-6-23-6Z" />
            </g>
          </g>
        </svg>
      </div>
    </div>

    <div class="plume">
      <i
        v-for="n in 5"
        :key="n"
        :style="{ animationDelay: -n * 1.4 + 's' }"
      ></i>
    </div>

    <div class="forest"><div class="branches"></div></div>

    <div class="nightlife">
      <i class="meteor"></i><i class="meteor second"></i>
      <i
        v-for="n in 18"
        :key="n"
        class="firefly"
        :style="{
          left: ((n * 43) % 97) + '%',
          top: 68 + ((n * 31) % 27) + '%',
          animationDelay: -(n % 9) * 0.65 + 's',
          animationDuration: 4 + (n % 5) + 's',
        }"
      ></i>
    </div>

    <div
      v-if="snowy"
      class="flurries"
    >
      <i
        v-for="n in 32"
        :key="n"
        :style="{
          left: ((n * 43) % 103) + '%',
          animationDelay: -n * 0.91 + 's',
          animationDuration: 7 + (n % 8) + 's',
          width: 2 + (n % 3) + 'px',
        }"
      ></i>
    </div>
  </div>
</template>

<style scoped>
  .landscape {
    pointer-events: none;
  }

  .daylight {
    opacity: calc(1 - var(--dusk, 0));
    position: absolute;
    inset: 0;
  }

  .cloud,
  .flock,
  .plume,
  .meteor,
  .firefly,
  .flurries i {
    position: absolute;
  }

  .cloud,
  .flock,
  .forest {
    transition: translate 1.3s ease-out;
  }

  .cloud {
    opacity: 0.79;
    animation: drift 38s ease-in-out infinite alternate;
    translate: var(--px, 0px) var(--py, 0px);
  }

  .far {
    width: 28%;
    left: 47%;
    top: 15%;
    animation-delay: -12s;
  }

  .near {
    width: 21%;
    left: 73%;
    top: 20%;
    animation-direction: alternate-reverse;
    animation-duration: 19s;
    translate: calc(var(--px, 0px) * 2) var(--py, 0px);
  }

  @keyframes drift {
    from {
      transform: translateX(-34%);
    }

    to {
      transform: translateX(29%);
    }
  }

  .flock {
    width: 13%;
    top: 29%;
    left: 46%;
    translate: calc(var(--px, 0px) * 1.4) var(--py, 0px);
    animation: soar 18s ease-in-out infinite alternate;
  }

  @keyframes soar {
    0% {
      transform: translate(-5%, 2%);
    }

    50% {
      transform: translate(33%, -27%) scale(0.85);
    }

    100% {
      transform: translate(76%, -64%) scale(0.77);
    }
  }

  .wings {
    animation: flap 2.8s ease-in-out infinite;
  }

  @keyframes flap {
    0%,
    30%,
    60%,
    100% {
      transform: scaleY(1);
    }

    15%,
    45% {
      transform: scaleY(-0.69);
    }
  }

  .plume {
    left: 77.3%;
    top: 43.7%;
    width: 1%;
    aspect-ratio: 1;
  }

  .plume i {
    position: absolute;
    inset: 0;
    border-radius: 44% 55% 58% 42%;
    background: #fff8e7;
    opacity: 0;
    animation: smoke 7s ease-out infinite;
  }

  @keyframes smoke {
    0% {
      transform: translate(-50%, -60%) scale(0.5);
      opacity: 0.12;
    }

    15% {
      opacity: 0.52;
    }

    45% {
      transform: translate(-140%, -305%) scale(1.7);
      opacity: 0.27;
    }

    100% {
      transform: translate(-580%, -610%) scale(3.5);
      opacity: 0;
    }
  }

  .forest,
  .branches {
    position: absolute;
    inset: 0;
  }

  .forest {
    translate: calc(var(--px, 0px) * -1.8) 0;
  }

  .branches {
    background: url("/art/pines.svg") center/100% 100% no-repeat;
    transform-origin: bottom;
    filter: brightness(calc(1 - var(--dusk, 0) * 0.49));
    animation: wind 6s ease-in-out infinite alternate;
  }

  @media (aspect-ratio > 16/9) {
    /* Keep the two halves of the foreground at the edges as the valley opens up. */
    .forest {
      left: 71%;
      width: 100cqw;
      transform: translateX(-71%);
    }

    .branches {
      background: none;
    }

    .branches::before,
    .branches::after {
      content: "";
      position: absolute;
      height: 100%;
      aspect-ratio: 5 / 6;
      background: url("/art/pines.svg") left bottom / 200% 100% no-repeat;
    }

    .branches::before {
      left: 0;
    }

    .branches::after {
      right: 0;
      background-position: right bottom;
    }
  }

  @keyframes wind {
    0% {
      transform: skewX(-0.52deg);
    }

    38% {
      transform: skewX(0.46deg);
    }

    70% {
      transform: skewX(0.18deg);
    }

    100% {
      transform: skewX(0.74deg);
    }
  }

  .nightlife {
    opacity: var(--dusk, 0);
  }

  .meteor {
    top: 3%;
    left: 72%;
    width: 13%;
    height: 2px;
    opacity: 0;
    background: linear-gradient(90deg, #fffed2, transparent);
    rotate: -25deg;
    animation: shoot 6.5s infinite ease-in;
  }

  .second {
    left: 49%;
    top: 15%;
    animation-delay: -3s;
    width: 9%;
  }

  @keyframes shoot {
    0% {
      transform: translateX(30%);
      opacity: 0;
    }

    3% {
      opacity: 1;
    }

    12%,
    100% {
      transform: translateX(-175%);
      opacity: 0;
    }
  }

  .firefly {
    width: 3px;
    aspect-ratio: 1;
    border-radius: 100%;
    background: #ffff9a;
    box-shadow: 0 0 8px 3px #ffdb6c99;
    animation: glow 6s infinite;
  }

  @keyframes glow {
    0%,
    100% {
      opacity: 0;
    }

    30% {
      opacity: 0.9;
      transform: translate(11px, -12px);
    }

    70% {
      opacity: 0.26;
      transform: translate(-7px, -24px);
    }
  }

  .flurries i {
    aspect-ratio: 1;
    border-radius: 50%;
    background: #fff;
    opacity: 0;
    animation: snow 12s infinite linear;
  }

  @keyframes snow {
    0% {
      transform: translate(0, 0);
      opacity: 0;
    }

    20%,
    82% {
      opacity: 0.82;
    }

    100% {
      transform: translate(-8vw, 100svh);
      opacity: 0;
    }
  }

  :global(.away .landscape *) {
    animation-play-state: paused !important;
  }
</style>
