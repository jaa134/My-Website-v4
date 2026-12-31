// Inlined by usePortfolioHead before the first paint. Keep this independent of the app bundle.
(function prepareHomepage() {
  const root = document.documentElement;
  const scrollKey = "portfolio-scroll-y";
  const navigationType = performance.getEntriesByType("navigation")[0]?.type;

  window.addEventListener("pagehide", savePosition);
  if (location.hash === "#mission-control") return;

  // A link always wins. Only a reload without a hash resumes the saved position.
  const [section, bookmark] = location.hash.slice(1).split("/");
  const isReload = navigationType === "reload";
  const savedY = isReload ? readPosition() : null;
  const wasScrolled = savedY > 0;
  const startsAtTop = section ? section === "top" : !wasScrolled;

  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const animateJourney = motionEnabled();

  let restoringTop = false;
  if (isReload && (location.hash || savedY !== null)) deferBrowserRestoration();

  // Even #top can briefly show the old section when refreshed farther down.
  if (!startsAtTop || wasScrolled) preparePosition();
  if (startsAtTop && animateJourney && motion.matches && navigationType !== "back_forward") playSunrise();

  function motionEnabled() {
    try {
      const saved = localStorage.getItem("portfolio-motion");
      if (saved !== null) return saved === "true";
    } catch {
      // Follow the device motion preference when storage is unavailable.
    }

    return motion.matches;
  }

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
      const position = Number(saved);
      return saved !== null && Number.isFinite(position) && position >= 0 ? position : null;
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

  function preparePosition() {
    root.dataset.restoring = "pending";

    // Keep the visitor's new position and focus if they act before the app is ready.
    const inputs = new AbortController();
    const options = { passive: true, signal: inputs.signal };

    for (const event of ["pointerdown", "keydown", "wheel", "touchmove", "hashchange"]) {
      window.addEventListener(event, interrupt, options);
    }

    const fallback = window.setTimeout(revealStaticPage, 1500);
    document.addEventListener("portfolio:journey-ready", finishPositioning, { once: true });

    if (!startsAtTop) {
      // Reserve the final height so an article can paint before the animation bundle loads.
      if (animateJourney) root.dataset.reserveJourney = "";
      requestAnimationFrame(showArticle);
      document.addEventListener("readystatechange", showArticle, { once: true });
    }

    function interrupt() {
      restoringTop = false;
      inputs.abort();
    }

    // The first frame can run before the parser reaches the destination.
    function showArticle() {
      if (inputs.signal.aborted || root.dataset.restoring !== "pending" || !document.body) return;
      if (positionPage("preview")) root.dataset.restoring = bookmark ? "bookmark" : "content";
    }

    function finishPositioning() {
      window.clearTimeout(fallback);
      delete root.dataset.reserveJourney;

      if (!inputs.signal.aborted) positionPage("ready");
      inputs.abort();

      // Keep the solid header until Vue has applied the restored theme.
      requestAnimationFrame(() => delete root.dataset.restoring);
    }
  }

  // Both the initial HTML and the final layout use the same destination.
  function positionPage(phase) {
    if (section) {
      const target = document.getElementById(section);
      if (!target) return false;

      target.scrollIntoView({ behavior: "instant" });
      if (phase === "ready") target.focus({ preventScroll: true });
      return true;
    }

    // Only the journey renderer can show a saved frame within the animation.
    if (phase === "preview") {
      const story = document.getElementById("top");
      const header = document.querySelector("header");
      if (!story || !header || savedY < story.offsetHeight - header.offsetHeight - 1) return false;
    }

    window.scrollTo({ top: savedY, behavior: "instant" });
    return window.scrollY >= savedY - 1 || document.readyState !== "loading";
  }

  // A slow or failed bundle must not leave a hidden page or an empty scroll journey.
  function revealStaticPage() {
    if (!root.dataset.restoring) return;

    const story = document.getElementById("top");
    const reading = root.dataset.restoring !== "pending" && root.hasAttribute("data-reserve-journey");
    const bottom = reading ? story?.getBoundingClientRect().bottom : undefined;

    delete root.dataset.reserveJourney;
    delete root.dataset.restoring;

    // Keep the article stationary as the static lookout shrinks to a single screen.
    if (bottom !== undefined) window.scrollTo({ top: story.offsetHeight - bottom, behavior: "instant" });
  }

  function playSunrise() {
    if (window.scrollY && !restoringTop) return;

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
