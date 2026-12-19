<script setup lang="ts">
  import { patches } from "~/composables/useExpedition";
  import { notes } from "~/data/portfolio";
  const { progress, notice, persistent, load } = useExpedition();
  const complete = computed(() => progress.value.earned.length === patches.length);
  const current = computed(() => patches.find((p) => p.id === notice.value));
  const modal = ref<HTMLDialogElement>();
  let timer: ReturnType<typeof setTimeout>;
  watch(notice, (id) => {
    clearTimeout(timer);
    if (id) timer = setTimeout(() => (notice.value = null), 4200);
  });
  onMounted(load);
  onBeforeUnmount(() => clearTimeout(timer));
  function open() {
    notice.value = null;
    if (modal.value?.showModal) modal.value.showModal();
    else modal.value?.setAttribute("open", "");
  }
  function close() {
    if (modal.value?.close) modal.value.close();
    else modal.value?.removeAttribute("open");
  }
  defineExpose({ open });
</script>
<template>
  <div
    role="status"
    aria-live="polite"
    class="alerts"
  >
    <button
      v-if="current"
      :key="current.id"
      type="button"
      class="toast"
      @click="open"
    >
      <PatchIcon :icon="current.icon" /><span
        ><small>{{ complete ? "Collection complete" : "Patch earned" }}</small
        ><strong>{{ current.name }}</strong></span
      ><span aria-hidden="true">↗</span>
    </button>
  </div>
  <dialog
    ref="modal"
    aria-labelledby="patch-title"
    data-lenis-prevent
    @click.self="close"
  >
    <div class="book">
      <div class="top">
        <p class="eyebrow">{{ complete ? "Collection complete" : "Your collection" }}</p>
        <button
          aria-label="Close achievements"
          @click="close"
        >
          ×
        </button>
      </div>
      <h2 id="patch-title">Trail patches<span>.</span></h2>
      <p>
        {{ progress.earned.length }} of {{ patches.length }} earned ·
        {{ persistent ? "Saved on this device" : "Saved for this visit" }}
      </p>
      <ul>
        <li
          v-for="p in patches"
          :key="p.id"
          :class="{ won: progress.earned.includes(p.id) }"
        >
          <PatchIcon :icon="p.icon" />
          <div>
            <strong>{{ p.name }}</strong>
            <small v-if="progress.earned.includes(p.id)">Earned</small>
            <small v-else>
              {{ p.hint }}
              <span v-if="p.id === 'shutterbug' && progress.photos.length">
                {{ progress.photos.length }} of {{ notes.length }} seen.
              </span>
            </small>
          </div>
        </li>
      </ul>
    </div>
  </dialog>
</template>
<style scoped>
  dialog {
    width: min(700px, 94vw);
    max-width: none;
    max-height: 88dvh;
    padding: 0;
    color: var(--pine);
    background: #faf1da;
    border: 0;
    border-radius: 15px;
    overscroll-behavior: contain;
  }
  dialog::backdrop {
    background: #00191ecc;
    backdrop-filter: blur(4px);
  }
  :global(html:has(dialog[open])) {
    overflow: hidden;
  }
  .book {
    padding: clamp(19px, 4vw, 40px);
  }
  .top {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .top button {
    font-size: 28px;
    width: 44px;
    height: 44px;
    line-height: 1;
    border: 1px solid #0b383741;
    border-radius: 50%;
  }
  h2 {
    font-size: clamp(39px, 7vw, 68px);
    margin: 12px 0;
  }
  ul {
    margin: 25px 0 0;
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 22px;
    list-style: none;
    padding: 0;
  }
  li {
    display: flex;
    gap: 13px;
    align-items: center;
    padding: 18px 0;
    border-top: 1px solid #10353930;
  }
  li svg,
  .toast svg {
    flex: none;
    width: 55px;
    border-radius: 50%;
    color: #78857b;
  }
  li strong,
  small,
  .toast strong {
    display: block;
  }
  li small {
    font-size: 13px;
    line-height: 1.3;
    margin-top: 0.26em;
  }
  .won svg,
  .toast svg {
    color: var(--cream);
    background: #c74a22;
  }
  .won small {
    color: #267360;
    font-weight: 700;
  }
  .toast {
    position: fixed;
    z-index: 22;
    bottom: max(22px, env(safe-area-inset-bottom));
    right: 4vw;
    border-radius: 14px;
    display: flex;
    align-items: center;
    text-align: left;
    gap: 15px;
    background: #fff4db;
    color: var(--pine);
    padding: 14px 20px;
    box-shadow: 0 5px 38px #0004;
    animation: pop 0.32s ease-out;
  }
  .toast small {
    font: 600 11px var(--mono);
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }
  .toast strong {
    font-size: 17px;
  }
  @keyframes pop {
    from {
      opacity: 0;
      transform: translateY(15px);
    }
  }
  @media (max-width: 595px) {
    ul {
      grid-template-columns: 1fr;
    }
    li {
      padding: 10px 0;
    }
    li svg {
      width: 44px;
    }
    .toast {
      max-width: 92vw;
      bottom: auto;
      top: calc(var(--edge) + 8px);
      padding: 9px 13px;
    }
  }
</style>
