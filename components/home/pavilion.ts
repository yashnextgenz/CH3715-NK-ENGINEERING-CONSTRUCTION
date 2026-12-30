import * as THREE from "three";
import { seeded } from "./buildMaterials";

/**
 * Shapes of the About section's pavilion. x runs along the long cantilever,
 * z towards the front, y up from the water. One unit is about 2.8 m.
 */

export type Finish =
  | "stone"
  | "charcoal"
  | "champagne"
  | "glass"
  | "lamp"
  | "leaf";
export type Part = { finish: Finish; geometry: THREE.BufferGeometry };
type Span = [from: number, to: number];
type Point = [number, number];

/** The centre line of a long thin box, whichever way it is turned. */
function axisOf(geometry: THREE.BufferGeometry) {
  // BoxGeometry lists its faces as +x, -x, +y, -y, +z, -z, six corners each.
  const points = geometry.getAttribute("position");
  const centres = Array.from({ length: 6 }, (_, face) => {
    const centre = new THREE.Vector3();
    const corner = new THREE.Vector3();
    for (let i = 0; i < 6; i++)
      centre.addScaledVector(corner.fromBufferAttribute(points, face * 6 + i), 1 / 6);
    return centre;
  });
  const pairs = [0, 2, 4].map((i) => [centres[i], centres[i + 1]]);
  return pairs.sort((a, b) => b[0].distanceTo(b[1]) - a[0].distanceTo(a[1]))[0];
}

