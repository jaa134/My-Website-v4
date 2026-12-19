import { notes } from "~/data/journal";
import { patches, type PatchId } from "~/data/patches";
import { trips } from "~/data/trips";

const destinations = new Set(trips.map((t) => t.id));
const album = new Set<string>(notes.map((note) => note.img));

type Progress = { earned: PatchId[]; stamps: string[]; photos: string[] };
const key = "ja-expedition-v1";

function savedIds(value: unknown, allowed: Set<string>): string[] {
  if (!Array.isArray(value)) return [];
  return Array.from(new Set(value.filter((id): id is string => typeof id === "string" && allowed.has(id))));
}

export function useExpedition() {
  const progress = useState<Progress>("expedition", () => ({ earned: [], stamps: [], photos: [] }));
  const notice = useState<PatchId | null>("earned-toast", () => null);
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
  function earn(id: PatchId) {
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
