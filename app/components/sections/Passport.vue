<script setup lang="ts">
  import { trips } from "~/data/trips";

  const { progress, stamp } = useExpedition();
  const { index: page, current: entry, select, hasNavigated } = useSectionLink("passport", trips);
  const stamped = computed(() => progress.value.stamps.includes(entry.value.id));

  function choose(id: string) {
    const next = trips.findIndex((p) => p.id === id);
    select(next);
  }

  function go(direction: number) {
    select((page.value + direction + trips.length) % trips.length);
  }
</script>

<template>
  <section
    id="passport"
    class="passport block"
    aria-labelledby="travel-title"
    tabindex="-1"
  >
    <div class="wrap">
      <div class="title">
        <div>
          <p class="eyebrow">Around the world</p>
          <h2 id="travel-title">Adventure passport<span>.</span></h2>
        </div>
        <span
          class="count"
          aria-live="polite"
          >{{ progress.stamps.length }} / {{ trips.length }} stamps</span
        >
      </div>

      <div class="atlas">
        <div class="globe">
          <GeoGlobe
            :places="trips"
            :lon="entry.lon"
            :lat="entry.lat"
            :selected="entry.id"
            :visited="progress.stamps"
            label="Adventure passport"
            @choose="choose"
          />
        </div>

        <article class="postcard">
          <div class="photo">
            <img
              :key="entry.id"
              :class="{ flip: hasNavigated }"
              :src="'/photos/' + entry.id + '.webp'"
              :alt="entry.alt"
              :style="{ objectPosition: entry.photoPosition ?? 'center 44%' }"
              loading="lazy"
            />
            <span
              v-if="stamped"
              class="seal"
              :class="{ left: entry.sealSide === 'left' }"
              aria-hidden="true"
              ><small>Admitted</small>{{ entry.code }}<small>★ {{ entry.date.slice(-4) }} ★</small></span
            >
          </div>

          <div class="paper">
            <div
              aria-live="polite"
              aria-atomic="true"
            >
              <p class="meta">{{ entry.country }} · {{ entry.date }}</p>
              <h3>{{ entry.label }}</h3>
              <p class="note">{{ entry.note }}</p>
            </div>

            <div class="actions">
              <button
                class="stamp pill"
                :aria-disabled="stamped"
                @click="stamp(entry.id)"
              >
                {{ stamped ? "Stamped ✓" : "Stamp passport" }}
              </button>

              <div>
                <button
                  aria-label="Previous destination"
                  @click="go(-1)"
                >
                  ←
                </button>

                <button
                  aria-label="Next destination"
                  @click="go(1)"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>

      <div
        class="stamps"
        role="group"
        aria-label="Choose a destination"
      >
        <button
          v-for="(p, i) in trips"
          :key="p.id"
          :class="{ ink: progress.stamps.includes(p.id) }"
          :aria-pressed="page === i"
          @click="select(i)"
        >
          <b :style="{ rotate: ((i * 11) % 18) - 9 + 'deg' }">{{ p.code }}</b>
          <span>{{ p.country }}</span><span
            v-if="progress.stamps.includes(p.id)"
            class="sr"
          >
            stamped</span
          >
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
  html[data-restoring="bookmark"] .atlas,
  html[data-restoring="bookmark"] .stamps {
    visibility: hidden;
  }

  .passport {
    position: relative;
    background: linear-gradient(125deg, #d4e7d9ed, #eff2dbed), url("/art/grain.png"), #e9efdc;
    color: #123f46;
  }

  .title,
  .actions,
  .actions div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
  }

  .title {
    align-items: baseline;
    gap: 20px;
  }

  .title h2 {
    font-size: clamp(46px, 6vw, 102px);
  }

  .count,
  .meta {
    font: 600 clamp(12px, 1.02vw, 16px) var(--mono);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .count {
    border: 1px solid #1c555780;
    border-radius: 40px;
    padding: 12px 18px;
  }

  .atlas {
    display: grid;
    grid-template-columns: 48% 45%;
    justify-content: space-between;
    align-items: center;
    margin: clamp(28px, 4vw, 70px) 0;
  }

  .globe {
    position: relative;
    isolation: isolate;
  }

  .globe:before,
  .globe:after {
    content: "";
    position: absolute;
    z-index: -1;
    border-radius: 50%;
    width: 100%;
    height: 45%;
    top: 24%;
    left: 0;
    border: 1px dashed #15585065;
    transform: rotate(-30deg);
  }

  .globe:after {
    transform: rotate(20deg);
  }

  .postcard {
    position: relative;
    isolation: isolate;
    width: min(100%, 565px);
    background: #fffcf2;
    justify-self: center;
    padding: clamp(10px, 1.3vw, 22px);
    box-shadow:
      0 4px 6px #2132281a,
      0 20px 42px #33352920;
  }

  .photo {
    position: relative;
  }

  .photo img {
    width: 100%;
    height: clamp(230px, 22vw, 345px);
    object-fit: cover;
    object-position: center 44%;
  }

  .photo img.flip {
    animation: flip 0.4s ease-out;
  }

  @keyframes flip {
    from {
      opacity: 0.6;
      transform: translateX(5px);
    }
  }

  .seal {
    position: absolute;
    right: 4%;
    bottom: -15px;
    background: #fff6dc;
    color: #b93d1c;
    display: grid;
    place-items: center;
    align-content: center;
    line-height: 1.1;
    border: 4px double;
    border-radius: 50%;
    box-shadow: 0 0 0 3px #fff6dc;
    transform: rotate(-16deg);
    width: clamp(65px, 6vw, 100px);
    aspect-ratio: 1;
    font-weight: 800;
    font-size: clamp(17px, 1.7vw, 27px);
    animation: print 0.32s both;
    text-transform: uppercase;
  }

  .seal.left {
    left: 4%;
    right: auto;
  }

  .seal small {
    font: 600 0.5em var(--mono);
  }

  @keyframes print {
    from {
      opacity: 0;
      scale: 1.6;
    }

    70% {
      scale: 0.91;
    }
  }

  .paper {
    padding: 26px 3% 2%;
  }

  .meta {
    color: #a1411d;
  }

  h3 {
    font-size: clamp(25px, 2.35vw, 41px);
    margin: 0.25em 0;
  }

  .note {
    font-size: clamp(15px, 1.22vw, 19px);
    min-height: 4.5em;
  }

  .actions {
    margin-top: 12px;
  }

  .actions div button {
    height: 44px;
    width: 44px;
    border-radius: 50%;
    border: 1px solid;
    font-size: 20px;
  }

  .actions div button:hover {
    color: var(--cream);
    background: var(--ink);
  }

  .stamp[aria-disabled="true"] {
    background: #e0ebde;
    color: var(--ink);
    cursor: default;
  }

  .stamps {
    display: grid;
    grid-template-columns: repeat(10, 1fr);
    border-top: 1px solid #13363447;
    padding-top: clamp(24px, 3vw, 45px);
    row-gap: 18px;
  }

  .stamps button {
    display: grid;
    justify-items: center;
    align-content: start;
    gap: 12px;
    padding: 6px 0;
    font-size: clamp(12px, 1.05vw, 17px);
  }

  .stamps b {
    display: grid;
    place-items: center;
    aspect-ratio: 1.4;
    width: 72%;
    max-width: 88px;
    border: 1.5px dashed #0c454877;
    border-radius: 45%;
    font: 600 clamp(13px, 1.2vw, 22px) var(--mono);
    letter-spacing: 0.06em;
  }

  .stamps .ink b {
    background: #f9edd7;
    color: #b13310;
    border: 4px double;
    animation: print 0.32s both;
  }

  .stamps .ink:nth-child(even) b {
    color: #114d78;
  }

  .stamps button[aria-pressed="true"] span,
  .stamps button:hover span {
    font-weight: 700;
    text-decoration: underline;
    text-decoration-color: #de5724;
    text-underline-offset: 4px;
    text-decoration-thickness: 2px;
  }

  .sr {
    position: absolute;
    clip-path: inset(50%);
    height: 1px;
    width: 1px;
    overflow: hidden;
  }

  @media (max-width: 980px) {
    .stamps {
      grid-template-columns: repeat(5, 1fr);
    }
  }

  @media (max-width: 800px) {
    .atlas {
      grid-template-columns: 100%;
      gap: 20px;
    }

    .globe {
      width: min(92%, 380px);
      margin: auto;
    }

    .photo img {
      height: clamp(210px, 58vw, 330px);
    }

    .note {
      min-height: 3em;
    }

    .stamps button {
      font-size: 12px;
      line-height: 1.3;
    }

    .stamps b {
      width: 82%;
    }
  }

  @media (max-width: 430px) {
    .stamp {
      padding: 0 1em;
      font-size: 13px;
    }

    .actions,
    .actions div {
      gap: 5px;
    }

    .stamps {
      column-gap: 3px;
    }

    .stamps button {
      font-size: 11px;
    }

    .stamps b {
      font-size: 12px;
    }
  }
</style>
