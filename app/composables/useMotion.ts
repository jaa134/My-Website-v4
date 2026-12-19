import { onBeforeUnmount, onMounted, ref } from "vue";

const storageKey = "portfolio-motion";

export function useMotion() {
  const motion = ref(true);
  const ready = ref(false);
  let media: MediaQueryList | undefined;

  function applyPreference({ matches }: MediaQueryList | MediaQueryListEvent) {
    let saved = null;
    try {
      saved = localStorage.getItem(storageKey);
    } catch {
      // Use the device preference when storage is unavailable.
    }
    motion.value = saved === null ? !matches : saved === "true";
  }

  function toggleMotion() {
    motion.value = !motion.value;
    try {
      localStorage.setItem(storageKey, String(motion.value));
    } catch {
      // The setting still applies for this visit.
    }
  }

  onMounted(() => {
    media = matchMedia("(prefers-reduced-motion: reduce)");
    applyPreference(media);
    ready.value = true;
    media.addEventListener("change", applyPreference);
  });
  onBeforeUnmount(() => media?.removeEventListener("change", applyPreference));

  return { motion, ready, toggleMotion };
}
