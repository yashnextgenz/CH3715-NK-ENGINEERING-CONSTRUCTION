import * as THREE from "three";
import { createFilm } from "./buildFilm";
import { crownGeometry, leafTexture, trunkGeometry, turfGeometry } from "./buildFoliage";
import {
  HAZE,
  createUniforms,
  noiseTexture,
  seeded,
  skyColour,
  skyMaterial,
  surfaceMaterial,
  type Surface,
} from "./buildMaterials";
import { logoLetters, logoRoof, logoSize } from "@/lib/logoPaths";

/**
 * The hero's 3D site: a public building that goes from drawing to completion.
 * Every solid is an instance with a time window on the 0–1 scroll progress, so
 * the build runs forwards and backwards with the page. One unit is about 1.7 m.
 *
 * While the page moves, frames are drawn once with a single sun shadow. When it
 * rests, frames with varied sun and sky light are averaged into the picture,
 * which gives soft shadows, shaded corners, smooth edges and a shallow depth of
 * field, then drawing stops. buildFilm adds the glow, grade and grain.
 */

type Mode = "grow" | "drop" | "extend";
type Part = {
  x: number;
  y: number; // base
  z: number;
  w: number;
  h: number;
  d: number;
  start: number;
  end: number;
  mode: Mode;
  leave?: [number, number];
  turn?: number;
  tint?: number;
};

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ramp = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => 1 - (1 - t) ** 3;
const smooth = (t: number) => t * t * (3 - 2 * t);

const BAY = 2.4;
const FLOOR = 2;
const PLINTH = 0.5;
const FLOORS = 4;
const TOP = PLINTH + FLOORS * FLOOR;
const COLS_X = Array.from({ length: 7 }, (_, i) => (i - 3) * BAY);
const COLS_Z = [-3.6, -1.2, 1.2, 3.6];

const SIGN = { w: 3.3, h: 2.7, y: 7.05 };

/** White signboard face with the NK mark, drawn from the logo's own paths. */
function signTexture() {
  const face = document.createElement("canvas");
  face.width = 1024;
  face.height = Math.round((1024 * SIGN.h) / SIGN.w);
  const ctx = face.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, face.width, face.height);
  const scale = (face.height * 0.8) / logoSize.height;
  ctx.translate(
    (face.width - logoSize.width * scale) / 2,
    (face.height - logoSize.height * scale) / 2,
  );
  ctx.scale(scale, scale);
  ctx.fillStyle = "#0f2466";
  logoLetters.forEach((d) => ctx.fill(new Path2D(d)));
  ctx.fillStyle = "#ff7a1a";
  logoRoof.forEach((d) => ctx.fill(new Path2D(d)));
  const texture = new THREE.CanvasTexture(face);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export type BuildScene = {
  /** Resolves once shaders are compiled and the first frame can be drawn. */
  ready: Promise<void>;
  setProgress: (progress: number) => void;
  drag: (dx: number, dy: number) => void;
  setActive: (active: boolean) => void;
  dispose: () => void;
};

/** Lets the browser handle scrolling and clicks between set-up steps. */
const breathe = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

