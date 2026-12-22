<script setup lang="ts">
  import { websites } from "~/data/websites";

  // Browsers without auto-sizing use the same column breakpoints as the gallery.
  const sizes = "auto, (min-width: 760px) min(42vw, 730px), (min-width: 560px) and (max-height: 520px) 42vw, 88vw";
</script>

<template>
  <section
    id="websites"
    class="websites block"
    aria-labelledby="websites-title"
    tabindex="-1"
  >
    <div class="wrap">
      <div class="heading">
        <p class="eyebrow">Out in the wild</p>
        <h2 id="websites-title">Websites<span>.</span></h2>
      </div>

      <div class="gallery">
        <WebsitePreview
          v-for="site in websites"
          :key="site.slug"
          :site="site"
          :sizes="sizes"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
  .websites {
    padding-block: clamp(52px, 8svh, 110px);
    background: linear-gradient(155deg, #d6eae1f3, #f7f3dcf3), url("/art/grain.png"), #e5eddf;
  }

  .heading {
    display: grid;
    grid-template-columns: max-content 1fr;
    column-gap: min(4vw, 70px);
    margin-bottom: clamp(28px, 3.2vw, 56px);
  }

  .heading::after {
    content: "";
    grid-column: 2;
    grid-row: 1 / 3;
    background: url("/art/paper-plane.svg") right center / auto min(100%, 18vw) no-repeat;
    mask-image: linear-gradient(to right, transparent, black 12%);
  }

  .gallery {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: clamp(40px, 4.5vw, 76px) min(3.5vw, 60px);
  }

  @media (min-width: 760px), (min-width: 560px) and (max-height: 520px) {
    .gallery {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-height: 520px) {
    .websites {
      padding-block: 6svh;
    }

    .heading {
      margin-bottom: 5svh;
    }

    .eyebrow {
      display: none;
    }

    h2 {
      font-size: clamp(40px, 12svh, 56px);
    }
  }

  @media (max-width: 360px) {
    h2 {
      font-size: 15vw;
    }
  }
</style>
