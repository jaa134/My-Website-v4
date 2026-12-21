import { computed, onBeforeUnmount, onMounted, ref, type Ref } from "vue";

export const systems = [
  {
    id: "computer",
    name: "Flight computer",
    watts: 22,
    role: "The flight computer runs the spacecraft.",
  },
  { id: "camera", name: "Imaging camera", watts: 64, role: "The camera can pause until sunrise." },
  { id: "radio", name: "Radio", watts: 12, role: "The radio keeps the ground link open." },
] as const;

export type System = (typeof systems)[number];
export type Phase = "sun" | "alert" | "inspect" | "review" | "uplink" | "rejected" | "stable";
export type LogEntry = { time: string; message: string };

export const limit = 40;
const fullLoad = systems.reduce((sum, item) => sum + item.watts, 0);

// Fictional training data. Use one power budget for the readings, plot and command checks.
export function useMission(motion: Ref<boolean>, complete: () => void) {
  const phase = ref<Phase>("sun");
  const selected = ref<System>();

  const inShadow = computed(() => phase.value !== "sun");
  const stable = computed(() => phase.value === "stable");
  const canSelect = computed(() => inShadow.value && !stable.value && phase.value !== "uplink");

  const projected = computed(() => fullLoad - (selected.value?.watts ?? 0));
  const draw = computed(() => (stable.value ? projected.value : fullLoad));

  const elapsed = ref(0);
  const charge = ref(86.4);
  const solar = computed(() => (inShadow.value ? 0 : 128 + Math.round(3 * Math.sin(elapsed.value))));
  const net = computed(() => solar.value - draw.value);
  const readings = ref<number[]>([]);

  const log = ref<LogEntry[]>([]);
  const clock = computed(() => new Date(Date.UTC(2026, 0, 1, 14, 32, 8 + elapsed.value)).toISOString().slice(11, 19));

  let interval: ReturnType<typeof setInterval>;
  let transmission: ReturnType<typeof setTimeout>;

  function record(message: string) {
    log.value.unshift({ time: clock.value, message });
    log.value = log.value.slice(0, 12);
  }

  function sample() {
    readings.value.push(net.value);
    readings.value.shift();
  }

  function reset() {
    clearTimeout(transmission);
    phase.value = "sun";
    selected.value = undefined;

    elapsed.value = 0;
    charge.value = 86.4;
    readings.value = Array.from({ length: 36 }, (_, i) => 30 + Math.round(3 * Math.sin(i - 35)));

    log.value = [];
    record("Ground link established. Solar arrays online.");
  }

  function eclipse() {
    if (phase.value !== "sun") return;

    phase.value = "alert";
    record("Eclipse entry. Solar output dropped to 0 W.");
    record("Power warning. Battery draw exceeds the " + limit + " W limit.");
    sample();
  }

  function investigate() {
    if (!canSelect.value) return;

    selected.value = undefined;
    phase.value = "inspect";
  }

  function choose(system: System) {
    if (!canSelect.value) return;

    selected.value = system;
    phase.value = "review";
  }

  function send() {
    const target = selected.value;
    if (phase.value !== "review" || !target) return;

    phase.value = "uplink";
    record("Shutdown requested for " + target.name.toLowerCase() + ".");

    const verify = () => {
      if (projected.value > limit) {
        phase.value = "rejected";
        record("Command blocked. Projected draw is " + projected.value + " W.");
        return;
      }

      phase.value = "stable";
      record("Camera off. Battery draw stable at " + draw.value + " W.");
      sample();
      complete();
    };

    if (motion.value) transmission = setTimeout(verify, 1100);
    else verify();
  }

  function tick() {
    if (document.hidden || !motion.value) return;

    elapsed.value++;
    // 100 Wh battery, one simulated second per sample.
    charge.value = Math.max(0, Math.min(100, charge.value + net.value / 3600));

    if (elapsed.value === 6 && !inShadow.value) eclipse();
    else sample();
  }

  reset();

  onMounted(() => {
    interval = setInterval(tick, 1000);
  });

  onBeforeUnmount(() => {
    clearInterval(interval);
    clearTimeout(transmission);
  });

  return {
    phase,
    selected,
    inShadow,
    stable,
    canSelect,

    projected,
    draw,
    charge,
    solar,
    net,
    readings,

    elapsed,
    clock,
    log,

    reset,
    eclipse,
    investigate,
    choose,
    send,
  };
}
