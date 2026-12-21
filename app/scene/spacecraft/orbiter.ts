import type { BufferGeometry, Material } from "three";
import {
  BoxGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OrthographicCamera,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// A single panel texture keeps all 96 cells in four draws, even in close-up.
function solarCells() {
  const sheet = document.createElement("canvas");
  sheet.width = 512;
  sheet.height = 768;

  const ctx = sheet.getContext("2d");
  if (!ctx) throw new Error("Cannot draw the solar panel texture");

  ctx.fillStyle = "#929fae";
  ctx.fillRect(0, 0, 512, 768);
  const blue = ctx.createLinearGradient(20, 0, 425, 750);
  ["#101d45", "#234a90", "#0b1d46", "#142e69", "#091b35"].forEach((v, i) => blue.addColorStop(i / 4, v));

  for (let y = 0; y < 768; y += 128) {
    for (let x = 0; x < 512; x += 128) {
      ctx.save();
      ctx.translate(x, y);

      ctx.beginPath();
      ctx.moveTo(17, 2);
      for (const [u, v] of [
        [111, 2],
        [126, 17],
        [126, 111],
        [111, 126],
        [17, 126],
        [2, 111],
        [2, 17],
      ] as const)
        ctx.lineTo(u, v);
      ctx.closePath();
      ctx.clip();

      ctx.translate(-x, -y);
      ctx.fillStyle = blue;
      ctx.fillRect(x, y, 128, 128);

      ctx.fillStyle = "#86c6ff66";
      for (let i = 0; i < 24; i++) ctx.fillRect(x + 2, y + i * 5.4, 124, 0.8);
      ctx.fillStyle = "#d2e5ffb0";
      ctx.fillRect(x + 63, y, 2, 128);
      ctx.restore();
    }
  }

  const texture = new CanvasTexture(sheet);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createOrbiter(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.01, 200);
  camera.position.z = 75;

  const craft = new Group();
  scene.add(craft);

  const surface = (color: string, metalness = 0.39, roughness = 0.35) =>
    new MeshStandardMaterial({ color, metalness, roughness });

  const gold = surface("#efaa43", 0.4, 0.38),
    foil = surface("#b7601c", 0.38, 0.47);
  const alloy = surface("#d5dfeb", 0.46, 0.26),
    slate = surface("#384658"),
    dark = surface("#0b1726", 0.17);

  const glass = surface("#103555", 0.16, 0.21);
  const lens = new MeshBasicMaterial({ color: "#031028" });
  const glint = new MeshBasicMaterial({ color: "#91e0fb", transparent: true, opacity: 0.6 });

  const texture = solarCells();
  const cells = new MeshStandardMaterial({ map: texture, metalness: 0.18, roughness: 0.32 });

  // Merge the static pieces per material and per hinge. Only the two wings articulate.
  const batches = new Map<Group, Map<Material, BufferGeometry[]>>();

  function part(parent: Group, geometry: BufferGeometry, material: Material, x: number, y: number, z: number) {
    geometry.translate(x, y, z);
    const batch = batches.get(parent) ?? new Map<Material, BufferGeometry[]>();
    batches.set(parent, batch);

    const pieces = batch.get(material);
    if (pieces) pieces.push(geometry);
    else batch.set(material, [geometry]);
  }

  function box(parent: Group, m: Material, x: number, y: number, z: number, w: number, h: number, d: number) {
    part(parent, new BoxGeometry(w, h, d), m, x, y, z);
  }

  function round(m: Material, z: number, r: number, d: number, x = 0, y = 0) {
    part(craft, new CylinderGeometry(r, r, d, 64).rotateX(Math.PI / 2), m, x, y, z);
  }

  box(craft, gold, 0, 0, 0, 1.69, 1.69, 1.5);
  for (let i = -5; i <= 5; i++) box(craft, i % 2 === 0 ? gold : foil, i * 0.14, 0, 0.76, 0.125, 1.51, 0.035);
  box(craft, slate, 0, 0, 0.815, 1.2, 1.2, 0.09);
  for (let i = -2; i <= 2; i++) box(craft, dark, 0.306 * i, 0.86, 0, 0.285, 0.03, 1.34);

  const panels = [-1, 1].map((sign) => {
    const wing = new Group();
    wing.position.x = sign * 1.12;
    craft.add(wing);

    box(craft, slate, sign * 0.98, 0, 0, 0.42, 0.14, 0.23);
    box(craft, alloy, sign * 0.83, 0, 0.79, 0.074, 1.71, 0.09);
    box(craft, alloy, 0, sign * 0.83, 0.79, 1.72, 0.074, 0.09);
    for (const y of [-0.74, 0, 0.74]) box(craft, alloy, sign * 0.855, y, 0, 0.056, 0.088, 1.5);
    for (let j = -2; j <= 2; j++) box(craft, foil, sign * 0.85, 0, 0.28 * j, 0.03, 1.32, 0.18);

    for (const y of [-1, 1]) {
      box(craft, slate, sign * 0.64, y * 0.64, 0.81, 0.216, 0.216, 0.08);
      round(alloy, 0.864, 0.059, 0.033, sign * 0.64, y * 0.64);
      round(dark, 0.886, 0.027, 0.02, sign * 0.64, y * 0.64);
    }

    for (let i = 0; i < 2; i++) {
      const x = sign * (0.685 + i * 1.419);
      box(wing, alloy, x, 0, 0, 1.379, 2.032, 0.069);
      box(wing, cells, x, 0, 0.048, 1.322, 1.98, 0.03);
      for (const y of [-0.72, 0.72]) box(wing, gold, x - sign * 0.717, y, 0.05, 0.157, 0.098, 0.07);
    }

    return wing;
  });

  for (const [i, mat] of [alloy, dark, slate, dark, slate, alloy, slate, dark].entries())
    round(mat, 0.925 + i * 0.07, 0.604 - i * 0.013, 0.082);
  round(gold, 1.442, 0.463, 0.023);
  round(dark, 1.466, 0.448, 0.03);
  round(glass, 1.49, 0.404, 0.03);
  round(lens, 1.515, 0.326, 0.03);
  round(glint, 1.54, 0.059, 0.012, -0.162, 0.19);
  round(glint, 1.54, 0.022, 0.012, -0.23, 0.259);

  for (const [parent, materials] of batches)
    for (const [material, parts] of materials) {
      const geometry = mergeGeometries(parts);
      parent.add(new Mesh(geometry, material));
      parts.forEach((p) => p.dispose());
    }

  const key = new DirectionalLight(new Color("#ffedd9"), 3.7);
  key.position.set(-4, 5, 4);
  const rim = new DirectionalLight("#99c6ff", 3.2);
  rim.position.set(3, 1, -3);
  scene.add(key, rim, new HemisphereLight("#e7efff", "#7286bb", 1.35));

  let width = 1,
    height = 1;

  function resize(w: number, h: number) {
    width = w;
    height = h;

    camera.left = -w / 2;
    camera.right = w / 2;
    camera.top = h / 2;
    camera.bottom = -h / 2;
    camera.updateProjectionMatrix();

    const ratio = Math.min(window.devicePixelRatio || 1, 1.85, Math.sqrt(2600000 / (w * h)));
    renderer.setDrawingBufferSize(w, h, ratio);
  }

  function paint(x: number, y: number, scale: number, roll: number, yaw: number, pitch: number, open: number) {
    camera.near = 0.1;
    camera.far = scale * 20 + 100;
    camera.position.z = scale * 9 + 10;
    camera.updateProjectionMatrix();

    craft.position.set(x - width / 2, height / 2 - y, 0);
    craft.scale.setScalar(Math.max(scale, 0.001));
    craft.rotation.set(pitch, yaw, roll, "ZXY");

    panels.forEach((p, i) => {
      p.rotation.y = (i === 0 ? -1 : 1) * (1 - open) * 1.44;
    });

    renderer.render(scene, camera);
  }

  function dispose() {
    craft.traverse((o) => {
      if (o instanceof Mesh) o.geometry.dispose();
    });

    batches.forEach((batch) => batch.forEach((_, material) => material.dispose()));
    texture.dispose();
    renderer.dispose();
  }

  return { resize, paint, dispose };
}
