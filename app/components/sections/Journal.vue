<script setup lang="ts">
  import { milestones, notes, type PhotoId } from "~/data/journal";
  import { profile } from "~/data/profile";

  const { earn, viewPhotos } = useExpedition();
  const dancing = ref(false);

  function rodeo() {
    dancing.value = !dancing.value;
    earn("rodeo");
  }

  const photo = ref<PhotoId>(notes[0].img);
  const current = computed(() => notes.findIndex((note) => note.img === photo.value));
  const entry = computed(() => notes[current.value] ?? notes[0]);
  const hasBrowsed = ref(false);

  // Count the opening photo when the visitor begins browsing the album.
  watch(photo, (next, previous) => {
    hasBrowsed.value = true;
    viewPhotos(previous, next);
  });

  let startX = 0,
    startY = 0;

  function move(n: number) {
    photo.value = notes[(current.value + n + notes.length) % notes.length]?.img ?? notes[0].img;
  }

  function touch(e: TouchEvent) {
    startX = e.touches[0]?.clientX ?? 0;
    startY = e.touches[0]?.clientY ?? 0;
  }

  function swipe(e: TouchEvent) {
    const end = e.changedTouches[0];
    if (!end) return;

    const dx = end.clientX - startX;
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(end.clientY - startY) * 1.5) move(dx > 0 ? -1 : 1);
  }
</script>

<template>
  <section
    id="about"
    class="journal block"
    aria-labelledby="about-title"
    tabindex="-1"
  >
    <div class="wrap diary">
      <div class="bio">
        <p class="eyebrow">About me</p>
        <h2 id="about-title">Field notes<span>.</span></h2>

        <div class="portrait">
          <img
            src="/photos/jacob.webp"
            alt="Jacob Alspaw smiling in the mountains"
            loading="lazy"
          />
          <h3>Hey, I’m Jacob.</h3>
        </div>

        <p>
          {{ profile.bio }} When I close the laptop, you’ll usually find me on a wall, in a pool, or somewhere with a
          long way back down.
        </p>

        <p>
          I’ve also won a nationally televised
          <button
            class="rodeo"
            :aria-expanded="dancing"
            @click="rodeo"
          >
            dance-off at a rodeo</button
          >. That one didn’t make the résumé.
        </p>

        <div
          v-if="dancing"
          class="dance"
          role="status"
        >
          <svg
            viewBox="0 0 125 76"
            aria-hidden="true"
            fill="#c84d21"
            stroke="#1d4064"
            stroke-width="2.4"
            stroke-linejoin="round"
          >
            <g class="hat">
              <path d="M35 29Q39 4 51 9Q60 14 70 9Q82 4 87 29Z" />
              <path
                fill="#ffb24d"
                d="M17 22Q56 37 105 21Q99 42 61 38Q27 40 17 22Z"
              />
            </g>

            <path
              class="boot"
              d="M38 42h20l-2 13 3 13H49v-3l-6 3H24q-2-6 7-7l10-5Z"
            />
            <path
              class="boot right"
              d="M85 42H65l2 13-3 13h10v-3l6 3h19q2-6-7-7l-10-5Z"
            />
            <path
              stroke="#ce5627"
              fill="none"
              d="M6 37h11m-5-6v12m93 7h13m-7-6v12M91 8h9m-5-5v10"
            />
          </svg>
          <strong>Still got it.</strong>
        </div>
      </div>

      <div
        class="album"
        role="region"
        aria-label="Adventure photos"
        @keydown.left.prevent="move(-1)"
        @keydown.right.prevent="move(1)"
      >
        <figure
          @touchstart.passive="touch"
          @touchend.passive="swipe"
        >
          <img
            :key="entry.img"
            :class="{ develop: hasBrowsed }"
            :src="'/photos/' + entry.img + '.webp'"
            :alt="entry.alt"
            loading="lazy"
          />
          <figcaption>
            <span>{{ entry.loc }}</span><span>0{{ current + 1 }} / 0{{ notes.length }}</span>
          </figcaption>
        </figure>

        <div class="leaf">
          <p
            aria-live="polite"
            aria-atomic="true"
          >
            <span class="sr">{{ entry.loc }}. </span>{{ entry.text }}
          </p>

          <div class="arrows">
            <button
              aria-label="Previous photo"
              @click="move(-1)"
            >
              ←</button
            ><button
              aria-label="Next photo"
              @click="move(1)"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </div>

    <div
      class="wrap feats"
      role="group"
      aria-label="My milestones. Select a patch to see the photo."
    >
      <button
        v-for="milestone in milestones"
        :key="milestone.icon"
        :aria-pressed="photo === milestone.photo"
        @click="photo = milestone.photo"
      >
        <PatchIcon :icon="milestone.icon" />
        <span
          ><b>{{ milestone.name }}</b
          >{{ milestone.detail }}</span
        >
      </button>
    </div>
  </section>
</template>

