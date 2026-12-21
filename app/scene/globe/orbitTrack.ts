// The world artwork uses an equirectangular projection. The same unwrapped
// ground track is repeated on both sides so crossings stay continuous.
export function createOrbitTrack(samples: readonly number[][]) {
  if (samples.length < 2) throw new Error("An orbit needs at least two samples");

  const points = samples.map(([lon = 0, lat = 0, km = 0]) => ({
    x: 360 + lon / 50,
    y: 180 - lat / 50,
    km: km / 10,
  }));
  const path = points.map((p) => p.x.toFixed(2) + "," + p.y.toFixed(2));

  function at(progress: number) {
    const phase = Math.max(0, Math.min(1, progress)) * (points.length - 1);
    const i = Math.min(points.length - 2, Math.floor(phase));
    const a = points[i]!,
      b = points[i + 1]!;

    const blend = (v: number, w: number) => v + (w - v) * (phase - i);
    const x = blend(a.x, b.x),
      y = blend(a.y, b.y);

    const lon = (((x % 720) + 720) % 720) / 2 - 180,
      lat = 90 - y / 2;

    return {
      x,
      y,
      longitude: lon,
      latitude: lat,
      km: Math.round(blend(a.km, b.km)),
      lat: Math.abs(lat).toFixed(1) + "°" + (lat < 0 ? "S" : "N"),
      lon: Math.abs(lon).toFixed(1) + "°" + (lon < 0 ? "W" : "E"),
      angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
      trail: path.slice(0, i + 1).join(" ") + " " + x.toFixed(2) + "," + y.toFixed(2),
    };
  }

  return { whole: path.join(" "), at };
}
