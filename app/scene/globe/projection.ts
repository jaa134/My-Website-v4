import { geoDistance, geoOrthographic } from "d3-geo";

export type Coordinates = [longitude: number, latitude: number];
export type Place = { id: string; label: string; lon: number; lat: number };
export const radius = 220;

export function createProjection() {
  const drawing = geoOrthographic().translate([240, 240]).scale(radius).precision(0.65).clipAngle(90);
  function orient([lon, lat]: Coordinates) {
    return drawing.rotate([-lon, -lat]);
  }
  function project(center: Coordinates, position: Coordinates) {
    const coords = orient(center)(position);
    if (!coords) throw new Error("Cannot project globe coordinates");
    const distance = geoDistance(center, position);
    return { x: coords[0], y: coords[1], front: distance < Math.PI / 2, depth: Math.cos(distance) };
  }
  return { orient, project };
}
