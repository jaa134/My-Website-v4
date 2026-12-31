// Inlined by usePortfolioHead before the first paint. Keep this independent of the app bundle.
(function prepareHomepage() {
  const root = document.documentElement;
  const scrollKey = "portfolio-scroll-y";
  const navigationType = performance.getEntriesByType("navigation")[0]?.type;

  window.addEventListener("pagehide", savePosition);
  if (location.hash === "#mission-control") return;

  // A link always wins. Only a reload without a hash resumes the saved position.
  const isReload = navigationType === "reload";
  const savedY = isReload ? readPosition() : null;
  const wasScrolled = savedY > 0;
  const startsAtTop = location.hash ? location.hash === "#top" : !wasScrolled;

  let restoringTop = false;
  if (isReload && (location.hash || savedY !== null)) deferBrowserRestoration();
  if (wasScrolled && !location.hash) root.dataset.resumeY = String(savedY);

  // Even #top can briefly show the old section when refreshed farther down.
  if (!startsAtTop || wasScrolled) hideUntilPositioned();
  if (startsAtTop && navigationType !== "back_forward") playSunrise();

  function savePosition() {
    try {
      sessionStorage.setItem(scrollKey, String(Math.max(0, window.scrollY)));
    } catch {
      // Leave restoration to the browser when storage is unavailable.
    }
  }

  function readPosition() {
    try {
      const saved = sessionStorage.getItem(scrollKey);
      return saved === null ? null : Number(saved);
    } catch {
      return null;
    }
  }

  function deferBrowserRestoration() {
    if (history.scrollRestoration !== "auto") return;

    restoringTop = startsAtTop;
    history.scrollRestoration = "manual";
    window.addEventListener("pageshow", resumeBrowserScrolling, { once: true });
  }

  function resumeBrowserScrolling() {
    // Wait one frame. Browsers can apply a stale position just after pageshow.
    requestAnimationFrame(() => {
      if (restoringTop) {
        window.scrollTo({ top: 0, behavior: "instant" });
        delete root.dataset.restoring;
      }

      restoringTop = false;
      history.scrollRestoration = "auto";
    });
  }

  function hideUntilPositioned() {
    root.dataset.restoring = "";

    // Reveal the static page even if the app fails to load.
    window.setTimeout(() => delete root.dataset.restoring, 1500);
  }

  function playSunrise() {
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    if (!motion.matches || (window.scrollY && !restoringTop)) return;

    try {
      if (localStorage.getItem("portfolio-motion") === "false") return;
    } catch {
      // Follow the device motion preference when storage is unavailable.
    }

    const events = new AbortController();
    const options = { passive: true, signal: events.signal };
    const skipEvents = ["pointerdown", "keydown", "focusin", "wheel", "hashchange", "pagehide"];

    // A stalled image can pause the animation indefinitely.
    const timeout = window.setTimeout(finish, 5000);

    function finish() {
      restoringTop = false;
      delete root.dataset.firstLight;
      events.abort();
      window.clearTimeout(timeout);
    }

    function onAnimationEnd(event) {
      if (event.animationName === "first-light") finish();
    }

    function onScroll() {
      if (!restoringTop && window.scrollY > 0) finish();
    }

    for (const event of skipEvents) window.addEventListener(event, finish, options);
    window.addEventListener("scroll", onScroll, options);
    motion.addEventListener("change", finish, options);
    window.addEventListener("animationend", onAnimationEnd, options);

    root.dataset.firstLight = "";
  }
})();
