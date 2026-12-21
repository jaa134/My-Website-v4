<script setup lang="ts">
  import { address, links } from "~/data/profile";

  defineProps<{ motion: boolean }>();
  const emit = defineEmits<{ toggleMotion: [] }>();

  const { copy, status: copyStatus } = useClipboard();
  const copyLabels = { idle: "Copy email", copied: "Copied ✓", failed: "Select the address to copy" };
</script>

<template>
  <footer
    id="contact"
    class="contact"
    tabindex="-1"
  >
    <div class="contact-main">
      <div class="wrap">
        <p class="eyebrow">Contact</p>
        <h2>Get in touch<span>.</span></h2>
        <p class="invite">Tell me about your next project, or a climb I should try.</p>

        <div class="email-line">
          <a :href="'mailto:' + address">{{ address }}</a>

          <button
            type="button"
            aria-live="polite"
            @click="copy(address)"
          >
            {{ copyLabels[copyStatus] }}
          </button>
        </div>

        <div class="socials">
          <a
            v-for="(url, name) in links.social"
            :key="name"
            :href="url"
            target="_blank"
            rel="noopener"
            >{{ name }} ↗</a
          >
        </div>
      </div>

      <Campfire />
    </div>

    <div class="wrap base">
      <span>© Jacob Alspaw</span>

      <button
        :aria-pressed="motion"
        @click="emit('toggleMotion')"
      >
        Motion {{ motion ? "on" : "off" }}
      </button>

      <a href="#top">Back to top ↑</a>
    </div>
  </footer>
</template>
