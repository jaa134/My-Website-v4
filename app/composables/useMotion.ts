import { inject, onBeforeUnmount, onMounted, ref, type InjectionKey, type Ref } from "vue";

export const motionKey: InjectionKey<Readonly<Ref<boolean>>> = Symbol("motion");

export function useSiteMotion() {
  const motion = inject(motionKey);
  if (!motion) throw new Error("The site motion preference must be provided by the app");
  return motion;
}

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
