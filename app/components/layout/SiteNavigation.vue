<script setup lang="ts">
  const menu = defineModel<boolean>("open", { required: true });
  const toggle = ref<HTMLButtonElement>();

  const nav = [
    ["Experience", "experience"],
    ["Websites", "websites"],
    ["Projects", "projects"],
    ["About", "about"],
    ["Passport", "passport"],
    ["Contact", "contact"],
  ] as const;

  function closeMenu(e: KeyboardEvent) {
    if (e.key === "Escape" && menu.value) {
      menu.value = false;
      toggle.value?.focus();
    }
  }

  onMounted(() => window.addEventListener("keydown", closeMenu));
  onBeforeUnmount(() => window.removeEventListener("keydown", closeMenu));
</script>

<template>
  <button
    ref="toggle"
    class="menu-button"
    aria-controls="site-links"
    :aria-expanded="menu"
    :aria-label="menu ? 'Close menu' : 'Open menu'"
    @click="menu = !menu"
  >
    <span>{{ menu ? "Close" : "Menu" }}</span>
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.25"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <path :d="menu ? 'M5 5l14 14M19 5 5 19' : 'M3 6h18M3 12h18M3 18h18'" />
    </svg>
  </button>

  <nav
    id="site-links"
    aria-label="Primary"
  >
    <a
      v-for="[name, id] in nav"
      :key="id"
      :href="'#' + id"
      @click="menu = false"
      >{{ name }}</a
    >
  </nav>
</template>
