import { createRenderer } from "vue";

// Run Vue's mount and cleanup hooks without requiring a browser.
export function mountComposable(t, setup) {
  const renderer = createRenderer({ createComment: () => ({}), insert() {}, remove() {} });
  let result;

  const app = renderer.createApp({
    setup() {
      result = setup();
      return () => null;
    },
  });

  app.mount({});
  let active = true;

  function close() {
    if (active) app.unmount();
    active = false;
  }

  t.after(close);
  return { result, close };
}
