import type { OrbitPose } from "~/scene/spacecraft/renderer";

const missionHash = "#mission-control";
type Launch = { trigger: HTMLElement; y: number };

export function useMissionDialog(pause: () => OrbitPose | undefined) {
  const mission = ref<HTMLDialogElement>();
  const flight = shallowRef<{ origin?: OrbitPose }>();
  let launch: Launch | undefined;

  function open() {
    const dialog = mission.value;
    if (!dialog || dialog.open) return;

    flight.value = { origin: pause() };
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  function launchMission(event: MouseEvent) {
    if (mission.value?.open) return;

    launch = { trigger: event.currentTarget as HTMLElement, y: window.scrollY };
    history.pushState(null, "", missionHash);
    open();
  }

  function sync() {
    if (location.hash === missionHash) {
      open();
      return;
    }

    if (!flight.value) return;
    mission.value?.close();
    flight.value = undefined;

    // Let the browser restore the previous history entry before moving focus.
    const previous = launch;
    if (previous)
      requestAnimationFrame(() => {
        if (flight.value) return;
        previous.trigger.focus({ preventScroll: true });
        window.scrollTo({ top: previous.y, behavior: "instant" });
      });
  }

  function endMission() {
    // A close event queued by Back can arrive after Forward has reopened the dialog.
    if (mission.value?.open || !flight.value || location.hash !== missionHash) return;

    if (launch) {
      // The same hashchange handler restores the launcher for Back, Escape and the close button.
      history.back();
      return;
    }

    // A shared link has no originating button and might be the first history entry.
    flight.value = undefined;
    history.replaceState(null, "", "#experience");

    const button = document.querySelector<HTMLButtonElement>("#experience .launch-mission");
    button?.scrollIntoView({ block: "center", behavior: "instant" });
    button?.focus({ preventScroll: true });
  }

  onMounted(() => {
    window.addEventListener("hashchange", sync);
    sync();
  });

  onBeforeUnmount(() => window.removeEventListener("hashchange", sync));

  return { mission, flight, launchMission, endMission };
}
