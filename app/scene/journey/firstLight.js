// Inlined by usePortfolioHead before Vue starts. Keep this script independent of the app bundle.
(function startFirstLight() {
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const [navigation] = performance.getEntriesByType("navigation");

  if (!motion.matches || location.hash || window.scrollY || navigation?.type !== "navigate") return;

  try {
    if (localStorage.getItem("portfolio-motion") === "false" || sessionStorage.getItem("first-light")) return;
    sessionStorage.setItem("first-light", "seen");
  } catch {
    // Skip the intro if the browser cannot remember that it played.
    return;
  }

  const root = document.documentElement;
  const events = new AbortController();
  const options = { passive: true, signal: events.signal };
  const skipEvents = ["pointerdown", "keydown", "focusin", "wheel", "scroll", "hashchange", "pagehide"];

  // A stalled image can pause the animation indefinitely.
  const timeout = window.setTimeout(finish, 5000);

  function finish() {
    root.removeAttribute("data-first-light");
    events.abort();
    window.clearTimeout(timeout);
  }

  function onAnimationEnd(event) {
    if (event.animationName === "first-light") finish();
  }

  for (const event of skipEvents) window.addEventListener(event, finish, options);
  motion.addEventListener("change", finish, options);
  window.addEventListener("animationend", onAnimationEnd, options);

  root.setAttribute("data-first-light", "");
})();
