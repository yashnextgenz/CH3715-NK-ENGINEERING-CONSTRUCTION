import * as THREE from "three";

/** Repeatable random numbers, so the site looks the same on every visit. */
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Tiling noise. Red: broad mottling, green: fine grain, blue: speckle. */
export function noiseTexture() {
  const size = 256;
  const random = seeded(11);
  const field = (cells: number, octaves: number) => {
    const out = new Float32Array(size * size);
    let gain = 0.5;
    for (let o = 0; o < octaves; o++, cells *= 2, gain /= 2) {
      const grid = Float32Array.from({ length: cells * cells }, random);
      for (let y = 0; y < size; y++) {
        const gy = (y / size) * cells;
        const y0 = Math.floor(gy);
        const fy = (gy - y0) ** 2 * (3 - 2 * (gy - y0));
        const row = y0 * cells;
        const next = ((y0 + 1) % cells) * cells;
        for (let x = 0; x < size; x++) {
          const gx = (x / size) * cells;
          const x0 = Math.floor(gx);
          const fx = (gx - x0) ** 2 * (3 - 2 * (gx - x0));
          const x1 = (x0 + 1) % cells;
          const top = grid[row + x0] * (1 - fx) + grid[row + x1] * fx;
          const low = grid[next + x0] * (1 - fx) + grid[next + x1] * fx;
          out[y * size + x] += (top * (1 - fy) + low * fy) * gain;
        }
      }
    }
    return out;
  };
  const broad = field(4, 5);
  const fine = field(32, 3);
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    data[i * 4] = Math.min(255, Math.max(0, (broad[i] - 0.48) * 1.9 + 0.5) * 255);
    data[i * 4 + 1] = Math.min(255, Math.max(0, (fine[i] - 0.44) * 1.6 + 0.5) * 255);
    data[i * 4 + 2] = random() * 255;
    data[i * 4 + 3] = 255;
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/** Values shared by every surface, updated once per frame. */
export const createUniforms = (noise: THREE.Texture) => ({
  uNoise: { value: noise },
  /** Radius around the site where the drawing has become real ground. */
  uReveal: { value: 0 },
  /** Height of the highest slab, for shading the rooms below it. */
  uDeck: { value: 0 },
  /** 1 while moving; 0 when real sky shadows are being gathered. */
  uShade: { value: 1 },
  uGold: { value: 0 },
  uSun: { value: new THREE.Vector3(0, 1, 0) },
});
export type SharedUniforms = ReturnType<typeof createUniforms>;

/** Air between the camera and the land: thickest low down and far away. */
export const HAZE = /* glsl */ `{
  float air = 1.0 - exp(-max(vFogDepth - fogNear, 0.0) * 0.0062 * mix(1.0, 0.55, clamp(vWorld.y / 9.0, 0.0, 1.0)));
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, air);
}`;

const surfaces = {
  plain: "",
  // Panes are never perfectly flat; a slight tilt lets them catch the sky.
  glass: /* glsl */ `
    vec2 paneAt = floor(vec2(wuv.x / 1.2, (vWorld.y - 0.5) / 1.1));
    lean = vec3(sin(dot(paneAt, vec2(5.1, 9.7))) * 0.025, 0.16 + 0.03 * sin(dot(paneAt, vec2(7.3, 3.9))), 0.0) + (broad.r - 0.5) * 0.03;
    if (side.y < 0.5) {
      // Look through the pane into a room behind it: walls, floor, ceiling.
      bool gable = side.x > side.z;
      vec3 look = normalize(vWorld - cameraPosition);
      vec3 ray = vec3(gable ? look.z : look.x, look.y, max(-dot(look, vWorldNormal), 0.05));
      vec2 plan = vec2(wuv.x + (gable ? 1.2 : 0.0), vWorld.y - 0.5) / vec2(2.4, 2.0);
      vec2 home = floor(plan);
      vec2 spot = fract(plan) * vec2(2.4, 2.0);
      float key = fract(sin(dot(home, vec2(3.17, 7.73)) + (gable ? 2.0 : 0.0)) * 531.7);
      vec3 reachTo = vec3(
        (ray.x > 0.0 ? 2.4 - spot.x : -spot.x) / (abs(ray.x) < 1e-4 ? 1e-4 : ray.x),
        (ray.y > 0.0 ? 2.0 - spot.y : -spot.y) / (abs(ray.y) < 1e-4 ? 1e-4 : ray.y),
        3.2 / ray.z);
      float hit = min(reachTo.x, min(reachTo.y, reachTo.z));
      vec3 at = vec3(spot, 0.0) + ray * hit;
      vec3 paintwork = mix(vec3(0.62, 0.55, 0.45), vec3(0.5, 0.52, 0.5), key);
      vec3 inside = paintwork * 0.55;
      if (hit == reachTo.y) {
        inside = ray.y > 0.0 ? vec3(0.7) : vec3(0.14, 0.11, 0.09);
        // Tube lights along the ceiling.
        if (ray.y > 0.0) inside += 0.0 * smoothstep(0.1, 0.06, abs(fract(at.z / 1.1) - 0.5)) * smoothstep(0.8, 0.7, abs(at.x - 1.2));
      } else {
        // Desks and cupboards as darker shapes along the walls.
        float along = hit == reachTo.z ? at.x : at.z;
        float top = 0.45 + 0.6 * step(0.6, fract(sin(floor(along * 1.6 + key * 9.0) * 91.7) * 47.3));
        inside *= mix(1.0, 0.28, step(at.y, top));
        inside *= 0.6 + 0.5 * at.y;
      }
      inside *= 1.15 - 0.2 * at.z;
      // Some blinds are part way down.
      float drop = key > 0.45 ? 1.62 - 0.75 * fract(key * 17.0) : 9.0;
      if (spot.y > drop) inside = vec3(0.52, 0.47, 0.38) * (0.8 + 0.2 * step(0.35, fract(spot.y * 14.0)));
      totalEmissiveRadiance += inside * mix(vec3(0.055, 0.065, 0.075), vec3(0.05, 0.036, 0.03), uGold);
    }`,
  concrete: /* glsl */ `
    tone = 1.0 + (broad.r - 0.5) * 0.5 + (fine.g - 0.5) * 0.3;
    vec2 board = wuv / vec2(1.24, 0.62);
    vec2 seam = abs(fract(board) - 0.5);
    vec2 soft = fwidth(board) * 1.2 + 0.006;
    tone *= 1.0 - 0.2 * max(smoothstep(0.5 - soft.x, 0.5, seam.x), smoothstep(0.5 - soft.y, 0.5, seam.y));
    relief = fine.g * 0.012;`,
  plaster: /* glsl */ `
    tone = 1.0 + (broad.r - 0.5) * 0.16 + (fine.g - 0.5) * 0.08;
    if (abs(vWorldNormal.y) < 0.5) {
      float run = texture2D(uNoise, vec2(wuv.x * 0.31, wuv.y * 0.02)).r;
      tone *= 1.0 - 0.2 * smoothstep(0.45, 0.95, run) * smoothstep(0.2, 0.8, broad.r);
      // Rain marks under each sill, and splashed soil at the foot of the wall.
      float below = fract((vWorld.y - 0.5) / 2.0);
      float streak = texture2D(uNoise, vec2(wuv.x * 0.9, 0.37)).g;
      tone *= 1.0 - 0.22 * smoothstep(0.5, 0.8, streak) * smoothstep(0.05, 0.28, below) * step(below, 0.29);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.3, 0.22, 0.15), 0.4 * exp(-max(vWorld.y - 0.4, 0.0) * 3.0) * (0.5 + fine.g));
    }
    relief = fine.g * 0.006;`,
  brick: /* glsl */ `
    vec2 b = wuv / vec2(0.3, 0.115);
    b.x += 0.5 * mod(floor(b.y), 2.0);
    vec2 cell = floor(b);
    vec2 e = abs(fract(b) - 0.5);
    vec2 w = fwidth(b);
    float joint = max(smoothstep(0.45 - w.x, 0.47, e.x), smoothstep(0.4 - w.y, 0.44, e.y));
    float id = fract(sin(dot(cell, vec2(12.99, 78.23))) * 43758.5);
    diffuseColor.rgb *= mix(0.7, 1.25, id);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.39, 0.35), joint * 0.75);
    tone = 0.85 + fine.g * 0.3;
    relief = -joint * 0.015;`,
  asphalt: /* glsl */ `
    tone = 0.7 + fine.b * 0.3 + (broad.r - 0.5) * 0.7;
    // Paler where tyres have worn it, darker down the middle of each lane.
    float lane = abs(abs(vWorld.z - 12.2) - 1.1);
    tone *= 1.0 + 0.22 * smoothstep(0.28, 0.0, abs(lane - 0.45)) - 0.15 * smoothstep(0.3, 0.0, lane);
    roughnessFactorShift = -0.18 * smoothstep(0.4, 0.8, broad.r);
    relief = fine.b * 0.008;`,
  grass: /* glsl */ `
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.15, 0.06), smoothstep(0.35, 0.9, broad.r) * 0.7);
    tone = 0.55 + fine.g * 0.5 + texture2D(uNoise, wuv * 1.3).g * 0.45;
    relief = fine.g * 0.025;`,
  paving: /* glsl */ `
    vec2 slab = wuv / 0.55;
    vec2 gap = abs(fract(slab) - 0.5);
    vec2 blur = fwidth(slab);
    float line = max(smoothstep(0.47 - blur.x, 0.49, gap.x), smoothstep(0.47 - blur.y, 0.49, gap.y));
    float shade = fract(sin(dot(floor(slab), vec2(41.3, 17.7))) * 9731.1);
    tone = (0.9 + shade * 0.16 + (broad.r - 0.5) * 0.25) * (1.0 - line * 0.35);
    relief = -line * 0.01;`,
  soil: /* glsl */ `
    tone = 0.62 + broad.r * 0.45 + fine.g * 0.35;
    relief = fine.g * 0.05;`,
  ground: /* glsl */ `
    float reach = length(vWorld.xz - vec2(0.0, 1.0));
    vec3 field = mix(vec3(0.085, 0.11, 0.035), vec3(0.25, 0.21, 0.1), smoothstep(0.3, 0.8, texture2D(uNoise, wuv * 0.009).r));
    field *= 0.75 + texture2D(uNoise, wuv * 1.1).g * 0.5;
    vec3 earth = mix(vec3(0.2, 0.135, 0.085), vec3(0.36, 0.27, 0.185), broad.r);
    // Wheel ruts and damp patches where the site is worked.
    float bend = vWorld.z - 9.5 - sin(vWorld.x * 0.13) * 1.6;
    float rut = smoothstep(0.32, 0.05, abs(abs(bend) - 0.75)) + smoothstep(0.3, 0.05, abs(abs(bend - vWorld.x * 0.12 - 1.8) - 0.75));
    earth *= 1.0 - 0.32 * min(rut, 1.0) * (0.4 + fine.g);
    float damp = smoothstep(0.62, 0.8, texture2D(uNoise, wuv * 0.031 + 0.4).r);
    earth *= 1.0 - 0.4 * damp;
    roughnessFactorShift = -0.35 * damp;
    vec3 real = mix(earth, field, smoothstep(13.0, 24.0, reach + (broad.r - 0.5) * 14.0));
    real *= 0.72 + fine.g * 0.4 + fine.b * 0.12;
    vec2 grid = abs(fract(wuv / 2.0) - 0.5);
    vec2 thin = fwidth(wuv / 2.0) * 0.8;
    float rule = max(smoothstep(0.5 - thin.x, 0.5, grid.x), smoothstep(0.5 - thin.y, 0.5, grid.y));
    vec3 paper = vec3(0.02, 0.019, 0.018) + rule * vec3(0.06, 0.053, 0.043) * smoothstep(70.0, 8.0, reach);
    float edge = uReveal - reach + (broad.r - 0.5) * 7.0;
    float become = smoothstep(0.0, 1.6, edge);
    diffuseColor.rgb = mix(paper * 0.12, real, become);
    totalEmissiveRadiance += paper * (1.0 - become);
    totalEmissiveRadiance += vec3(1.0, 0.78, 0.5) * smoothstep(0.0, 0.7, edge) * smoothstep(1.8, 0.7, edge) * 0.8;
    relief = (fine.g * 0.03 - min(rut, 1.0) * 0.03) * become;`,
  room: /* glsl */ `
    lean = vec3(0.0, 0.1, 0.0) + (broad.r - 0.5) * 0.03;
    if (side.y < 0.5) {
      // Look through the pane into a room behind it: walls, floor, ceiling.
      bool gable = side.x > side.z;
      vec3 look = normalize(vWorld - cameraPosition);
      vec3 ray = vec3(gable ? look.z : look.x, look.y, max(-dot(look, vWorldNormal), 0.05));
      vec2 plan = vec2(wuv.x + (gable ? 1.2 : 0.0), vWorld.y - 0.5) / vec2(2.4, 2.0);
      vec2 home = floor(plan);
      vec2 spot = fract(plan) * vec2(2.4, 2.0);
      float key = fract(sin(dot(home, vec2(3.17, 7.73)) + (gable ? 2.0 : 0.0)) * 531.7);
      vec3 reachTo = vec3(
        (ray.x > 0.0 ? 2.4 - spot.x : -spot.x) / (abs(ray.x) < 1e-4 ? 1e-4 : ray.x),
        (ray.y > 0.0 ? 2.0 - spot.y : -spot.y) / (abs(ray.y) < 1e-4 ? 1e-4 : ray.y),
        3.2 / ray.z);
      float hit = min(reachTo.x, min(reachTo.y, reachTo.z));
      vec3 at = vec3(spot, 0.0) + ray * hit;
      vec3 paintwork = mix(vec3(0.62, 0.55, 0.45), vec3(0.5, 0.52, 0.5), key);
      vec3 inside = paintwork * 0.55;
      if (hit == reachTo.y) {
        inside = ray.y > 0.0 ? vec3(0.7) : vec3(0.14, 0.11, 0.09);
        // Tube lights along the ceiling.
        if (ray.y > 0.0) inside += 5.0 * smoothstep(0.1, 0.06, abs(fract(at.z / 1.1) - 0.5)) * smoothstep(0.8, 0.7, abs(at.x - 1.2));
      } else {
        // Desks and cupboards as darker shapes along the walls.
        float along = hit == reachTo.z ? at.x : at.z;
        float top = 0.45 + 0.6 * step(0.6, fract(sin(floor(along * 1.6 + key * 9.0) * 91.7) * 47.3));
        inside *= mix(1.0, 0.28, step(at.y, top));
        inside *= 0.6 + 0.5 * at.y;
      }
      inside *= 1.15 - 0.2 * at.z;
      // Some blinds are part way down.
      float drop = key > 0.45 ? 1.62 - 0.75 * fract(key * 17.0) : 9.0;
      if (spot.y > drop) inside = vec3(0.52, 0.47, 0.38) * (0.8 + 0.2 * step(0.35, fract(spot.y * 14.0)));
      totalEmissiveRadiance *= inside * (0.7 + 0.6 * fract(key * 7.0)) * mix(vec3(1.0), vec3(0.85, 1.05, 1.5), step(0.78, fract(key * 31.0)));
    }`,
};
export type Surface = keyof typeof surfaces;

/**
 * Physically based material whose texture is projected from world space, so
 * scaled boxes never stretch it.
 */
export function surfaceMaterial(
  surface: Surface,
  uniforms: SharedUniforms,
  parameters: THREE.MeshStandardMaterialParameters,
) {
  const material = new THREE.MeshStandardMaterial({
    roughness: 0.9,
    ...parameters,
  });
  material.customProgramCacheKey = () => surface;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vWorld;\nvarying vec3 vWorldNormal;",
      )
      .replace(
        "#include <begin_vertex>",
        /* glsl */ `#include <begin_vertex>
        vec4 siteAt = vec4(transformed, 1.0);
        vec3 facing = normal;
        #ifdef USE_INSTANCING
          siteAt = instanceMatrix * siteAt;
          facing = mat3(instanceMatrix) * facing;
        #endif
        vWorld = (modelMatrix * siteAt).xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * facing);`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
        varying vec3 vWorld;
        varying vec3 vWorldNormal;
        uniform sampler2D uNoise;
        uniform float uReveal;
        uniform float uDeck;
        uniform float uShade;
        uniform float uGold;
        float roughnessFactorShift = 0.0;`,
      )
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        vec3 side = abs(vWorldNormal);
        vec2 wuv = side.y > 0.5 ? vWorld.xz : side.x > side.z ? vWorld.zy : vWorld.xy;
        vec3 broad = texture2D(uNoise, wuv * 0.06).rgb;
        vec3 fine = texture2D(uNoise, wuv * 0.42).rgb;
        float tone = 1.0;
        float relief = 0.0;
        vec3 lean = vec3(0.0);
        ${surfaces[surface]}
        diffuseColor.rgb *= tone;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + roughnessFactorShift, 0.04, 1.0);",
      )
      .replace("#include <fog_fragment>", HAZE)
      .replace(
        "#include <normal_fragment_maps>",
        /* glsl */ `#include <normal_fragment_maps>
        {
          vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
          vec3 r1 = cross(dy, normal), r2 = cross(normal, dx);
          float det = dot(dx, r1);
          vec3 slope = sign(det) * (dFdx(relief) * r1 + dFdy(relief) * r2);
          normal = normalize(max(abs(det), 1e-6) * normal - slope);
          normal = normalize(normal + (viewMatrix * vec4(lean, 0.0)).xyz);
        }`,
      )
      .replace(
        "#include <aomap_fragment>",
        /* glsl */ `#include <aomap_fragment>
        {
          // Quick stand-in for sky shadows: rooms and the porch are darker.
          vec3 q = abs(vWorld - vec3(0.0, 0.0, 0.0));
          float room = step(q.x, 7.3) * step(q.z, 3.75) * step(vWorld.y, uDeck - 0.1);
          float porch = step(q.x, 4.3) * step(3.75, vWorld.z) * step(vWorld.z, 7.0) * step(vWorld.y, 4.35) * step(8.0, uDeck);
          float low = 1.0 - 0.3 * exp(-max(vWorld.y, 0.0) * 1.6) * step(side.y, 0.5);
          float open = min(low, 1.0 - max(room * 0.68, porch * 0.5));
          reflectedLight.indirectDiffuse *= mix(1.0, open, uShade);
          // Warm light bounced up from the ground, which open sky cannot give.
          reflectedLight.indirectDiffuse += diffuseColor.rgb * mix(vec3(0.13, 0.105, 0.075), vec3(0.06, 0.042, 0.03), uGold) * (0.75 - 0.5 * vWorldNormal.y);
        }`,
      );
  };
  return material;
}

/** Sky colour in linear light, shared by the backdrop and the sky lighting. */
export function skyColour(height: number, gold: number, target: THREE.Color) {
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const up = 1 - (1 - Math.min(1, Math.max(0, height))) ** 3;
  return target.setRGB(
    mix(mix(0.56, 0.72, gold), mix(0.24, 0.15, gold), up),
    mix(mix(0.62, 0.43, gold), mix(0.28, 0.2, gold), up),
    mix(mix(0.68, 0.28, gold), mix(0.36, 0.33, gold), up),
  );
}

export function skyMaterial(uniforms: SharedUniforms) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    uniforms: { ...uniforms, uPaper: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uNoise;
      uniform float uGold;
      uniform float uPaper;
      uniform vec3 uSun;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float up = 1.0 - pow(1.0 - clamp(d.y, 0.0, 1.0), mix(3.0, 5.0, uGold));
        vec3 horizon = mix(vec3(0.62, 0.7, 0.78), vec3(0.95, 0.5, 0.25), uGold);
        vec3 zenith = mix(vec3(0.21, 0.29, 0.41), vec3(0.09, 0.15, 0.3), uGold);
        vec3 colour = mix(horizon, zenith, up);
        float toward = max(dot(d, normalize(uSun)), 0.0);
        colour += mix(vec3(0.3, 0.26, 0.18), vec3(1.1, 0.5, 0.18), uGold) * (pow(toward, 6.0) * 0.3 + pow(toward, 60.0) * 0.7);

        // High, thin cloud drawn out along the horizon.
        vec2 at = d.xz / (max(d.y, 0.0) + 0.14);
        vec2 warp = (texture2D(uNoise, at * 0.05 + 0.7).rg - 0.5) * 0.9;
        vec2 drift = at + warp;
        float cloud = texture2D(uNoise, drift * vec2(0.035, 0.08)).r * 0.55 + texture2D(uNoise, drift * vec2(0.1, 0.24) + 0.3).r * 0.29 + texture2D(uNoise, drift * vec2(0.31, 0.7) + 0.1).r * 0.16;
        float body = smoothstep(0.44, 0.8, cloud) * smoothstep(0.015, 0.12, d.y);
        // Lit edges, greyer where the cloud is thick.
        vec3 lit = mix(vec3(0.95, 0.94, 0.92), vec3(1.3, 0.74, 0.46), uGold) + toward * 0.3;
        vec3 thick = mix(vec3(0.5, 0.54, 0.6), vec3(0.46, 0.34, 0.36), uGold);
        colour = mix(colour, mix(lit, thick, smoothstep(0.55, 0.8, cloud)), body * 0.8);

        // Two ridges of hills in the haze.
        float turn = atan(d.x, -d.z) / 6.28318;
        float far = 0.004 + 0.085 * pow(texture2D(uNoise, vec2(turn * 2.0 + 0.18, 0.13)).r, 1.6);
        float near = 0.002 + 0.03 * texture2D(uNoise, vec2(turn * 5.0, 0.61)).r + 0.006 * texture2D(uNoise, vec2(turn * 23.0, 0.27)).g;
        float edge = fwidth(d.y) + 0.0006;
        colour = mix(colour, mix(horizon, mix(vec3(0.24, 0.32, 0.41), vec3(0.3, 0.24, 0.27), uGold), 0.6 * smoothstep(0.0, 0.06, d.y)), smoothstep(far + edge, far - edge, d.y));
        colour = mix(colour, mix(horizon, mix(vec3(0.12, 0.17, 0.16), vec3(0.15, 0.12, 0.12), uGold), 0.75 * smoothstep(0.0, 0.03, d.y)), smoothstep(near + edge, near - edge, d.y));
        colour = mix(colour, mix(vec3(0.24, 0.24, 0.18), vec3(0.3, 0.2, 0.13), uGold), smoothstep(-0.08, -0.25, d.y));

        vec3 paper = mix(vec3(0.022, 0.021, 0.02), vec3(0.01, 0.01, 0.011), smoothstep(-0.1, 0.35, d.y));
        gl_FragColor = vec4(mix(colour, paper, uPaper), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}
