import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { seeded } from "./buildMaterials";

/** Leafy twigs on a transparent square, with a ragged outline. */
export function leafTexture() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const random = seeded(5);
  // Opaque-colour backing at zero alpha stops pale fringes in the mipmaps.
  ctx.fillStyle = "rgba(62,78,36,0.01)";
  ctx.fillRect(0, 0, size, size);
  for (let twig = 0; twig < 11; twig++) {
    const heading = (twig / 11) * Math.PI * 2 + random() * 0.5;
    const length = size * (0.26 + random() * 0.2);
    for (let i = 0; i < 15; i++) {
      const along = (0.12 + (i / 15) * 0.88) * length;
      const side = i % 2 ? 1 : -1;
      const bend = heading + (along / length) * 0.35;
      const light = 0.55 + random() * 0.65;
      const dry = random() * 26;
      ctx.save();
      ctx.translate(size / 2 + Math.cos(bend) * along, size / 2 + Math.sin(bend) * along);
      ctx.rotate(bend + side * (0.6 + random() * 0.5));
      ctx.fillStyle = `rgb(${(92 + dry) * light},${116 * light},${50 * light})`;
      ctx.beginPath();
      const long = 21 + random() * 11;
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(long, -12 - random() * 5, long * 2, 0);
      ctx.quadraticCurveTo(long, 12 + random() * 5, 0, 0);
      ctx.fill();
      ctx.restore();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * Leaf cards spread over uneven boughs, inside a unit cube. Normals point out
 * from each bough, and colours darken towards the inside and underside, so the
 * crown has depth rather than shading as one ball.
 */
export function crownGeometry(cards: number, card: number, seed: number, boughs = 13) {
  const random = seeded(seed);
  const clumps = Array.from({ length: boughs }, (_, i) => {
    const angle = i * 2.4 + random() * 0.7;
    const level = i / (boughs - 1);
    // Widest a third of the way up, uneven all round, with a loose top.
    const out = (0.36 - Math.abs(level - 0.35) * 0.4) * (0.6 + random() * 0.6);
    return {
      at: new THREE.Vector3(Math.cos(angle) * out, -0.28 + level * 0.6, Math.sin(angle) * out),
      radius: 0.1 + random() * 0.09,
    };
  });
  const position: number[] = [];
  const normal: number[] = [];
  const colour: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  const dir = new THREE.Vector3();
  const centre = new THREE.Vector3();
  const spin = new THREE.Quaternion();
  const corner = new THREE.Vector3();
  for (let i = 0; i < cards; i++) {
    const clump = clumps[i % clumps.length];
    dir.set(random() - 0.5, random() - 0.42, random() - 0.5).normalize();
    const depth = 0.35 + random() * 0.8;
    centre.copy(clump.at).addScaledVector(dir, clump.radius * depth);
    spin
      .set(random() - 0.5, random() - 0.5, random() - 0.5, random() - 0.5)
      .normalize();
    const size = card * (0.7 + random() * 0.6);
    const shade = dir.clone().multiplyScalar(0.8).addScaledVector(centre, 1.2);
    shade.y += 0.2;
    shade.normalize();
    const outward = Math.min(1, centre.length() / 0.42);
    const open = (0.3 + 0.7 * outward) * (0.55 + 0.45 * Math.min(1, depth)) * (0.8 + 0.3 * dir.y);
    const warm = 0.94 + random() * 0.14;
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      corner.set((u - 0.5) * size, (v - 0.5) * size, 0).applyQuaternion(spin).add(centre);
      position.push(corner.x, corner.y, corner.z);
      normal.push(shade.x, shade.y, shade.z);
      colour.push(open * warm, open, open * 0.92);
      uv.push(u, v);
    }
    const n = i * 4;
    index.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colour, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  return geometry;
}

/** A leaning, tapering trunk that forks into the crown, inside a unit cube. */
export function trunkGeometry(seed: number, sides: number) {
  const random = seeded(seed);
  const up = new THREE.Vector3(0, 1, 0);
  const limb = (from: THREE.Vector3, to: THREE.Vector3, thick: number, thin: number) => {
    const along = to.clone().sub(from);
    const piece = new THREE.CylinderGeometry(thin, thick, along.length(), sides, 1, true);
    piece.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, along.clone().normalize()));
    const middle = from.clone().add(to).multiplyScalar(0.5);
    return piece.translate(middle.x, middle.y, middle.z);
  };
  const foot = new THREE.Vector3(0, -0.5, 0);
  const knee = new THREE.Vector3((random() - 0.5) * 0.05, -0.24, (random() - 0.5) * 0.05);
  const fork = new THREE.Vector3((random() - 0.5) * 0.09, 0, (random() - 0.5) * 0.09);
  const pieces = [limb(foot, knee, 0.034, 0.023), limb(knee, fork, 0.023, 0.018)];
  for (let i = 0; i < 6; i++) {
    const angle = i * 2.4 + random();
    const reach = 0.12 + random() * 0.16;
    const tip = new THREE.Vector3(Math.cos(angle) * reach, 0.2 + random() * 0.25, Math.sin(angle) * reach);
    pieces.push(limb(knee.clone().lerp(fork, 0.5 + random() * 0.5), tip, 0.013, 0.004));
  }
  const merged = mergeGeometries(pieces);
  pieces.forEach((piece) => piece.dispose());
  return merged;
}

/** A square of loose grass blades, one triangle each, standing on y = -0.5. */
export function turfGeometry(blades: number, seed: number) {
  const random = seeded(seed);
  const position: number[] = [];
  const normal: number[] = [];
  const colour: number[] = [];
  for (let i = 0; i < blades; i++) {
    const x = (random() - 0.5) * 1.1;
    const z = (random() - 0.5) * 1.1;
    const angle = random() * Math.PI;
    const w = 0.011;
    const tall = 0.35 + random() ** 2 * 0.65;
    const [cx, cz] = [Math.cos(angle) * w, Math.sin(angle) * w];
    position.push(
      x - cx, -0.5, z - cz,
      x + cx, -0.5, z + cz,
      x + (random() - 0.5) * 0.06, -0.5 + tall, z + (random() - 0.5) * 0.06,
    );
    const dry = random() ** 3;
    for (const light of [0.35, 0.35, 1.15]) {
      normal.push(0, 1, 0);
      colour.push(light * (0.85 + dry * 0.9), light * (0.95 + dry * 0.25), light * 0.8);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colour, 3));
  return geometry;
}
