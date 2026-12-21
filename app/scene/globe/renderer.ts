import { geoPath, geoGraticule, type GeoProjection } from "d3-geo";
import land from "~/data/datasets/land.json";
import { radius, type Coordinates } from "./projection";

const grid = geoGraticule().step([30, 30])();

export function drawGlobe(
  c: CanvasRenderingContext2D,
  drawing: GeoProjection,
  travel: boolean,
  full: Coordinates[],
  completed: number,
  position: Coordinates,
) {
  c.clearRect(0, 0, 480, 480);
  const path = geoPath(drawing, c);

  c.save();
  c.beginPath();
  c.arc(240, 240, radius, 0, 2 * Math.PI);
  c.clip();

  const ocean = c.createRadialGradient(145, 107, 12, 240, 240, 258);
  ocean.addColorStop(0, "#245f72");
  ocean.addColorStop(1, "#061f33");
  c.fillStyle = ocean;
  c.fillRect(0, 0, 480, 480);

  c.beginPath();
  path({ type: "MultiPolygon", coordinates: land });
  c.fillStyle = travel ? "#69b29d" : "#438c83";
  c.fill();
  c.strokeStyle = "#b5dacf";
  c.lineWidth = 0.7;
  c.stroke();

  c.beginPath();
  path(grid);
  c.strokeStyle = "#bdebe74d";
  c.lineWidth = 0.82;
  c.stroke();

  const shadow = c.createRadialGradient(135, 170, 42, 203, 213, 271);
  shadow.addColorStop(0, "#ccf7de13");
  shadow.addColorStop(0.64, "#12213700");
  shadow.addColorStop(0.96, "#020d25b0");
  shadow.addColorStop(1, "#86d9ff88");
  c.fillStyle = shadow;
  c.fillRect(0, 0, 480, 480);

  if (full.length) {
    c.lineCap = "round";
    c.beginPath();
    path({ type: "LineString", coordinates: full });
    c.strokeStyle = "#fff1cacc";
    c.lineWidth = 2.4;
    c.setLineDash([4, 6]);
    c.stroke();

    const last = Math.floor(completed * (full.length - 1));
    c.setLineDash([]);
    c.lineWidth = 4;
    c.strokeStyle = "#ff9256";
    c.beginPath();
    path({ type: "LineString", coordinates: [...full.slice(0, last + 1), position] });
    c.stroke();
  }

  c.restore();
  c.beginPath();
  c.arc(240, 240, radius, 0, Math.PI * 2);
  c.strokeStyle = "#99e5ea";
  c.lineWidth = 1.3;
  c.stroke();
}
