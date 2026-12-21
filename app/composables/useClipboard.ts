import { onBeforeUnmount, ref } from "vue";

export function useClipboard() {
  const status = ref<"idle" | "copied" | "failed">("idle");
  let reset: ReturnType<typeof setTimeout>;
  let request = 0;

  async function copy(text: string) {
    const id = ++request;
    let result: "copied" | "failed";

    try {
      await navigator.clipboard.writeText(text);
      result = "copied";
    } catch {
      result = "failed";
    }

    // A delayed response can arrive after another click or after unmount.
    if (id !== request) return;

    status.value = result;
    clearTimeout(reset);
    reset = setTimeout(() => {
      status.value = "idle";
    }, 3000);
  }

  onBeforeUnmount(() => {
    request++;
    clearTimeout(reset);
  });

  return { copy, status };
}
