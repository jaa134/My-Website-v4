type LinkedSection = "projects" | "passport";

// The animated introduction changes the page height. Position an initial link once that layout is ready.
export function focusLinkedSection() {
  const section = location.hash.match(/^#(projects|passport)\//)?.[1];
  if (!section) return;

  const target = document.getElementById(section);
  target?.scrollIntoView({ behavior: "instant" });
  target?.focus({ preventScroll: true });
}

type LinkedEntry = { slug: string };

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
    index.value = Math.max(
      0,
      entries.findIndex((item) => item.slug === slug),
    );
    if (!event) return;

    // Back and Forward can replace a demo with one of a different height.
    await nextTick();
    if (location.hash === hash) focusLinkedSection();
  }

  onMounted(() => {
    window.addEventListener("hashchange", restore);
    void restore();
  });

  onBeforeUnmount(() => window.removeEventListener("hashchange", restore));

  return { index, current, select };
}
