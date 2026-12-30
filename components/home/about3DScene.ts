import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { Reflector } from "three/addons/objects/Reflector.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import backdropImage from "@/public/images/dusk-ridges.webp";
import { scrollRest } from "@/lib/scrollRest";
import { createPavilion, type Finish } from "./pavilion";

/**
 * The About section's scene: a pavilion on still water at dusk that keeps
 * changing between gold wireframe and solid concrete. A slightly tilted
 * cutting plane climbs the building. Material exists between `low` and `high`,
 * lines everywhere else, so moving the two planes in turn gives a loop with no
 * seam. The building stands still and the camera travels around it.
 */

export type About3DScene = {
  /** Resolves once shaders are compiled and the first frame is drawn. */
  ready: Promise<void>;
  setActive: (active: boolean) => void;
  drag: (dx: number, dy: number) => void;
  dispose: () => void;
};

/** Seconds: lines only, material rises, solid, material leaves from below. */
const CYCLE = { lines: 2, build: 5.5, solid: 7, release: 4.5 };
const LOOP = CYCLE.lines + CYCLE.build + CYCLE.solid + CYCLE.release;
const ORBIT_SECONDS = 100;
const START_ANGLE = 0.5;
const TARGET = new THREE.Vector3(-0.25, 2.2, 0.2);
const DISTANCE = 22.5;
/** Direction the cutting plane travels: mostly up, leaning to one corner. */
const SWEEP = new THREE.Vector3(0.1, 1, 0.07);
const sweepOf = (point: string) =>
  `dot(${point}, vec3(${SWEEP.x}, ${SWEEP.y.toFixed(1)}, ${SWEEP.z}))`;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (t: number) => t * t * (3 - 2 * t);

