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

  delete root.dataset.reserveJourney;
  if (section) {
    focusLinkedSection(section);
  } else if (root.dataset.resumeY) {
    window.scrollTo({ top: Number(root.dataset.resumeY), behavior: "instant" });
  }

  delete root.dataset.resumeY;

  // Keep the solid header until Vue has applied the theme for the restored position.
  if (root.dataset.restoring) requestAnimationFrame(() => delete root.dataset.restoring);
}

export function useSectionLink<T extends readonly [LinkedEntry, ...LinkedEntry[]]>(section: LinkedSection, entries: T) {
  const index = ref(0);
  const current = computed<T[number]>(() => entries[index.value] ?? entries[0]);

  // Only animate changes after the initial bookmark has been applied.
  const hasNavigated = ref(false);

  const anchor = "#" + section;
  const prefix = anchor + "/";

  function select(next: number) {
    const item = entries[next];
    if (!item) return;

    if (next !== index.value) hasNavigated.value = true;
    index.value = next;

    // Keep the controls in place when switching demos or spinning the globe.
    const hash = prefix + item.slug;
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

    if (!event) return;
    hasNavigated.value = true;

    // Back and Forward can replace a demo with one of a different height.
    await nextTick();
    if (location.hash === hash) focusLinkedSection(section);
  }

  onMounted(() => {
    window.addEventListener("hashchange", restore);
    void restore();
  });

  onBeforeUnmount(() => window.removeEventListener("hashchange", restore));

  return { index, current, select, hasNavigated };
}
