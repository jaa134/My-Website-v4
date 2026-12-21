import { notes, type PhotoId } from "../data/journal.ts";
import { patches, travelStamps, type PatchId } from "../data/patches.ts";
import { trips } from "../data/trips.ts";

const destinations = new Set(trips.map((trip) => trip.id));
const album = new Set(notes.map((note) => note.img));
const badges = new Set(patches.map((patch) => patch.id));

type Progress = { earned: PatchId[]; stamps: string[]; photos: PhotoId[] };
const key = "ja-expedition-v1";

function savedIds<T extends string>(value: unknown, allowed: ReadonlySet<T>): T[] {
  if (!Array.isArray(value)) return [];
  const known: ReadonlySet<string> = allowed;
  return Array.from(new Set(value.filter((id): id is T => typeof id === "string" && known.has(id))));
}

// Read each field independently so older saves can omit the photo collection.
export function restoreProgress(value: unknown): Progress {
  const data = value && typeof value === "object" ? value : {};
  return {
    earned: savedIds("earned" in data ? data.earned : undefined, badges),
    stamps: savedIds("stamps" in data ? data.stamps : undefined, destinations),
    photos: savedIds("photos" in data ? data.photos : undefined, album),
  };
}

export function useExpedition() {
  const progress = useState<Progress>("expedition", () => restoreProgress(null));
  const notice = useState<PatchId | null>("earned-toast", () => null);
  const persistent = useState("storage-ok", () => true);

  function load() {
    try {
      progress.value = restoreProgress(JSON.parse(localStorage.getItem(key) || "{}"));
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

  function viewPhotos(...ids: PhotoId[]) {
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
    if (progress.value.stamps.length >= travelStamps && !progress.value.earned.includes("travel")) earn("travel");
    else save();
  }

  return { progress, notice, persistent, load, earn, stamp, viewPhotos };
}
