type ProjectedPlace = { id: string; label: string; x: number; y: number; depth: number };

const viewSize = 480;
export const pinDiameter = 44;
const origin = viewSize / 2;

export function layoutPins(places: ProjectedPlace[], radius: number, width = viewSize) {
  // Convert the touch diameter and a small gap from CSS pixels to globe coordinates.
  const spacing = Math.max(52, ((pinDiameter + 2) * viewSize) / width);

  const pins = places
    .filter((p) => p.depth > 0)
    .map((p) => {
      // Fade the pin and its influence together as it passes over the horizon.
      const t = Math.min(1, p.depth * 4);
      return {
        ...p,
        baseX: p.x,
        baseY: p.y,
        visibility: t * t * (3 - 2 * t),

        // Stereographic coordinates give a stable separation direction even
        // where the orthographic view compresses two places into the same pixel.
        u: (p.x - origin) / (1 + p.depth),
        v: (p.y - origin) / (1 + p.depth),
      };
    });

  // Share just the overlap between neighbors. Recheck small groups after
  // each pass because a third pin or the rim can limit movement.
  for (let pass = 0; pass < 12; pass++) {
    let moved = false;

    for (let i = 0; i < pins.length; i++) {
      const a = pins[i]!;

      for (let j = i + 1; j < pins.length; j++) {
        const b = pins[j]!;
        const gap = spacing * Math.min(a.visibility, b.visibility);
        const overlap = gap - Math.hypot(b.x - a.x, b.y - a.y);
        if (overlap <= 0.01) continue;

        const dx = b.u - a.u;
        const dy = b.v - a.v;
        const length = Math.hypot(dx, dy);
        const shiftX = length ? (dx / length) * (overlap / 2) : overlap / 2;
        const shiftY = length ? (dy / length) * (overlap / 2) : 0;

        a.x -= shiftX;
        a.y -= shiftY;
        b.x += shiftX;
        b.y += shiftY;
        moved = true;
      }
    }

    if (!moved) break;

    for (const pin of pins) {
      const x = pin.x - origin;
      const y = pin.y - origin;
      const distance = Math.hypot(x, y);
      if (distance > radius) {
        pin.x = origin + (x / distance) * radius;
        pin.y = origin + (y / distance) * radius;
      }
    }
  }

  return pins.filter((p) => p.visibility > 0.02);
}