export function createPavilion() {
  const parts: Part[] = [];
  /** Extra drawn lines, as pairs of points, for shapes without crisp edges. */
  const lines: THREE.Vector3[] = [];
  const add = (finish: Finish, geometry: THREE.BufferGeometry) => {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    if (flat !== geometry) geometry.dispose();
    parts.push({ finish, geometry: flat });
    return flat;
  };

  const box = (finish: Finish, x: Span, y: Span, z: Span) => {
    const part = add(
      finish,
      new THREE.BoxGeometry(x[1] - x[0], y[1] - y[0], z[1] - z[0]).translate(
        (x[0] + x[1]) / 2,
        (y[0] + y[1]) / 2,
        (z[0] + z[1]) / 2,
      ),
    );
    // Fins, rails and posts are drawn as one line, not twelve edges.
    const size = [x, y, z].map(([from, to]) => to - from);
    if (size.filter((length) => length < 0.15).length === 2) part.userData.slim = true;
    return part;
  };

  /** A side outline drawn in x and y, given depth along z. */
  const profile = (finish: Finish, outline: Point[], z: Span) =>
    add(
      finish,
      new THREE.ExtrudeGeometry(
        new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y))),
        { depth: z[1] - z[0], bevelEnabled: false },
      ).translate(0, 0, z[0]),
    );

  // Island: stone terrace floating above a recessed dark base.
  box("charcoal", [-5.7, 2.5], [-0.1, 0.12], [-2.3, 2.1]);
  box("stone", [-5.95, 2.75], [0.12, 0.3], [-2.55, 2.35]);
  box("lamp", [-5.72, 2.52], [0.09, 0.115], [2.1, 2.13]);
  box("stone", [-1.5, 0.5], [0.03, 0.17], [2.35, 2.75]);
  for (let i = 0; i < 5; i++) {
    const z = 2.98 + i * 0.52;
    box("stone", [-1.2 + (i % 2) * 0.16, 0.04 + (i % 2) * 0.16], [-0.05, 0.06], [z, z + 0.36]);
  }

  // Ground floor: dark core and a lit hall, set back under the cantilever.
  box("charcoal", [-3.2, -1.95], [0.3, 1.6], [-1.75, 1.15]);
  box("lamp", [-1.9, 0.95], [0.36, 1.56], [-0.95, -0.9]);
  box("glass", [-1.95, 1.15], [0.3, 1.6], [-1.5, 1.05]);
  box("charcoal", [1.15, 1.3], [0.3, 1.6], [-1.75, 0.35]);
  for (let i = 0; i <= 4; i++) {
    const x = -1.93 + i * 0.76;
    box("charcoal", [x, x + 0.035], [0.3, 1.6], [1.05, 1.09]);
  }

  // The long cantilever. Floor and roof thin out towards the tip.
  profile("stone", [[-3.4, 1.6], [1.2, 1.6], [5.35, 1.86], [5.35, 1.95], [-3.4, 1.95]], [-1.9, 1.9]);
  profile("stone", [[-3.4, 3.12], [5.6, 3.12], [5.6, 3.19], [1.2, 3.38], [-3.4, 3.38]], [-1.98, 1.98]);
  box("stone", [-3.4, -3.2], [1.95, 3.12], [-1.9, 1.9]);
  box("charcoal", [-3.2, -1.5], [1.95, 3.12], [-1.6, 1.6]);
  box("lamp", [-1.45, 3.7], [2, 3.08], [-0.33, -0.28]);
  box("glass", [-1.5, 4.95], [1.95, 3.12], [-1.55, 1.5]);
  box("lamp", [-1.4, 5.2], [3.095, 3.118], [1.6, 1.63]);
  for (let i = 0; i < 26; i++) {
    const x = -1.45 + i * 0.105;
    box("champagne", [x, x + 0.028], [1.95, 3.12], [1.66, 1.8]);
  }
  for (let i = 0; i < 30; i++) {
    const x = -1.4 + i * 0.21;
    box("champagne", [x, x + 0.035], [1.95, 3.12], [-1.8, -1.68]);
  }
  for (let i = 0; i < 5; i++) {
    const x = 1.5 + i * 0.85;
    box("charcoal", [x, x + 0.03], [1.95, 3.12], [1.5, 1.54]);
  }
  // Balcony rail at the tip.
  box("champagne", [5.24, 5.27], [2.3, 2.33], [-1.82, 1.82]);
  for (let i = 0; i < 9; i++) {
    const z = -1.82 + i * 0.452;
    box("champagne", [5.245, 5.265], [1.95, 2.3], [z, z + 0.02]);
  }

  // Upper gallery, turned across the cantilever and reaching forward.
  const upper = parts.length;
  box("charcoal", [-0.95, 0.95], [3.36, 3.52], [-1.7, 1.6]);
  box("lamp", [-0.97, 0.97], [3.485, 3.51], [1.6, 1.62]);
  profile("stone", [[-1.25, 3.52], [1.25, 3.52], [1.25, 3.68], [-1.25, 3.68]], [-2.2, 3.25]);
  profile("stone", [[-1.25, 4.74], [1.25, 4.74], [1.25, 4.9], [-1.25, 4.9]], [-2.2, 3.45]);
  box("stone", [-1.25, -1.1], [3.68, 4.74], [-2.2, 3.25]);
  box("stone", [1.1, 1.25], [3.68, 4.74], [-2.2, 0.9]);
  box("charcoal", [-1.1, 1.1], [3.68, 4.74], [-1.95, -1.8]);
  box("lamp", [-1.08, 1.08], [3.72, 4.7], [0.55, 0.6]);
  box("glass", [-1.1, 1.12], [3.68, 4.74], [-1.8, 2.8]);
  for (let i = 0; i < 8; i++) {
    const z = 0.98 + i * 0.235;
    box("champagne", [1.17, 1.25], [3.68, 4.74], [z, z + 0.03]);
  }
  for (let i = 1; i < 3; i++) {
    const x = -1.1 + i * 0.74;
    box("charcoal", [x, x + 0.03], [3.68, 4.74], [2.8, 2.84]);
  }
  const twist = new THREE.Matrix4()
    .makeTranslation(-1.35, 0, 0)
    .multiply(new THREE.Matrix4().makeRotationY(-0.2));
  parts.slice(upper).forEach(({ geometry }) => geometry.applyMatrix4(twist));

  // Blade wall that ties the floors together, and roof lights.
  box("charcoal", [-3.68, -3.42], [0.3, 5.45], [-1.35, 0.1]);
  box("lamp", [-3.415, -3.4], [3.42, 5.3], [-0.66, -0.62]);
  box("charcoal", [1.75, 2.75], [3.25, 3.46], [-0.75, 0.15]);
  box("lamp", [1.82, 2.68], [3.46, 3.475], [-0.68, 0.08]);

  // Courtyard canopy with a round opening for the tree.
  const canopy = new THREE.Shape([
    new THREE.Vector2(-6.1, -2.3),
    new THREE.Vector2(-3.68, -2.3),
    new THREE.Vector2(-3.68, 2.3),
    new THREE.Vector2(-6.1, 2.3),
  ]);
  canopy.holes.push(new THREE.Path().absarc(-4.85, -0.35, 0.82, 0, Math.PI * 2, true));
  add(
    "stone",
    new THREE.ExtrudeGeometry(canopy, { depth: 0.13, bevelEnabled: false, curveSegments: 40 })
      .rotateX(-Math.PI / 2)
      .translate(0, 2.18, 0),
  );
  for (const x of [-5.95, -5.0])
    for (const z of [-2.1, 2.05])
      box("champagne", [x, x + 0.05], [0.3, 2.18], [z, z + 0.05]);
  box("charcoal", [-5.5, -4.2], [0.3, 0.44], [-0.3, 1]);

  // Open stair behind the hall.
  for (let i = 0; i < 11; i++) {
    const x = 2.3 - i * 0.21;
    const y = 0.42 + i * 0.14;
    box("stone", [x, x + 0.25], [y, y + 0.05], [-2.45, -1.95]);
  }

  // Tree, grown by repeated branching. Lines trace its limbs.
  const random = seeded(23);
  const leaf = new THREE.PlaneGeometry(0.085, 0.13);
  const up = new THREE.Vector3(0, 1, 0);
  const grow = (from: THREE.Vector3, along: THREE.Vector3, length: number, radius: number, depth: number) => {
    const to = from.clone().addScaledVector(along, length);
    const turn = new THREE.Quaternion().setFromUnitVectors(up, along);
    add(
      "charcoal",
      new THREE.CylinderGeometry(radius * 0.7, radius, length, 6, 1)
        .applyQuaternion(turn)
        .translate(...from.clone().lerp(to, 0.5).toArray()),
    ).userData.smooth = true;
    lines.push(from, to);
    if (depth < 2)
      for (let i = 0; i < 34; i++) {
        const blade = leaf
          .clone()
          .rotateX(random() * 6.3)
          .rotateY(random() * 6.3)
          .translate(
            to.x + (random() + random() - 1) * 0.42,
            to.y + (random() + random() - 0.9) * 0.3,
            to.z + (random() + random() - 1) * 0.42,
          );
        add("leaf", blade).userData.smooth = true;
      }
    if (depth === 0) return;
    const count = depth > 2 ? 3 : 2;
    const spin = random() * 6.3;
    for (let i = 0; i < count; i++) {
      const around = spin + (i / count) * Math.PI * 2;
      const lean = 0.42 + random() * 0.3;
      const next = new THREE.Vector3(Math.cos(around) * lean, 0.8, Math.sin(around) * lean)
        .addScaledVector(along, 0.5)
        .normalize();
      grow(to, next, length * (0.66 + random() * 0.14), radius * 0.62, depth - 1);
    }
  };
  grow(new THREE.Vector3(-4.85, 0.42, 0.35), new THREE.Vector3(0.06, 1, -0.02).normalize(), 1.35, 0.075, 4);
  leaf.dispose();

  for (const { geometry } of parts) {
    if (!geometry.userData.slim) continue;
    geometry.userData.smooth = true;
    lines.push(...axisOf(geometry));
  }

  // People, for scale.
  for (const [x, y, z] of [
    [-0.65, 0.3, 1.75],
    [-0.45, 0.3, 1.85],
    [4.98, 1.95, 0.7],
    [-4.4, 0.3, 1.6],
  ]) {
    add("charcoal", new THREE.CapsuleGeometry(0.062, 0.34, 3, 8).translate(x, y + 0.24, z)).userData.smooth = true;
    add("charcoal", new THREE.SphereGeometry(0.045, 8, 6).translate(x, y + 0.53, z)).userData.smooth = true;
  }

  return { parts, lines };
}