export async function createBuildScene(
  canvas: HTMLCanvasElement,
  options: { progress: number; still: boolean },
): Promise<BuildScene> {
  const small = window.matchMedia("(max-width: 1023px)").matches;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false, // smoothed in the off-screen picture instead
    powerPreference: "high-performance",
  });
  const fullRatio = Math.min(window.devicePixelRatio, 1.5);
  let pixelRatio = fullRatio; // lowered while moving on slow devices
  renderer.setPixelRatio(pixelRatio);
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  await breathe();

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog("#ffffff", 100, 300);
  const camera = new THREE.PerspectiveCamera(27, 1, 6, 700);

  const noise = noiseTexture();
  await breathe();
  const uniforms = createUniforms(noise);
  const skyMat = skyMaterial(uniforms);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 32), skyMat);
  sky.renderOrder = -1;
  sky.frustumCulled = false;
  scene.add(sky);

  // One light plays the sun, and the sky while the resting picture is refined.
  const light = new THREE.DirectionalLight("#ffffff", 3);
  light.target.position.set(0, 3, 1);
  light.castShadow = true;
  light.shadow.mapSize.setScalar(small ? 1024 : 2048);
  light.shadow.normalBias = 0.035;
  light.shadow.bias = -0.0005;
  Object.assign(light.shadow.camera, {
    left: -22, right: 22, top: 20, bottom: -20, near: 4, far: 95,
  });
  scene.add(light, light.target);

  const surface = (
    kind: Surface,
    color: string,
    extra: THREE.MeshStandardMaterialParameters = {},
  ) => surfaceMaterial(kind, uniforms, { color, ...extra });
  const leaves = leafTexture();
  await breathe();
  const leaf = new THREE.MeshStandardMaterial({
    map: leaves,
    alphaTest: 0.4,
    side: THREE.DoubleSide,
    vertexColors: true,
    roughness: 0.7,
    envMapIntensity: 0.7,
  });
  const turf = new THREE.MeshStandardMaterial({
    color: "#6d7a38",
    side: THREE.DoubleSide,
    vertexColors: true,
    roughness: 0.85,
    envMapIntensity: 0.7,
  });
  // Keep the outward normals on both faces, and let sunlight glow through.
  for (const each of [leaf, turf])
    each.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWorld;")
        .replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nvWorld = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;",
        );
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWorld;")
        .replace(
          "#include <normal_fragment_begin>",
          "float faceDirection = 1.0;\nvec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;",
        )
        .replace(
          "#include <lights_fragment_end>",
          /* glsl */ `#include <lights_fragment_end>
          float through = max(dot(-normal, directionalLights[0].direction), 0.0);
          reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.2, 1.1, 0.4) * directionalLights[0].color * RECIPROCAL_PI * through * 0.4;`,
        )
        .replace("#include <fog_fragment>", HAZE);
    };
  const mat = {
    ground: surface("ground", "#ffffff"),
    soil: surface("soil", "#7d6246"),
    concrete: surface("concrete", "#98948b", { roughness: 0.88 }),
    brick: surface("brick", "#8c4630"),
    wall: surface("plaster", "#ddd6c8", { roughness: 0.8 }),
    trim: surface("plaster", "#a39d92", { roughness: 0.8 }),
    accent: surface("plaster", "#b9471a", { roughness: 0.5 }),
    glass: surface("glass", "#56656c", { roughness: 0.05, metalness: 0.7 }),
    lit: surface("room", "#181818", {
      roughness: 0.06,
      emissive: "#ffb766",
      emissiveIntensity: 0,
    }),
    frame: surface("plain", "#2c3136", { roughness: 0.45, metalness: 0.5 }),
    steel: surface("plain", "#9aa0a4", { roughness: 0.4, metalness: 0.75 }),
    rebar: surface("plain", "#5d3a28", { roughness: 0.8, metalness: 0.3 }),
    plank: surface("soil", "#86704f"),
    crane: surface("plain", "#b87a24", { roughness: 0.55 }),
    tank: surface("plain", "#1c1e20", { roughness: 0.55 }),
    road: surface("asphalt", "#48484a", { roughness: 0.85 }),
    paint: surface("asphalt", "#d8d5ca"),
    paving: surface("paving", "#b8ab98"),
    lawn: surface("grass", "#4d5a28"),
    bark: surface("soil", "#6b5a49"),
    leaf,
    turf,
  };
  type Mat = keyof typeof mat;

  const box = new THREE.BoxGeometry(1, 1, 1);
  const cylinder = new THREE.CylinderGeometry(0.5, 0.5, 1, 20);
  const crowns = [3, 14, 29].map((seed) => crownGeometry(small ? 300 : 560, 0.19, seed));
  const farCrowns = [8, 19].map((seed) => crownGeometry(100, 0.32, seed));
  const hedge = crownGeometry(110, 0.3, 41, 9);
  const trunks = [4, 23].map((seed) => trunkGeometry(seed, 7));
  const farTrunk = trunkGeometry(9, 4);
  const lawnTurf = turfGeometry(small ? 260 : 420, 6);
  const heap = new THREE.ConeGeometry(0.5, 1, 24, 6);
  {
    // Slumped sand and gravel rather than a clean cone.
    const at = heap.attributes.position;
    const random = seeded(21);
    for (let i = 0; i < at.count; i++) {
      const wobble = 0.86 + random() * 0.24;
      at.setXYZ(i, at.getX(i) * wobble, at.getY(i), at.getZ(i) * wobble);
    }
    heap.computeVertexNormals();
  }
  await breathe();
  const parts = new Map<string, { geo: THREE.BufferGeometry; mat: Mat; list: Part[] }>();

  function add(
    m: Mat,
    [x, y, z]: [number, number, number],
    [w, h, d]: [number, number, number],
    [start, end]: [number, number],
    mode: Mode = "grow",
    extra: Pick<Part, "leave" | "turn" | "tint"> & { geo?: THREE.BufferGeometry } = {},
  ) {
    const geo = extra.geo ?? box;
    const key = `${m}-${geo.uuid}`;
    if (!parts.has(key)) parts.set(key, { geo, mat: m, list: [] });
    parts
      .get(key)!
      .list.push({ x, y, z, w, h, d, start, end, mode, ...extra });
  }

  /* Drawing: edges of the main members, traced upwards when the page loads. */
  const segments: number[][] = [];
  function outline(x: number, y: number, z: number, w: number, h: number, d: number) {
    const [a, b, c, e] = [x - w / 2, x + w / 2, z - d / 2, z + d / 2];
    for (const level of [y, y + h])
      segments.push(
        [a, level, c, b, level, c], [b, level, c, b, level, e],
        [b, level, e, a, level, e], [a, level, e, a, level, c],
      );
    for (const [px, pz] of [[a, c], [b, c], [b, e], [a, e]])
      segments.push([px, y, pz, px, y + h, pz]);
  }

  /* Ground to the horizon, with a pit left open for the footings. */
  const always: [number, number] = [-2, -1];
  add("ground", [0, -2, 152.15], [600, 2, 295.7], always);
  add("ground", [0, -2, -152.15], [600, 2, 295.7], always);
  for (const s of [-1, 1])
    add("ground", [s * 154.1, -2, 0], [291.8, 2, 8.6], always);
  add("soil", [0, -2, 0], [16.4, 0.4, 8.6], always);
  outline(0, 0, 0, 16.4, 0.001, 8.6);

  /* Foundation */
  for (const [i, x] of COLS_X.entries())
    for (const [j, z] of COLS_Z.entries()) {
      const t = 0.12 + i * 0.008 + j * 0.004;
      add("concrete", [x, -1.6, z], [1.5, 0.35, 1.5], [t, t + 0.04]);
      add("concrete", [x, -1.25, z], [0.6, 1.4, 0.6], [t + 0.035, t + 0.08]);
    }
  for (const z of COLS_Z)
    add("concrete", [0, 0.02, z], [14.9, 0.2, 0.34], [0.22, 0.26], "extend");
  add("concrete", [0, 0.1, 0], [15.4, PLINTH - 0.1, 8.2], [0.26, 0.3]);
  add("concrete", [0, 0, 5.6], [9.2, PLINTH, 3], [0.27, 0.31]);
  outline(0, 0, 0, 15.4, PLINTH, 8.2);
  outline(0, 0, 5.6, 9.2, PLINTH, 3);
  for (let s = 0; s < 3; s++)
    add("paving", [0, 0, 7.28 + s * 0.34], [6.4, PLINTH - 0.13 * (s + 1), 0.36], [0.76, 0.79]);

  /* Site materials: brick stacks, sand and gravel, cleared before completion. */
  const cleared: [number, number] = [0.75, 0.79];
  for (let i = 0; i < 6; i++)
    add("brick", [-11.4 + (i % 3) * 1.25, 0, 6.3 + Math.floor(i / 3) * 1.5],
      [1, 0.75 + ((i * 7) % 3) * 0.2, 0.62], [0.15 + i * 0.008, 0.18 + i * 0.008], "grow", { leave: cleared });
  add("soil", [11.2, 0, 6.4], [4.2, 1.35, 3.6], [0.13, 0.19], "grow", { geo: heap, leave: cleared });
  add("concrete", [8.4, 0, 8.6], [3, 0.85, 2.7], [0.16, 0.21], "grow", { geo: heap, leave: cleared });
  add("soil", [-11.5, 0, -1.5], [4.8, 1.7, 7], [0.05, 0.12], "grow", { geo: heap, leave: [0.225, 0.265] });

  /* Structure */
  for (let f = 0; f < FLOORS; f++) {
    const y = PLINTH + f * FLOOR;
    const t = 0.3 + f * 0.065;
    for (const [i, x] of COLS_X.entries())
      for (const z of COLS_Z) {
        const s = t + i * 0.003;
        add("concrete", [x, y, z], [0.36, FLOOR - 0.2, 0.36], [s, s + 0.035]);
        // Starter bars stand above each column until the next lift is cast.
        for (const [bx, bz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]])
          add("rebar", [x + bx * 0.12, y + 0.2, z + bz * 0.12], [0.03, FLOOR + 0.45, 0.03],
            [s - 0.03, s], "grow", { leave: [0.565, 0.58] });
        if (Math.abs(z) > 3) outline(x, y, z, 0.36, FLOOR, 0.36);
      }
    for (let k = 0; k < 3; k++)
      add("concrete", [(k - 1) * 4.96, y + FLOOR - 0.2, 0], [4.96, 0.2, 7.9],
        [t + 0.035 + k * 0.01, t + 0.065 + k * 0.01], "drop");
    outline(0, y + FLOOR - 0.2, 0, 14.88, 0.2, 7.9);
  }

  /* Porch */
  for (const x of [-3.6, -1.3, 1.3, 3.6]) {
    add("wall", [x, PLINTH, 6.6], [0.52, 3.9, 0.52], [0.5, 0.56], "grow", { geo: cylinder });
    outline(x, PLINTH, 6.6, 0.4, 3.9, 0.4);
  }
  add("wall", [0, PLINTH + 3.9, 5.5], [8.8, 0.42, 3.2], [0.56, 0.61], "drop");
  add("accent", [0, PLINTH + 3.98, 7.13], [8.8, 0.26, 0.08], [0.62, 0.65], "extend");
  outline(0, PLINTH + 3.9, 5.5, 8.8, 0.42, 3.2);

  /* Envelope: walls, glazing and the sunshade over every window. */
  let pane = 0;
  function bay(x: number, z: number, along: "x" | "z", side: number, f: number, t: number) {
    const y = PLINTH + f * FLOOR;
    const across = (n: number, depth: number): [number, number, number] =>
      along === "x" ? [n, 0, depth] : [depth, 0, n];
    const put = (m: Mat, base: number, h: number, width: number, depth: number, out: number, delay: number, mode: Mode) => {
      const [w, , d] = across(width, depth);
      add(m, [along === "x" ? x : x + side * out, y + base, along === "x" ? z + side * out : z],
        [w, h, d], [t + delay, t + delay + 0.04], mode);
    };
    // Brick infill first, then the plaster coat over it.
    put("brick", 0, 0.62, BAY - 0.3, 0.2, 0.05, -0.03, "grow");
    put("brick", 1.62, 0.2, BAY - 0.3, 0.2, 0.05, -0.022, "grow");
    put("wall", 0, 0.62, BAY, 0.2, 0.16, 0.012, "grow");
    // A fixed scatter of rooms with the lights on.
    put((pane++ * 7) % 11 < 4 ? "lit" : "glass", 0.62, 1, BAY - 0.5, 0.08, 0.1, 0.014, "grow");
    put("wall", 1.62, 0.38, BAY, 0.2, 0.16, 0.024, "grow");
    put("frame", 0.62, 1, 0.06, 0.12, 0.12, 0.018, "grow");
    put("frame", 1.18, 0.05, BAY - 0.5, 0.12, 0.12, 0.018, "grow");
    put("trim", 0.58, 0.06, BAY - 0.3, 0.34, 0.2, 0.026, "grow");
    put("trim", 1.6, 0.09, BAY - 0.3, 0.55, 0.42, 0.03, "grow");
  }
  for (let f = 0; f < FLOORS; f++) {
    const t = 0.565 + f * 0.04;
    for (let b = 0; b < 6; b++) {
      const x = (b - 2.5) * BAY;
      bay(x, -3.6, "x", -1, f, t + b * 0.004);
      if (b === 2 || b === 3) continue;
      bay(x, 3.6, "x", 1, f, t + b * 0.004);
    }
    for (let b = 0; b < 3; b++) {
      bay(-7.2, (b - 1) * BAY, "z", -1, f, t + b * 0.004);
      bay(7.2, (b - 1) * BAY, "z", 1, f, t + 0.012 + b * 0.004);
    }
    for (const x of COLS_X) {
      if (x === 0) continue;
      const pos = PLINTH + f * FLOOR;
      add("wall", [x, pos, 3.86], [0.34, FLOOR, 0.3], [t + 0.01, t + 0.05]);
      add("wall", [x, pos, -3.86], [0.34, FLOOR, 0.3], [t + 0.01, t + 0.05]);
    }
    for (const z of COLS_Z)
      for (const s of [-1, 1])
        add("wall", [s * 7.46, PLINTH + f * FLOOR, z], [0.3, FLOOR, 0.34], [t + 0.01, t + 0.05]);
  }
  // Glazed entrance bay with orange fins, rising into a taller front panel.
  add("lit", [0, PLINTH, 3.96], [4.5, 2.2, 0.06], [0.6, 0.64]);
  add("glass", [0, PLINTH + 2.2, 3.96], [4.5, FLOORS * FLOOR - 2.2, 0.06], [0.62, 0.72]);
  for (let i = 0; i < 7; i++)
    add("frame", [(i - 3) * 0.75, PLINTH, 4], [0.06, FLOORS * FLOOR, 0.1], [0.61, 0.7]);
  for (let i = 1; i < 8; i++)
    add("frame", [0, PLINTH + i * 1.1, 4], [4.5, 0.06, 0.1], [0.61 + i * 0.012, 0.64 + i * 0.012], "extend");
  for (let i = 0; i < 7; i++) {
    const t = 0.67 + i * 0.006;
    add("accent", [(i - 3) * 0.66, PLINTH + 4.3, 4.2], [0.13, 4.35, 0.36], [t, t + 0.04]);
  }
  add("wall", [0, TOP, 3.75], [5.2, 1.25, 0.55], [0.7, 0.745]);
  outline(0, TOP, 3.75, 5.2, 1.25, 0.55);
  add("wall", [0, TOP, 3.72], [15.2, 0.55, 0.24], [0.69, 0.73]);
  add("wall", [0, TOP, -3.72], [15.2, 0.55, 0.24], [0.69, 0.73]);
  for (const s of [-1, 1])
    add("wall", [s * 7.48, TOP, 0], [0.24, 0.55, 7.5], [0.69, 0.73]);
  add("wall", [-3.8, TOP, -1.2], [2.9, 1.2, 2.5], [0.7, 0.74]);
  add("tank", [4.2, TOP + 0.3, -1.4], [1.5, 1.2, 1.5], [0.74, 0.78], "drop", { geo: cylinder });
  outline(0, TOP, 0, 15.2, 0.55, 7.7);

  /* Scaffold on the wings, up with the frame and away before completion. */
  const strike: [number, number] = [0.74, 0.8];
  for (let f = 0; f < FLOORS; f++) {
    const y = 0.1 + f * 2.05;
    const span: [number, number] = [0.37 + f * 0.065, 0.41 + f * 0.065];
    for (const s of [-1, 1]) {
      for (const x of [4.9, 6.2, 7.5])
        for (const z of [4.7, 5.4])
          add("steel", [s * x, y, z], [0.07, 2.05, 0.07], span, "grow", { leave: strike });
      add("plank", [s * 6.2, y + 1.9, 5.05], [2.8, 0.07, 0.8], span, "extend", { leave: strike });
      add("steel", [s * 6.2, y + 2.4, 5.4], [2.7, 0.05, 0.05], span, "extend", { leave: strike });
    }
  }

  /* Completion: road, paving, lawns, planting and lamps. */
  add("road", [0, 0, 12.2], [44, 0.06, 4.4], [0.78, 0.85], "extend");
  for (const s of [-1, 1])
    add("road", [s * 160, 0, 12.2], [276, 0.06, 4.4], s < 0 ? [0.77, 0.782] : [0.848, 0.86], "extend");
  for (let i = 0; i < 34; i++)
    add("paint", [(i - 16.5) * 3.2, 0.06, 12.2], [1.4, 0.012, 0.11], [0.845, 0.865]);
  add("paving", [0, 0, 9.05], [4.4, 0.09, 2], [0.8, 0.85]);
  for (const z of [9.85, 14.55])
    add("trim", [0, 0, z], [120, 0.16, 0.24], [0.79, 0.85], "extend");
  add("paving", [0, 0, 0.6], [17.4, 0.08, 10.4], [0.79, 0.84]);
  for (const s of [-1, 1]) {
    add("lawn", [s * 8.7, 0, 7.9], [13, 0.1, 3.5], [0.81, 0.87], "extend");
    add("lawn", [s * 12, 0, -0.95], [6.6, 0.1, 14.3], [0.82, 0.88], "extend");
  }
  add("lawn", [0, 0, -6.4], [17.4, 0.1, 3.6], [0.82, 0.88], "extend");

  add("lawn", [0, 0, 22.4], [130, 0.1, 15.5], [0.82, 0.88], "extend");

  /* Services on the outside walls: rainwater pipes and air conditioners. */
  for (const x of [-7.05, 7.05]) add("trim", [x, 0.1, 4.08], [0.1, TOP + 0.2, 0.1], [0.73, 0.77], "grow", { geo: cylinder });
  for (const z of [-2.4, 2.4]) add("trim", [7.68, 0.1, z + 1.2], [0.1, TOP + 0.2, 0.1], [0.73, 0.77], "grow", { geo: cylinder });
  for (const [f, z] of [[1, 0.5], [2, -1.9], [3, 2.1]]) {
    add("steel", [7.75, PLINTH + f * FLOOR + 0.08, z], [0.3, 0.42, 0.62], [0.75, 0.78]);
    add("tank", [7.91, PLINTH + f * FLOOR + 0.13, z - 0.08], [0.02, 0.32, 0.36], [0.75, 0.78]);
  }
  for (let i = 0; i < 2; i++)
    add("steel", [2.2 + i * 0.95, TOP, -1.2], [0.7, 0.75, 0.6], [0.75, 0.79]);

  const random = seeded(77);
  function plant(x: number, z: number, height: number, t: number, distant = false) {
    const spread = height * (0.85 + random() * 0.3);
    const turn = random() * 6;
    const pick = Math.floor(random() * 6);
    const tint = 0.75 + random() * 0.45;
    add("bark", [x, 0, z], [height, height, height], [t, t + 0.04], "grow",
      { geo: distant ? farTrunk : trunks[pick % 2], turn });
    add("leaf", [x, height * 0.24, z], [spread, height * 0.84, spread], [t + 0.01, t + 0.05], "grow",
      { geo: distant ? farCrowns[pick % 2] : crowns[pick % 3], turn, tint });
  }
  for (const [i, [x, z]] of [[-14, 8.2], [-10.6, 8.4], [-7, 8], [7.4, 8], [11, 8.4], [14.2, 8], [-12.6, 3], [-12.2, -2.4], [12.6, 2.6], [12.4, -3], [-9, -7], [-2, -7.4], [5, -7.2], [10.4, -7]].entries())
    plant(x + random() - 0.5, z + (z > 7 ? 0 : random() - 0.5), 3.2 + random() * 1.7, 0.85 + i * 0.004);
  for (let i = 0; i < 60; i++) {
    const s = i % 2 ? 1 : -1;
    const low = 0.62 + random() * 0.14;
    add("leaf", [s * (3 + Math.floor(i / 2) * 0.42), -0.08, 9.35 + random() * 0.08], [0.98, low, 0.85],
      [0.86 + i * 0.0006, 0.89 + i * 0.0006], "grow", { geo: hedge, turn: random() * 6, tint: 0.62 + random() * 0.14 });
  }
  // Loose grass over the lawns that face the camera.
  function sow(x0: number, x1: number, z0: number, z1: number) {
    const [nx, nz] = [Math.round((x1 - x0) / 1.9), Math.max(1, Math.round((z1 - z0) / 1.9))];
    const [dx, dz] = [(x1 - x0) / nx, (z1 - z0) / nz];
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const t = 0.835 + (i / nx) * 0.04;
        add("turf", [x0 + (i + 0.5) * dx, 0.09, z0 + (j + 0.5) * dz], [dx, 0.13 + random() * 0.07, dz],
          [t, t + 0.03], "grow", { geo: lawnTurf, turn: Math.floor(random() * 2) * Math.PI, tint: 0.85 + random() * 0.3 });
      }
  }
  sow(small ? -14 : -30, small ? 14 : 24, 14.7, small ? 22 : 26);
  for (const s of [-1, 1]) sow(s * 8.7 - 6.4, s * 8.7 + 6.4, 6.2, 9.1);
  // Countryside beyond the site, appearing as the drawing becomes real.
  for (let i = 0; i < (small ? 70 : 130); i++) {
    const angle = -Math.PI * 0.05 + random() * Math.PI * 1.1;
    const reach = 26 + random() ** 1.4 * 150;
    plant(Math.cos(angle) * reach, -6 - Math.sin(angle) * reach, 2.6 + random() * 3.4, 0.05 + reach * 0.0003, true);
  }
  for (const x of [-13, -5.4, 5.4, 13]) {
    add("frame", [x, 0.1, 9.75], [0.08, 3.3, 0.08], [0.86, 0.9]);
    add("frame", [x, 3.36, 10.15], [0.08, 0.06, 0.9], [0.88, 0.905]);
    add("lit", [x, 3.32, 10.4], [0.16, 0.05, 0.42], [0.89, 0.91]);
  }

  // Ground surfaces and panes sit flush, so their shadows would never show.
  const flat = new Set<Mat>(["ground", "road", "paint", "paving", "lawn", "turf", "glass", "lit"]);
  const groups = [...parts.values()].map(({ geo, mat: name, list }) => {
    const mesh = new THREE.InstancedMesh(geo, mat[name], list.length);
    mesh.castShadow = !flat.has(name) && !farCrowns.includes(geo) && geo !== farTrunk;
    mesh.receiveShadow = true;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    if (name === "leaf" || name === "turf")
      list.forEach(({ tint = 1 }, i) =>
        mesh.setColorAt(i, new THREE.Color(tint * 1.05, tint, tint * 0.8)),
      );
    scene.add(mesh);
    return { mesh, list, drawn: new Float32Array(list.length).fill(-1) };
  });

  // NK signboard, fixed to the front of the orange fins.
  const signMap = signTexture();
  const signFace = new THREE.MeshStandardMaterial({
    roughness: 0.5,
    map: signMap,
    emissive: "#ffffff",
    emissiveMap: signMap,
    emissiveIntensity: 0,
  });
  const sign = new THREE.Mesh(box, [
    mat.wall, mat.wall, mat.wall, mat.wall, signFace, mat.wall,
  ]);
  sign.position.set(0, SIGN.y, 4.46);
  sign.castShadow = true;
  scene.add(sign);

  await breathe();

  // Level ground that is dug out, then backfilled around the footings.
  const fill = new THREE.Mesh(box, mat.ground);
  fill.receiveShadow = true;
  fill.scale.set(16.4, 1, 8.6);
  scene.add(fill);

  segments.sort((a, b) => a[1] + a[4] - (b[1] + b[4]));
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(segments.flat(), 3));
  const lineMat = new THREE.LineBasicMaterial({ color: new THREE.Color(2.2, 2.05, 1.8), transparent: true });
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  lines.frustumCulled = false;
  scene.add(lines);
  const vertexCount = segments.length * 2;

  /* Tower crane */
  const crane = new THREE.Group();
  crane.position.set(10.6, 0, -5.4);
  const jib = new THREE.Group();
  function bar(parent: THREE.Object3D, m: Mat, pos: number[], size: number[], tilt = 0) {
    const mesh = new THREE.Mesh(box, mat[m]);
    mesh.position.fromArray(pos);
    mesh.scale.fromArray(size);
    mesh.rotation.z = tilt;
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }
  const MAST = 12.6;
  for (const x of [-0.4, 0.4])
    for (const z of [-0.4, 0.4])
      bar(crane, "crane", [x, MAST / 2, z], [0.12, MAST, 0.12]);
  for (let i = 0; i < 12; i++)
    for (const z of [-0.4, 0.4])
      bar(crane, "crane", [0, 0.55 + i * 1.05, z], [1.25, 0.07, 0.07], i % 2 ? 0.8 : -0.8);
  jib.position.y = MAST;
  bar(jib, "trim", [-0.75, 0.55, 0.1], [0.8, 1, 0.9]);
  for (const z of [-0.3, 0.3]) bar(jib, "crane", [-4.3, 1.1, z], [15.6, 0.1, 0.1]);
  bar(jib, "crane", [-4.9, 1.75, 0], [12.6, 0.1, 0.1]);
  for (let i = 0; i < 12; i++)
    bar(jib, "crane", [-10.6 + i, 1.42, 0], [0.95, 0.06, 0.06], i % 2 ? 0.75 : -0.75);
  bar(jib, "crane", [0, 0.5, 0], [0.95, 1.2, 0.95]);
  bar(jib, "crane", [0, 2, 0], [0.16, 2.6, 0.16]);
  bar(jib, "concrete", [3, 0.8, 0], [1.2, 1.2, 0.9]);
  const trolley = new THREE.Group();
  const cable = bar(trolley, "steel", [0, 0, 0], [0.05, 1, 0.05]);
  const load = bar(trolley, "steel", [0, 0, 0], [2.4, 0.2, 0.3]);
  jib.add(trolley);
  crane.add(jib);
  scene.add(crane);

  await breathe();

  /* State: targets are set by the page, current values ease towards them. */
  const target = { p: options.progress, yaw: 0, pitch: 0 };
  const now = { p: options.progress, yaw: 0, pitch: 0 };
  let traced = options.still ? 1 : 0;
  let built = -1;
  let dirty = true;
  let frame = 0;
  let last = 0;
  let woken = true;
  let size = { w: 1, h: 1 };
  let moving = 0; // consecutive drawn frames
  let spent = 0; // milliseconds across them
  let idle = 0; // frames since anything changed
  let lean = false;
  let count = 0;
  const matrix = new THREE.Matrix4();
  const stretch = new THREE.Vector3();
  const sunColour = new THREE.Color();
  const tone = new THREE.Color();
  let gold = 0;
  let film = 1;

  /** The sun sinks and swings round to rake across the front of the building. */
  const sunAt = (time: number, out: THREE.Vector3) =>
    out.set(-0.68 - time * 0.16, 0.66 - time * 0.37, 0.5 - time * 0.1).normalize();

  const paperColour = new THREE.Color(0.02, 0.019, 0.018);

  /* Sky light and reflections, prepared once for three times of day. */
  const environments: THREE.WebGLRenderTarget[] = [];
  {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const dome = new THREE.Scene();
    const domeSky = new THREE.Mesh(sky.geometry, skyMat);
    domeSky.frustumCulled = false;
    dome.add(domeSky);
    skyMat.uniforms.uPaper.value = 0;
    for (const time of [0, 0.5, 1]) {
      uniforms.uGold.value = time;
      sunAt(time, uniforms.uSun.value);
      environments.push(pmrem.fromScene(dome, 0, 1, 500));
      await breathe();
    }
    pmrem.dispose();
  }
  function setEnvironment() {
    scene.environment = environments[Math.round(gold * 2)].texture;
  }

  const SUN = 5;
  const AMBIENT = 0.72;
  function lightAsSun(strength: number, blur = 0, spin = 0) {
    const sun = uniforms.uSun.value;
    light.position
      .copy(sun)
      .add(stretch.set(Math.cos(spin) * blur, 0, Math.sin(spin) * blur))
      .multiplyScalar(48)
      .add(light.target.position);
    light.color.copy(sunColour);
    light.intensity = SUN * strength;
  }
  /** Light from one patch of sky; many of these make up the whole dome. */
  function lightAsSky(height: number, spin: number, strength: number) {
    const flat = Math.sqrt(1 - height * height);
    light.position
      .set(Math.cos(spin) * flat, height, Math.sin(spin) * flat)
      .multiplyScalar(48)
      .add(light.target.position);
    skyColour(height, gold, light.color);
    light.intensity = Math.PI * 2 * strength;
  }

  function build(p: number) {
    for (const { mesh, list, drawn } of groups) {
      let changed = false;
      list.forEach((part, i) => {
        let k = ease(ramp(p, part.start, part.end));
        if (part.leave) k *= 1 - smooth(ramp(p, part.leave[0], part.leave[1]));
        // Most parts are waiting or finished at any moment: leave them alone.
        if (Math.fround(k) === drawn[i]) return;
        drawn[i] = k;
        changed = true;
        const s = Math.max(k, 1e-4);
        const shown = part.mode === "drop" ? Math.max(Math.min(1, k * 3), 1e-4) : 1;
        const w = (part.mode === "extend" ? part.w * s : part.w) * (k > 0 ? shown : 1e-4);
        const h = (part.mode === "grow" ? part.h * s : part.h) * (k > 0 ? 1 : 1e-4);
        const d = part.d * (k > 0 ? shown : 1e-4);
        const lift = part.mode === "drop" ? (1 - k) * 3.5 : 0;
        // Extending parts are laid from left to right.
        const x = part.mode === "extend" ? part.x - (part.w - w) / 2 : part.x;
        if (part.turn) matrix.makeRotationY(part.turn).scale(stretch.set(w, h, d));
        else matrix.makeScale(w, h, d);
        matrix.setPosition(x, part.y + h / 2 + lift, part.z);
        mesh.setMatrixAt(i, matrix);
      });
      if (changed) mesh.instanceMatrix.needsUpdate = true;
    }

    const dug = smooth(ramp(p, 0.04, 0.12)) * (1 - smooth(ramp(p, 0.225, 0.265)));
    const depth = 1.6 - dug * 1.59;
    fill.scale.y = depth;
    fill.position.y = -1.6 + depth / 2 - 0.004;

    lineMat.opacity = 0.95 - 0.84 * smooth(ramp(p, 0.1, 0.3));
    lineMat.opacity *= 1 - smooth(ramp(p, 0.34, 0.6));
    lines.visible = lineMat.opacity > 0.01;

    const up = smooth(ramp(p, 0.1, 0.24)) * (1 - smooth(ramp(p, 0.76, 0.86)));
    crane.visible = up > 0.01;
    // Jacked up from below the ground rather than stretched.
    crane.position.y = (up - 1) * 16;
    const lifting = ramp(p, 0.24, 0.76);
    jib.rotation.y = -0.45 + Math.sin(lifting * Math.PI * 5) * 0.42;
    trolley.position.set(-6.4 - Math.sin(lifting * Math.PI * 4) * 2.6, 1.05, 0);
    const reach = 1.4 + (Math.sin(lifting * Math.PI * 10) + 1) * 0.5;
    cable.scale.y = reach;
    cable.position.y = -reach / 2;
    load.position.y = -reach;

    const hung = ease(ramp(p, 0.75, 0.79));
    sign.visible = hung > 0.01;
    sign.scale.set(SIGN.w * Math.max(hung, 0.01), SIGN.h * Math.max(hung, 0.01), 0.18);

    // Drawing to real ground, then a working day that ends in golden light.
    uniforms.uReveal.value = ramp(p, 0.015, 0.13) ** 2 * 420 - 4;
    skyMat.uniforms.uPaper.value = 1 - smooth(ramp(p, 0.03, 0.11));
    uniforms.uDeck.value = PLINTH + ramp(p, 0.35, 0.56) * FLOORS * FLOOR;
    gold = smooth(ramp(p, 0.6, 0.97));
    uniforms.uGold.value = gold;
    const sun = uniforms.uSun.value;
    sunAt(gold, sun);
    sunColour.setRGB(1, 0.93 - gold * 0.27, 0.82 - gold * 0.42);
    const paper = skyMat.uniforms.uPaper.value;
    skyColour(0.02, gold, tone).lerp(paperColour, paper);
    (scene.fog as THREE.Fog).color.copy(tone);
    setEnvironment();
    mat.lit.emissiveIntensity = 0.12 + smooth(ramp(p, 0.74, 0.95)) * 4.2;
    signFace.emissiveIntensity = 0.03 + gold * 0.2;
    renderer.toneMappingExposure = 0.98 + gold * 0.24 - paper * 0.42;
    film = 1 - paper;
    lightAsSun(1);
    // Slower devices redraw shadows on alternate frames while moving.
    renderer.shadowMap.needsUpdate = !lean || count++ % 2 === 0 || p === target.p;
  }

  /** Trades resolution for smoothness when a run of frames is slow. */
  function adapt(elapsed: number) {
    spent += elapsed;
    if (++moving < 12) return;
    if (spent / moving > 18.5 && pixelRatio > 0.7) {
      pixelRatio = Math.max(0.7, pixelRatio * 0.82);
      lean = true;
    }
    moving = spent = 0;
  }

  function place(p: number, jx = 0, jy = 0, lensX = 0, lensY = 0) {
    const { w, h } = size;
    // Match the CSS breakpoint, which counts the scrollbar.
    // Phones held sideways frame the building beside the words, like a desktop.
    const wide = window.innerWidth >= 1024 || (h < 544 && w > h);
    const aspect = w / h;
    const t = smooth(p);
    const yaw = -0.62 + t * 1.12 + now.yaw;
    const pitch = Math.min(1.1, Math.max(0.035, 0.52 - t * 0.425 + now.pitch));
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const distance = Math.max(
      (wide ? 14.2 : 13) / (half * aspect * (wide ? 0.66 : 1.04)),
      10.6 / (half * (wide ? 0.98 : 0.6)),
    );
    // Haze begins just behind the building, however far back the camera stands.
    (scene.fog as THREE.Fog).near = distance + 7;
    camera.position.set(
      Math.sin(yaw) * Math.cos(pitch) * distance,
      3.9 + Math.sin(pitch) * distance,
      1.5 + Math.cos(yaw) * Math.cos(pitch) * distance,
    );
    camera.lookAt(0, 3.9, 1.5);
    if (lensX || lensY) {
      // Another point on the lens, still aimed at the building: anything much
      // nearer or further away falls softly out of focus.
      camera.translateX(lensX);
      camera.translateY(lensY);
      camera.lookAt(0, 3.9, 1.5);
    }
    sky.position.copy(camera.position);
    camera.aspect = aspect;
    // Slide the picture clear of the copy: right on wide screens, up on phones.
    camera.setViewOffset(w, h, (wide ? -w * 0.19 : 0) + jx, (wide ? h * 0.02 : h * 0.17) + jy, w, h);
  }

  /* Resting picture: a running average of many differently lit frames. */
  // Both paths draw off screen first, so they share one set of shaders.
  const canRefine = renderer.extensions.has("EXT_color_buffer_float") || renderer.extensions.has("EXT_color_buffer_half_float");
  const LENS = 0.17; // aperture radius
  const PASSES = small ? 72 : 112;
  const target16 = (samples = 0) =>
    new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples });
  const still = target16(4);
  const pass = target16();
  const total = target16();
  total.depthBuffer = false;
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  const flatCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadVertex = "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
  const addPass = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: { uMap: { value: pass.texture }, uShare: { value: 1 } },
    vertexShader: quadVertex,
    fragmentShader:
      "uniform sampler2D uMap; uniform float uShare; varying vec2 vUv; void main() { gl_FragColor = vec4(min(texture2D(uMap, vUv).rgb, vec3(6.0)), uShare); }",
  });
  const finish = createFilm(still.texture, total.texture);
  const develop = (mix: number) => finish.develop(drawQuad, still.width, still.height, mix, film);
  let refined = 0;
  let passes = PASSES;
  let refineTime = 0;

  function drawQuad(material: THREE.Material, to: THREE.WebGLRenderTarget | null) {
    quad.material = material;
    renderer.autoClear = false;
    renderer.setRenderTarget(to);
    renderer.render(quad, flatCamera);
    renderer.autoClear = true;
  }

  function refine() {
    if (refined === 0) {
      renderer.setPixelRatio(fullRatio);
      ratio = fullRatio;
      const w = Math.floor(size.w * fullRatio);
      const h = Math.floor(size.h * fullRatio);
      for (const each of [still, pass, total]) each.setSize(w, h);
      renderer.setRenderTarget(still);
      renderer.render(scene, camera);
      renderer.initRenderTarget(total);
    } else {
      // Low-discrepancy steps cover the pixel, the sun and the sky evenly.
      const n = refined - 1;
      const a = (n * 0.7548776662) % 1;
      const b = (n * 0.569840291) % 1;
      const lens = LENS * Math.sqrt((n * 0.7320508) % 1);
      const around = n * 2.3999632;
      place(now.p, a - 0.5, b - 0.5, Math.cos(around) * lens, Math.sin(around) * lens);
      uniforms.uShade.value = 0;
      scene.environmentIntensity = 0.24;
      const k = n >> 1;
      const spin = ((k * 0.7548776662) % 1) * Math.PI * 2;
      const height = (0.5 + k * 0.569840291) % 1;
      if (n % 2) lightAsSun(2, Math.sqrt(height) * 0.022, spin);
      else lightAsSky(0.03 + height * 0.97, spin, 2 * (AMBIENT - 0.24));
      renderer.shadowMap.needsUpdate = true;
      renderer.setRenderTarget(pass);
      renderer.render(scene, camera);
      addPass.uniforms.uShare.value = 1 / refined;
      drawQuad(addPass, total);
      uniforms.uShade.value = 1;
      scene.environmentIntensity = AMBIENT;
      lightAsSun(1);
      place(now.p);
    }
    develop(smooth(ramp(refined, 14, 52)));
    refined++;
    renderer.shadowMap.needsUpdate = true;
  }

  let ratio = 0; // sharpness the canvas is currently set to
  function drawMoving() {
    const w = Math.max(1, Math.floor(size.w * pixelRatio));
    const h = Math.max(1, Math.floor(size.h * pixelRatio));
    if (ratio !== pixelRatio) renderer.setPixelRatio((ratio = pixelRatio));
    if (still.width !== w || still.height !== h) still.setSize(w, h);
    renderer.setRenderTarget(still);
    renderer.render(scene, camera);
    develop(0);
  }

  function tick(time: number) {
    frame = requestAnimationFrame(tick);
    // The first frame after a rest has no useful interval to measure.
    const elapsed = woken ? 16 : time - last;
    woken = false;
    const dt = Math.min(0.1, elapsed / 1000 || 0.016);
    last = time;
    const follow = options.still ? 1 : 1 - Math.exp(-dt * 10);
    for (const key of Object.keys(target) as (keyof typeof target)[]) {
      const gap = target[key] - now[key];
      if (gap === 0) continue;
      now[key] = Math.abs(gap) < 0.0002 ? target[key] : now[key] + gap * follow;
      dirty = true;
    }
    if (traced < 1) {
      traced = Math.min(1, traced + dt / 1.4);
      lineGeo.setDrawRange(0, Math.floor((smooth(traced) * vertexCount) / 2) * 2);
      dirty = true;
    }
    if (!dirty) {
      moving = spent = 0;
      // At rest, settle into the refined picture and then stop drawing.
      if (++idle < 8) return;
      if (canRefine && refined <= passes) {
        // Slow graphics settle for half the passes, so the page is free sooner.
        refineTime = refined === 0 ? 0 : refineTime + elapsed;
        if (refined === 8 && refineTime / 8 > 45) passes = PASSES / 2;
        return refine();
      }
      // Finished: sleep until something moves, which saves battery.
      cancelAnimationFrame(frame);
      frame = 0;
      return;
    }
    idle = refined = 0;
    if (elapsed < 200) adapt(elapsed);
    dirty = false;
    if (now.p !== built) build((built = now.p));
    place(now.p);
    drawMoving();
  }

  let compiled = false;
  let active = false;
  let disposed = false;
  function run() {
    cancelAnimationFrame(frame);
    frame = 0;
    woken = true;
    if (compiled && active && !disposed) frame = requestAnimationFrame(tick);
  }
  /** Starts drawing again if the finished picture was resting. */
  function wake() {
    if (!frame) run();
  }
  // Compile in the background, so the first frame does not freeze the page.
  scene.environmentIntensity = AMBIENT;
  build(0.77);
  place(0.77);
  const quads = new THREE.Scene();
  quads.add(quad, ...[addPass, ...finish.materials].map((each) => new THREE.Mesh(quad.geometry, each)));
  quad.material = finish.show;
  renderer.setRenderTarget(null);
  const quadsReady = renderer.compileAsync(quads, flatCamera);
  await breathe();
  // One object at a time, so no single step holds up the page.
  const compiling: Promise<unknown>[] = [quadsReady];
  for (const object of [...scene.children]) {
    if (!("isMesh" in object || "isLineSegments" in object || object === crane)) continue;
    renderer.setRenderTarget(still);
    compiling.push(renderer.compileAsync(object, camera, scene));
    renderer.setRenderTarget(null);
    await breathe();
  }
  const ready = Promise.all(compiling).then(async () => {
    if (disposed) return;
    quads.remove(quad);
    await breathe();
    if (disposed) return;
    // Draw one unseen frame with every object present, so nothing has to be
    // set up on the graphics card in the middle of a scroll.
    drawMoving();
    await breathe();
    built = -1;
    compiled = true;
    run();
  });

  const resize = new ResizeObserver(() => {
    size = { w: canvas.clientWidth || 1, h: canvas.clientHeight || 1 };
    renderer.setSize(size.w, size.h, false);
    dirty = true;
    wake();
  });
  resize.observe(canvas);

  return {
    ready,
    setProgress(progress) {
      // Scrolling on hands the camera back after the visitor has turned it.
      if (progress !== target.p) {
        target.yaw *= 0.96;
        target.pitch *= 0.96;
      }
      target.p = clamp(progress);
      wake();
    },
    drag(dx, dy) {
      target.yaw -= dx * 0.006;
      target.pitch = Math.min(0.5, Math.max(-0.4, target.pitch + dy * 0.004));
      wake();
    },
    setActive(next) {
      active = next;
      run();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      groups.forEach(({ mesh }) => mesh.dispose());
      [box, cylinder, ...crowns, ...farCrowns, hedge, ...trunks, farTrunk, lawnTurf, heap, sky.geometry, quad.geometry, lineGeo].forEach((geo) => geo.dispose());
      [signMap, noise, leaves].forEach((map) => map.dispose());
      [still, pass, total, ...environments].forEach((map) => map.dispose());
      [...Object.values(mat), signFace, lineMat, skyMat, addPass].forEach((m) => m.dispose());
      finish.dispose();
      light.dispose();
      renderer.dispose();
    },
  };
}
