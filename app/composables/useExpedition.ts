import { notes } from "~/data/portfolio";
import { trips } from "~/data/trips";
const destinations = new Set(trips.map((t) => t.id));
const album = new Set<string>(notes.map((note) => note.img));
export const patches = [
  { id: "goat", name: "Summiteer", hint: "Find the mountain goat near the lookout.", icon: "peak" },
  {
    id: "flight",
    name: "Flight Director",
    hint: "Restore the power balance in Mission Control.",
    icon: "control",
  },
  {
    id: "orbit",
    name: "Satellite Operator",
    hint: "Follow an orbit to the end in NoradTrack.",
    icon: "space",
  },
  { id: "alarm", name: "Early Bird", hint: "Outsmart PiClock on any difficulty.", icon: "alarm" },
  { id: "music", name: "On Air", hint: "Play a track in Synchrony.", icon: "music" },
  {
    id: "campus",
    name: "Quiet Hours",
    hint: "Find a campus building below 25% occupancy.",
    icon: "campus",
  },
  {
    id: "travel",
    name: "Globetrotter",
    hint: "Stamp five different places in the passport.",
    icon: "world",
  },
  { id: "shutterbug", name: "Shutterbug", hint: "View every photo in Field Notes.", icon: "camera" },
  { id: "rodeo", name: "Rodeo Champion", hint: "Find the dance floor in my bio.", icon: "boot" },
] as const;
type Id = (typeof patches)[number]["id"];
type Progress = { earned: Id[]; stamps: string[]; photos: string[] };
const key = "ja-expedition-v1";

function savedIds(value: unknown, allowed: Set<string>): string[] {
  if (!Array.isArray(value)) return [];
  return Array.from(new Set(value.filter((id): id is string => typeof id === "string" && allowed.has(id))));
}

export function useExpedition() {
  const progress = useState<Progress>("expedition", () => ({ earned: [], stamps: [], photos: [] }));
  const notice = useState<Id | null>("earned-toast", () => null);
  const persistent = useState("storage-ok", () => true);
  function load() {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "{}");
      if (Array.isArray(value?.earned) && Array.isArray(value?.stamps)) {
        progress.value = {
          earned: patches.filter((p) => value.earned.includes(p.id)).map((p) => p.id),
          stamps: savedIds(value.stamps, destinations),
          photos: savedIds(value.photos, album),
        };
      }
    } catch {
      persistent.value = false;
    }
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(progress.value));
      persistent.value = true;
    } catch {
      persistent.value = false;
    }
  }
  function earn(id: Id) {
    if (progress.value.earned.includes(id)) return;
    progress.value.earned.push(id);
    notice.value = id;
    save();
  }
  function viewPhotos(...ids: string[]) {
    const { photos, earned } = progress.value;
    const before = photos.length;
    for (const id of ids) {
      if (album.has(id) && !photos.includes(id)) photos.push(id);
    }
    if (before === photos.length) return;
    if (photos.length === album.size && !earned.includes("shutterbug")) earn("shutterbug");
    else save();
  }
  function stamp(id: string) {
    if (!destinations.has(id) || progress.value.stamps.includes(id)) return;
    progress.value.stamps.push(id);
    if (progress.value.stamps.length >= 5 && !progress.value.earned.includes("travel")) earn("travel");
    else save();
  }
  return { progress, notice, persistent, load, earn, stamp, viewPhotos };
}
