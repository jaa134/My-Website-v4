<script setup lang="ts">
  import { lookoutImages } from "~/data/lookout";

  // The background and the preload share this request. Never hold up navigation or the rest of the page.
  const visible = ref(false);
  let delay: ReturnType<typeof setTimeout>;
  let limit: ReturnType<typeof setTimeout>;

  function finish() {
    clearTimeout(delay);
    clearTimeout(limit);
    visible.value = false;
  }

  onMounted(() => {
    if ((location.hash && location.hash !== "#top") || window.scrollY > 0) return;

    const image = lookoutImages.find(({ media }) => matchMedia(media).matches);
    if (!image) return;

    const artwork = new Image();
    artwork.src = image.href;
    if (artwork.complete) return;

    delay = setTimeout(() => {
      visible.value = true;
    }, 350);
    limit = setTimeout(finish, 8000);
    artwork.decode().then(finish, finish);
  });

  onBeforeUnmount(finish);
</script>

<template>
  <Transition name="dawn">
    <div
      v-if="visible"
      class="dawn"
    >
      <svg
        class="landscape foothills"
        viewBox="0 0 1000 600"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          fill="#ebb074"
          d="M0 396 78 419 158 414 267 447 352 419 416 405 453 383 500 412 544 405 635 433 677 416 753 426 823 386 850 391 925 342 1000 377V600H0Z"
        />
        <path
          fill="#cf8761"
          d="m0 412 86 24 73-10 86 39 79-21 36 8 101-46 32 13 55 4 77 30 43-22 88 13 105-39 61-40-34 56 112-23v212H0Z"
        />
        <path
          fill="#73948a"
          d="m0 400 39 11 92 43 63 6 76 21 104-29 38-23 32 4 61 16 57-4 55 14 54-3 98-13 89-37 55-14 87-29v237H0Z"
        />

        <path
          fill="#326768"
          d="m0 420 105 25 61 34 64-2 66 19 78-31 45 6 67 30 35 12 102-21 76-30 55-5 115-46 45 9 86-20v200H0Z"
        />
        <path
          fill="#15494b"
          d="M0 432 111 469 219 512 335 519 455 550 556 541 661 489 744 479 857 456 1000 401V600H0Z"
        />
        <path
          fill="#082f35"
          d="M0 473 156 531 340 554 408 570 504 541 552 535 604 511 646 493 714 482 805 452 889 442 1000 396V600H0Z"
        />

        <path
          fill="#ed9958"
          d="m363 600 129-41 53-9-30-6 45-16 43-16 53-18 65-11-66 17-44 19-57 21 21 7-48 18Z"
        />
        <path
          fill="#ffcb85"
          d="m415 600 95-39 44-10-25-9 35-14 52-18 41-12-52 20-53 22 26 7-68 25-23 15Z"
        />
      </svg>

      <div class="loading-mark">
        <svg
          viewBox="0 0 164 84"
          aria-hidden="true"
        >
          <g class="sun">
            <circle
              cx="99"
              cy="32"
              r="24"
              fill="#ffb75d"
              opacity=".34"
            />
            <circle
              cx="99"
              cy="32"
              r="17"
              fill="#f46a31"
            />
          </g>

          <path
            class="cloud"
            fill="#fff8de"
            d="M0 38h24l6-3 9-1 9-6 8 3 4 4 21 3H0Zm97-21 27-3 7-6 6 2 5 4 22 3Z"
          />

          <path
            fill="currentColor"
            fill-rule="evenodd"
            d="M4 43 27 9l8 11L46 4l32 39H44L27 20l-8 13h9l7 10H4zm37-17 6 8h12L46 17z"
            transform="translate(36 14) scale(1.12)"
          />
          <path
            d="M8 62h148M50 67h53m8 0h14M71 72h21"
            stroke="currentColor"
            opacity=".55"
            stroke-linecap="round"
            stroke-width="1.3"
          />
        </svg>
        Loading the lookout…
      </div>
    </div>
  </Transition>
</template>

<style scoped>
  .dawn {
    position: absolute;
    inset: 0;
    background: linear-gradient(#f9e4b3 20%, #ffefc5 53%, #ffcb89 78%, #ba775a);
    pointer-events: none;
    color: var(--pine);
  }

  .loading-mark {
    position: absolute;
    top: 45%;
    left: 72%;
    translate: -50% -50%;
    width: clamp(180px, 21vw, 304px);
    text-align: center;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    font: 600 clamp(10px, 0.8vw, 13px) var(--mono);
  }

  .foothills {
    max-width: none;
  }

  .loading-mark svg {
    width: 100%;
    max-height: 26svh;
    margin: 0 auto 0.6rem;
  }

  .sun {
    animation: rise 2.6s cubic-bezier(0.2, 0.7, 0.3, 1) both;
  }

  .cloud {
    animation: drift 4s ease-in-out alternate infinite;
  }

  .dawn-enter-active,
  .dawn-leave-active {
    transition: opacity 0.25s ease;
  }

  .dawn-enter-from,
  .dawn-leave-to {
    opacity: 0;
  }

  @keyframes rise {
    from {
      transform: translate(-7px, 14px);
      opacity: 0;
    }

    to {
      transform: translate(0, -4px);
      opacity: 1;
    }
  }

  @keyframes drift {
    from {
      transform: translateX(-6px);
    }

    to {
      transform: translateX(6px);
    }
  }

  @container flight (max-aspect-ratio: 105/100) {
    .loading-mark {
      top: calc(100% - var(--landscape-height) * 0.6);
      left: 50%;
    }
  }
</style>