const waterShader = {
  name: "PavilionWater",
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    uTime: { value: 0 },
  },
  vertexShader: `
    uniform mat4 textureMatrix;
    varying vec4 vMirror;
    varying vec3 vWorld;
    void main() {
      vMirror = textureMatrix * vec4(position, 1.0);
      vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: `
    uniform vec3 color;
    uniform sampler2D tDiffuse;
    uniform float uTime;
    varying vec4 vMirror;
    varying vec3 vWorld;
    void main() {
      vec2 p = vWorld.xz;
      float wave = sin(p.x * 3.1 + p.y * 1.7 + uTime * 0.7)
        + sin(p.x * -1.9 + p.y * 4.3 - uTime * 0.55)
        + 0.6 * sin(p.x * 7.3 - p.y * 6.1 + uTime * 1.1);
      vec2 uv = vMirror.xy / vMirror.w + vec2(wave * 0.0011, wave * 0.0022);
      // Still water smears reflections downwards.
      vec3 mirror = texture2D(tDiffuse, uv).rgb * 0.4
        + texture2D(tDiffuse, uv + vec2(0.0, 0.006)).rgb * 0.25
        + texture2D(tDiffuse, uv - vec2(0.0, 0.006)).rgb * 0.2
        + texture2D(tDiffuse, uv + vec2(0.0, 0.014)).rgb * 0.15;
      float facing = abs(normalize(cameraPosition - vWorld).y);
      float strength = mix(0.28, 0.9, pow(1.0 - facing, 3.0));
      gl_FragColor = vec4(mix(color, mirror, strength), 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

/** Lets the browser scroll and paint between set-up steps. */
const breathe = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/** Shortest gap between frames: the model turns slowly, so 30 a second is plenty. */
const FRAME_MS = 28;

export async function createAbout3DScene(
  canvas: HTMLCanvasElement,
  { still }: { still: boolean },
): Promise<About3DScene> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  let pixelRatio = Math.min(window.devicePixelRatio, 1.5);
  renderer.setPixelRatio(pixelRatio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // The sun stands still, so shadows change only while the building does.
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.NeutralToneMapping;

  const trash: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(item: T) => {
    trash.push(item);
    return item;
  };

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x15161a);
  const camera = new THREE.PerspectiveCamera(28, 1, 1, 120);

  await breathe();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = keep(pmrem.fromScene(room, 0.04)).texture;
  scene.environmentIntensity = 0.22;
  room.dispose();
  pmrem.dispose();
  await breathe();

  // Low evening sun, with cooler light from the sky.
  const sun = new THREE.DirectionalLight(0xffdfba, 3.1);
  sun.position.set(9, 7.5, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.025;
  sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, {
    left: -8, right: 8, top: 7, bottom: -7, near: 2, far: 30,
  });
  scene.add(sun, new THREE.HemisphereLight(0xa9b4cc, 0x40352a, 0.75));

  // Rooms light up once the building is complete.
  const lamps = [
    [-0.5, 1.1, 0.5, 5],
    [2.6, 2.6, 0.7, 6],
    [-1.6, 4.2, 1.9, 5],
    [-4.8, 1.2, 0.9, 2.5],
  ].map(([x, y, z, power]) => {
    const light = new THREE.PointLight(0xffa850, 0, 5, 1.7);
    light.position.set(x, y, z);
    scene.add(light);
    return { light, power };
  });

  const shared = {
    uLow: { value: 0 },
    uHigh: { value: 0 },
    uPixel: { value: new THREE.Vector2(1, 1) },
    uTime: { value: 0 },
  };

  /** Cuts a built-in material at the two planes and lights the cut. */
  function cuttable<T extends THREE.Material>(
    material: T,
    look: "solid" | "glass" | "leaf" | "depth",
  ) {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uLow = shared.uLow;
      shader.uniforms.uHigh = shared.uHigh;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying float vSweep;\nvarying vec3 vSite;")
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>\nvSweep = ${sweepOf("position")};\nvSite = position;`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
          uniform float uLow;
          uniform float uHigh;
          varying float vSweep;
          varying vec3 vSite;
          float grain(vec3 p) {
            return fract(sin(dot(floor(p), vec3(12.99, 78.23, 37.72))) * 43758.55);
          }`,
        )
        .replace(
          "#include <clipping_planes_fragment>",
          "#include <clipping_planes_fragment>\nif (vSweep < uLow || vSweep > uHigh) discard;",
        );
      if (look === "depth") return;
      if (look === "solid")
        // Faint board marks from casting.
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          diffuseColor.rgb *= 1.0 + 0.07 * (grain(vec3(floor(vSite.y * 11.0 + 0.01))) - 0.5);`,
        );
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `#include <opaque_fragment>
        float edge = min(vSweep - uLow, uHigh - vSweep);
        float heat = exp(-edge * 7.0);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0, 0.6, 0.2), heat * 0.9);
        ${
          // Looking into a cut box shows its inside faces. Painting them flat
          // makes the cut read as solid material.
          look === "solid"
            ? "if (!gl_FrontFacing) gl_FragColor.rgb = vec3(0.9, 0.52, 0.18);"
            : look === "glass"
              ? "gl_FragColor.a = max(gl_FragColor.a, heat * 0.6);"
              : ""
        }`,
      );
    };
    material.customProgramCacheKey = () => `pavilion-${look}`;
    return keep(material);
  }

  const solid = (options: THREE.MeshStandardMaterialParameters) =>
    cuttable(
      new THREE.MeshStandardMaterial({
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
        ...options,
      }),
      "solid",
    );
  const lampMaterial = solid({ color: 0x8a6238, roughness: 0.8, emissive: 0xffa64d });
  const glassMaterial = cuttable(
    new THREE.MeshStandardMaterial({
      color: 0x2a2622,
      roughness: 0.06,
      metalness: 0.55,
      envMapIntensity: 3,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    }),
    "glass",
  );
  const finishes: Record<Finish, THREE.Material> = {
    stone: solid({ color: 0xd6d0c6, roughness: 0.85 }),
    charcoal: solid({ color: 0x35343a, roughness: 0.62, metalness: 0.1 }),
    champagne: solid({ color: 0xd0a566, roughness: 0.32, metalness: 0.7 }),
    lamp: lampMaterial,
    leaf: cuttable(
      new THREE.MeshStandardMaterial({
        color: 0x8d8350,
        roughness: 0.8,
        side: THREE.DoubleSide,
      }),
      "leaf",
    ),
    glass: glassMaterial,
  };
  const depth = cuttable(
    new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }),
    "depth",
  );

  const pavilion = createPavilion();
  await breathe();
  const starts: number[] = [];
  const ends: number[] = [];
  const range = { min: Infinity, max: -Infinity };
  const corner = new THREE.Vector3();
  const addLinePoint = (point: THREE.Vector3, index: number) => {
    (index % 2 ? ends : starts).push(point.x, point.y, point.z);
    const at = point.dot(SWEEP);
    range.min = Math.min(range.min, at);
    range.max = Math.max(range.max, at);
  };
  pavilion.lines.forEach(addLinePoint);
  for (const finish of Object.keys(finishes) as Finish[]) {
    const parts = pavilion.parts
      .filter((part) => part.finish === finish)
      .map((part) => part.geometry);
    for (const part of parts) {
      if (part.userData.smooth) continue;
      const edges = new THREE.EdgesGeometry(part, 20);
      const points = edges.getAttribute("position");
      for (let i = 0; i < points.count; i++)
        addLinePoint(corner.fromBufferAttribute(points, i), i);
      edges.dispose();
    }
    const mesh = new THREE.Mesh(keep(mergeGeometries(parts)), finishes[finish]);
    parts.forEach((part) => part.dispose());
    const opaque = finish !== "glass" && finish !== "lamp";
    mesh.castShadow = opaque;
    mesh.receiveShadow = opaque;
    mesh.customDepthMaterial = depth;
    scene.add(mesh);
    await breathe();
  }
  // Room for the glow to clear the building at both ends.
  range.min -= 0.6;
  range.max += 0.6;

  // Every edge as one instanced ribbon: a thin core inside a soft halo.
  const ribbon = keep(new THREE.InstancedBufferGeometry());
  ribbon.setAttribute(
    "position",
    new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3),
  );
  ribbon.setIndex([0, 1, 2, 0, 2, 3]);
  ribbon.setAttribute("from", new THREE.InstancedBufferAttribute(new Float32Array(starts), 3));
  ribbon.setAttribute("to", new THREE.InstancedBufferAttribute(new Float32Array(ends), 3));
  ribbon.instanceCount = starts.length / 3;
  const wire = new THREE.Mesh(
    ribbon,
    keep(
      new THREE.ShaderMaterial({
        uniforms: shared,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          attribute vec3 from;
          attribute vec3 to;
          uniform vec2 uPixel;
          varying float vSweep;
          varying float vAcross;
          void main() {
            vec4 a = projectionMatrix * modelViewMatrix * vec4(from, 1.0);
            vec4 b = projectionMatrix * modelViewMatrix * vec4(to, 1.0);
            vec2 along = normalize((b.xy / b.w - a.xy / a.w) / uPixel + 1e-6);
            gl_Position = position.x < 0.5 ? a : b;
            vAcross = position.y * 6.0;
            gl_Position.xy += vec2(-along.y, along.x) * vAcross * uPixel * gl_Position.w;
            vec3 site = position.x < 0.5 ? from : to;
            vSweep = ${sweepOf("site")};
          }`,
        fragmentShader: `
          uniform float uLow;
          uniform float uHigh;
          uniform float uTime;
          varying float vSweep;
          varying float vAcross;
          void main() {
            float inside = min(vSweep - uLow, uHigh - vSweep);
            float drawn = 1.0 - smoothstep(-0.05, 0.35, inside);
            float front = exp(-abs(inside) * 4.0);
            float pulse = 0.8 + 0.2 * sin(uTime * 1.3 - vSweep * 2.2);
            float d = abs(vAcross);
            float core = 1.0 - smoothstep(0.3, 1.05, d);
            float halo = exp(-d * d * 0.14) * (0.011 * pulse + 0.06 * front);
            float light = core * mix(0.012, 0.3 * pulse, drawn) + halo * max(drawn, front);
            vec3 gold = mix(vec3(1.0, 0.5, 0.14), vec3(1.0, 0.72, 0.38), core);
            gl_FragColor = vec4(gold * light, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    ),
  );
  wire.frustumCulled = false;
  wire.renderOrder = 3;
  scene.add(wire);

  // Site grids: one floating just above the water, and one that rides on the
  // cutting plane while it moves.
  const REACH = 9.6;
  const gridPoints: number[] = [];
  for (let i = -12; i <= 12; i++) {
    const at = i * 0.8;
    gridPoints.push(-REACH, 0, at, REACH, 0, at, at, 0, -REACH, at, 0, REACH);
  }
  const gridGeometry = keep(new THREE.BufferGeometry());
  gridGeometry.setAttribute("position", new THREE.Float32BufferAttribute(gridPoints, 3));
  const addGrid = (y: number, reach: number, slope: THREE.Vector2) => {
    const strength = { value: 0 };
    const grid = new THREE.LineSegments(
      gridGeometry,
      keep(
        new THREE.ShaderMaterial({
          uniforms: {
            uStrength: strength,
            uReach: { value: reach },
            uSlope: { value: slope },
          },
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          vertexShader: `
            uniform vec2 uSlope;
            varying vec2 vSite;
            void main() {
              vSite = position.xz;
              vec3 site = position;
              site.y -= dot(site.xz, uSlope);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(site, 1.0);
            }`,
          fragmentShader: `
            uniform float uStrength;
            uniform float uReach;
            varying vec2 vSite;
            void main() {
              float fade = 1.0 - smoothstep(uReach * 0.35, uReach, length(vSite));
              gl_FragColor = vec4(vec3(1.0, 0.62, 0.28) * uStrength * fade, 1.0);
              #include <colorspace_fragment>
            }`,
        }),
      ),
    );
    grid.position.y = y;
    grid.renderOrder = 2;
    scene.add(grid);
    return { grid, strength };
  };
  const waterGrid = addGrid(0.015, 9.2, new THREE.Vector2());
  const cutGrid = addGrid(0, 6.6, new THREE.Vector2(SWEEP.x, SWEEP.z));

  const water = new Reflector(new THREE.CircleGeometry(58, 64), {
    color: 0x0b0c0f,
    textureWidth: 512,
    textureHeight: 512,
    multisample: 2,
    shader: waterShader,
  });
  water.rotation.x = -Math.PI / 2;
  scene.add(water);
  trash.push(water, water.geometry);
  const waterTime = (water.material as THREE.ShaderMaterial).uniforms.uTime;

  // Dusk panorama on a wide cylinder, so it turns with the view.
  const backdropMaterial = keep(
    new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false, dithering: true }),
  );
  const backdrop = new THREE.Mesh(
    keep(new THREE.CylinderGeometry(56, 56, 44, 72, 1, true)),
    backdropMaterial,
  );
  // The image's horizon sits 15% up from its lower edge.
  backdrop.position.y = 22 - 44 * 0.15;
  scene.add(backdrop);
  const backdropReady = new THREE.TextureLoader()
    .loadAsync(backdropImage.src)
    .then(async (texture) => {
      keep(texture);
      // Unpacked off the main thread, so sending it to the card is quick.
      await texture.image.decode();
      if (disposed) return texture.dispose();
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.wrapS = THREE.RepeatWrapping;
      texture.repeat.x = 2;
      backdropMaterial.map = texture;
    })
    // The scene still works against its plain dark background.
    .catch(() => {
      backdrop.visible = false;
    });

  let time = 0;
  let wide = false;
  let drawnCut = -1;
  let yaw = 0;
  let pitch = 0;
  let yawTo = 0;
  let pitchTo = 0;

  function draw() {
    const { min, max } = range;
    // Reduced motion shows the finished building with its lights on.
    const at = still ? LOOP - CYCLE.release - 0.01 : time % LOOP;
    const built = smooth(clamp((at - CYCLE.lines) / CYCLE.build));
    const left = smooth(clamp((at - LOOP + CYCLE.release) / CYCLE.release));
    const cut = built + left;
    if (cut !== drawnCut) renderer.shadowMap.needsUpdate = true;
    drawnCut = cut;
    shared.uHigh.value = min + (max - min) * built;
    shared.uLow.value = min + (max - min) * left;
    shared.uTime.value = time;
    waterTime.value = time;

    const lit =
      smooth(clamp((at - CYCLE.lines - CYCLE.build * 0.75) / 2)) *
      (1 - smooth(clamp((at - LOOP + CYCLE.release) / (CYCLE.release * 0.5))));
    lampMaterial.emissiveIntensity = 0.05 + lit * 2.4;
    for (const { light, power } of lamps) light.intensity = lit * power * 2;

    waterGrid.strength.value = 0.012 + 0.022 * (1 - built + left);
    waterGrid.grid.position.y = 0.04 + Math.sin(time * 0.4) * 0.02;
    const moving = left > 0 ? left : built;
    cutGrid.grid.position.y = min + (max - min) * moving;
    cutGrid.strength.value = 0.07 * Math.sin(moving * Math.PI);
    cutGrid.grid.visible = moving > 0 && moving < 1;

    const angle = START_ANGLE + (time / ORBIT_SECONDS) * Math.PI * 2 - yaw;
    const lift = Math.min(0.7, Math.max(0.035, 0.14 + Math.sin(time * 0.16) * 0.055 + pitch));
    const distance = DISTANCE + (wide ? 1.5 : 2.5) + Math.sin(time * 0.11) * 0.8;
    camera.position
      .set(
        Math.sin(angle) * Math.cos(lift),
        Math.sin(lift),
        Math.cos(angle) * Math.cos(lift),
      )
      .multiplyScalar(distance)
      .add(TARGET);
    camera.lookAt(TARGET);
    renderer.render(scene, camera);
  }

  let frame = 0;
  let last = 0;
  let active = false;
  let compiled = false;
  let disposed = false;
  let slowTime = 0;
  let measured = 0;

  /** Lowers the resolution a step when a device cannot keep up. */
  function adapt(seconds: number) {
    slowTime += seconds;
    if (++measured < 50) return;
    if (slowTime / measured > 1 / 24 && pixelRatio > 0.75) {
      pixelRatio = Math.max(0.75, pixelRatio * 0.8);
      renderer.setPixelRatio(pixelRatio);
    }
    slowTime = measured = 0;
  }

  function tick(now: number) {
    // Full speed only while a visitor is turning the model.
    const turning = Math.abs(yawTo - yaw) + Math.abs(pitchTo - pitch) > 0.002;
    if (!turning && now - last < FRAME_MS) {
      frame = requestAnimationFrame(tick);
      return;
    }
    const passed = (now - last) / 1000;
    last = now;
    if (passed < 0.25) adapt(passed);
    const dt = Math.min(0.05, passed);
    time += dt;
    const follow = 1 - Math.exp(-dt * 7);
    yaw += (yawTo - yaw) * follow;
    pitch += (pitchTo - pitch) * follow;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    if (disposed || !compiled) return;
    if (still) draw();
    else if (active) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Wide screens carry the text on the right, so the building moves left.
    wide = width >= 1024;
    if (wide) camera.setViewOffset(width, height, width * 0.225, 0, width, height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    shared.uPixel.value.set(2 / width, 2 / height);
    // Resizing clears the canvas, so draw again at once.
    if (compiled) draw();
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  /**
   * Prepares every shader in the background, one object at a time. The water's
   * reflection and the shadows need versions of their own; without this they
   * would be built during the first frame and freeze the page.
   */
  async function prepare() {
    const mirror = water.getRenderTarget();
    const caster = new THREE.Mesh(gridGeometry, depth);
    depth.side = THREE.DoubleSide;
    const objects = scene.children.filter((child) => "isMesh" in child || "isLine" in child);
    for (const target of [null, mirror]) {
      const compiling: Promise<unknown>[] = [];
      for (const object of target ? [...objects, caster] : objects) {
        if (disposed) return;
        if (target && object === water) continue;
        renderer.setRenderTarget(target);
        compiling.push(renderer.compileAsync(object, camera, scene));
        renderer.setRenderTarget(null);
        await breathe();
      }
      await Promise.all(compiling);
    }
    await scrollRest(1500);
    if (disposed || !backdropMaterial.map) return;
    renderer.initTexture(backdropMaterial.map);
    await scrollRest(1000);
  }

  const ready = backdropReady
    .then(prepare)
    .then(() => {
      if (disposed) return;
      compiled = true;
      draw();
      update();
    });

  return {
    ready,
    setActive(next) {
      if (active === next) return;
      active = next;
      update();
    },
    drag(dx, dy) {
      yawTo += dx * 0.008;
      pitchTo = Math.max(-0.12, Math.min(0.55, pitchTo + dy * 0.005));
      if (!still) return;
      yaw = yawTo;
      pitch = pitchTo;
      update();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      sun.shadow.dispose();
      trash.forEach((item) => item.dispose());
      renderer.dispose();
    },
  };
}