<style scoped>
  .rodeo {
    text-decoration: underline dotted #c14f24;
    text-underline-offset: 0.18em;
  }

  .rodeo:hover,
  .rodeo[aria-expanded="true"] {
    color: #a93e19;
  }

  .dance {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-top: 15px;
    font-size: 19px;
  }

  .dance svg {
    width: 125px;
    overflow: visible;
  }

  .boot,
  .hat {
    transform-box: fill-box;
    transform-origin: center;
    animation: two-step 0.76s ease-in-out infinite;
  }

  .hat {
    animation: tilt 0.76s alternate infinite;
  }

  .right {
    animation-delay: -0.38s;
  }

  @keyframes two-step {
    0%,
    51%,
    100% {
      transform: translateY(0);
    }

    26% {
      transform: translateY(-9px) rotate(14deg);
    }
  }

  @keyframes tilt {
    from {
      transform: translate(-4px, -4px) rotate(-7deg);
    }

    to {
      transform: translate(5px, 0) rotate(7deg);
    }
  }

  .feats {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-top: clamp(40px, 4vw, 76px);
    border-top: 1px solid #0a395942;
    padding-top: clamp(28px, 3vw, 55px);
  }

  .feats button {
    display: flex;
    text-align: left;
    align-items: center;
    gap: clamp(10px, 1.3vw, 23px);
    font-size: clamp(13px, 1.02vw, 18px);
    line-height: 1.36;
  }

  .feats svg {
    width: clamp(51px, 5vw, 84px);
    flex-shrink: 0;
    rotate: -8deg;
    transition: rotate 0.25s;
    border-radius: 50%;
  }

  .feats b {
    display: block;
    letter-spacing: -0.03em;
    font-size: clamp(18px, 1.6vw, 27px);
  }

  .feats button:nth-child(2n) svg {
    rotate: 7deg;
  }

  .feats button:hover svg,
  .feats button[aria-pressed="true"] svg {
    rotate: 0deg;
    color: #fff3d8;
    background: #b64822;
  }

  @media (max-width: 950px) {
    .feats {
      grid-template-columns: 1fr 1fr;
      gap: 26px 14px;
    }
  }

  @media (max-width: 490px) {
    .feats button {
      flex-direction: column;
      text-align: center;
    }

    .feats b {
      font-size: 17px;
    }
  }

  .journal {
    position: relative;
    isolation: isolate;
    background: #f7efdb;
    color: #143f68;
  }

  .journal:before {
    content: "";
    position: absolute;
    inset: 0;
    background: url("/art/grain.png");
    mix-blend-mode: multiply;
    opacity: 0.075;
    z-index: -1;
  }

  .diary {
    display: grid;
    grid-template-columns: 40% 45%;
    justify-content: space-between;
    align-items: center;
  }

  .bio h2 {
    font:
      italic 500 clamp(56px, 7.8vw, 138px)/0.9 Georgia,
      serif;
    text-transform: none;
    letter-spacing: -0.08em;
    position: relative;
    white-space: nowrap;
    margin-left: -0.05em;
  }

  .bio h2:after {
    content: "";
    position: absolute;
    width: 63%;
    left: 5%;
    height: 0.085em;
    bottom: -0.16em;
    border-top: 0.034em solid #fa6331;
    transform: rotate(-3deg);
    border-radius: 65%;
  }

  .portrait {
    display: flex;
    align-items: center;
    gap: 1.25em;
    margin: clamp(40px, 5vw, 70px) 0 1.25em;
  }

  .portrait img {
    width: clamp(65px, 6vw, 108px);
    aspect-ratio: 1;
    object-fit: cover;
    object-position: 64% 45%;
    border-radius: 50%;
  }

  .bio > p:not(.eyebrow) {
    font-size: clamp(17px, 1.55vw, 26px);
    letter-spacing: -0.02em;
    line-height: 1.5;
  }

  .bio > p + p {
    margin-top: 1em;
  }

  figure {
    position: relative;
    isolation: isolate;
    background: #fffdf6;
    padding: 2.4% 2.4% 0;
    box-shadow:
      0 2px 4px #15224726,
      0 11px 32px #3d2c1c30;
    transform: rotate(3.5deg);
    touch-action: pan-y;
  }

  figure:before {
    content: "";
    position: absolute;
    top: -4.2%;
    left: 28%;
    width: 43%;
    height: 10%;
    transform: rotate(-9deg);
    opacity: 0.77;
    background: repeating-linear-gradient(87deg, #e5c89788 0px, #e5c89788 2px, #f1dfb84f 3px), #e8d8af;
    z-index: 1;
  }

  figure img {
    width: 100%;
    aspect-ratio: 1.4;
    object-fit: cover;
  }

  figure img.develop {
    animation: develop 0.38s ease-out;
  }

  @keyframes develop {
    from {
      opacity: 0.6;
      filter: sepia(0.6);
    }
  }

  figcaption {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    padding: 4% 2%;
    font: 600 clamp(11px, 1vw, 16px) var(--mono);
  }

  .leaf {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1.35em;
    margin-top: 9%;
    font-size: clamp(15px, 1.23vw, 20px);
    min-height: 8em;
  }

  .arrows {
    display: flex;
    gap: 0.45em;
  }

  .arrows button {
    min-height: 46px;
    width: 46px;
    border-radius: 50%;
    border: 1px solid;
    font-size: 21px;
  }

  .arrows button:hover {
    background: #143f68;
    color: white;
  }

  .sr {
    position: absolute;
    clip-path: inset(50%);
    width: 1px;
    height: 1px;
    overflow: hidden;
  }

  @media (max-width: 880px) {
    .diary {
      grid-template-columns: 100%;
      gap: 4em;
    }

    .album {
      width: 95%;
      max-width: 540px;
      margin: auto;
    }

    .leaf {
      min-height: auto;
    }

    .bio h2 {
      font-size: clamp(52px, 13vw, 105px);
    }
  }

  @media (max-width: 540px) {
    .leaf {
      flex-direction: column-reverse;
      gap: 1em;
    }

    .arrows {
      align-self: flex-end;
    }

    .leaf p {
      min-height: 7.5em;
    }
  }
</style>
