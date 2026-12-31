type LinkedSection = "projects" | "passport";
type LinkedEntry = { slug: string };

function focusLinkedSection(section: string) {
  const target = document.getElementById(section);
  if (!target) return;

  target.scrollIntoView({ behavior: "instant" });
  target.focus({ preventScroll: true });
}

// Called once, after the journey has its final height and before its first frame.
export function restoreInitialPosition() {
  const root = document.documentElement;
  const [section] = location.hash.slice(1).split("/");

  if (section) {
    focusLinkedSection(section);
  } else if (root.dataset.resumeY) {
    window.scrollTo({ top: Number(root.dataset.resumeY), behavior: "instant" });
  }

  delete root.dataset.resumeY;
  delete root.dataset.restoring;
}

export function useSectionLink<T extends readonly [LinkedEntry, ...LinkedEntry[]]>(section: LinkedSection, entries: T) {
  const index = ref(0);
  const current = computed<T[number]>(() => entries[index.value] ?? entries[0]);

  const anchor = "#" + section;
  const prefix = anchor + "/";

  function select(next: number) {
    const item = entries[next];
    if (!item) return;

    index.value = next;
    const hash = prefix + item.slug;

    // Keep the controls in place when switching demos or spinning the globe.
    if (location.hash !== hash) history.pushState(null, "", hash);
  }

  async function restore(event?: HashChangeEvent) {
    const hash = location.hash;

    if (!hash || hash === anchor) {
      index.value = 0;
      return;
    }

    if (!hash.startsWith(prefix)) return;

    const slug = hash.slice(prefix.length);
    const match = entries.findIndex((item) => item.slug === slug);
    index.value = Math.max(0, match);

    // Back and Forward can replace a demo with one of a different height.
    if (!event) return;
    await nextTick();
    if (location.hash === hash) focusLinkedSection(section);
  }

  onMounted(() => {
    window.addEventListener("hashchange", restore);
    void restore();
  });

  onBeforeUnmount(() => window.removeEventListener("hashchange", restore));

  return { index, current, select };
}
