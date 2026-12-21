// Convert one dated CelesTrak snapshot into compact tracks at build time.
// No requests or orbit calculations are needed in the visitor's browser.
import { readFile, writeFile } from "node:fs/promises";
import { degreesLat, degreesLong, eciToGeodetic, gstime, json2satrec, propagate } from "satellite.js";

const elements = JSON.parse(await readFile(new URL("elements.json", import.meta.url), "utf8"));
const names = { 25544: "ISS", 20580: "Hubble", 27424: "Aqua" };
const start = "2026-12-18T20:00:00Z";
const epoch = Date.parse(start);

const tracks = elements.map((el) => {
  if (Math.abs(Date.parse(el.EPOCH + "Z") - epoch) > 86400000)
    throw new Error("Use elements within a day of the simulation start.");

  const id = el.NORAD_CAT_ID;
  const sat = json2satrec(el);
  const duration = Math.round(86400 / el.MEAN_MOTION);
  const count = 240;
  const samples = [];
  let previous;

  for (let i = 0; i <= count; i++) {
    const at = new Date(epoch + (duration * 1000 * i) / count);
    const state = propagate(sat, at);
    if (!state) throw new Error("Propagation failed for " + id);

    const location = eciToGeodetic(state.position, gstime(at));

    // Keep longitude continuous across the date line. The map wraps this path.
    let lon = degreesLong(location.longitude);
    if (previous !== undefined) lon += 360 * Math.round((previous - lon) / 360);
    previous = lon;

    const lat = degreesLat(location.latitude);
    const km = location.height;
    if (![lon, lat, km].every(Number.isFinite) || km <= 0) throw new Error("Invalid orbit sample for " + id);
    samples.push([Math.round(lon * 100), Math.round(lat * 100), Math.round(km * 10)]);
  }

  return { id, name: names[id], duration, samples };
});

await writeFile(new URL("../app/data/datasets/tracks.json", import.meta.url), JSON.stringify({ start, tracks }) + "\n");
