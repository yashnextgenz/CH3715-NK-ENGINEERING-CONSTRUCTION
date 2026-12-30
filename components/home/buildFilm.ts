import * as THREE from "three";

const vertexShader =
  "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";

/**
 * The camera's finish: light spilling softly from bright areas, a gentle grade,
 * darker corners and fine grain. `from` is the moving picture, `to` the
 * refined one; uMix fades between them.
 */
export function createFilm(from: THREE.Texture, to: THREE.Texture) {
  const target = () =>
    new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
  const glow = [target(), target()];
  const wide = [target(), target()];
  const picture = { uFrom: { value: from }, uTo: { value: to }, uMix: { value: 0 } };
  const plain = { depthTest: false, depthWrite: false, vertexShader };

  const bright = new THREE.ShaderMaterial({
    ...plain,
    uniforms: { ...picture, uStep: { value: new THREE.Vector2() } },
    fragmentShader: /* glsl */ `
      uniform sampler2D uFrom, uTo;
      uniform float uMix;
      uniform vec2 uStep;
      varying vec2 vUv;
      vec3 at(vec2 o) {
        vec2 p = vUv + o * uStep;
        vec3 c = min(mix(texture2D(uFrom, p).rgb, texture2D(uTo, p).rgb, uMix), vec3(8.0));
        float l = max(c.r, max(c.g, c.b));
        return c * smoothstep(0.7, 2.0, l);
      }
      void main() {
        gl_FragColor = vec4((at(vec2(-1.0, -1.0)) + at(vec2(1.0, -1.0)) + at(vec2(-1.0, 1.0)) + at(vec2(1.0, 1.0))) * 0.25, 1.0);
      }`,
  });
  const blur = new THREE.ShaderMaterial({
    ...plain,
    uniforms: { uMap: { value: from }, uStep: { value: new THREE.Vector2() } },
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform vec2 uStep;
      varying vec2 vUv;
      void main() {
        vec3 c = texture2D(uMap, vUv).rgb * 0.227;
        c += (texture2D(uMap, vUv + uStep * 1.385).rgb + texture2D(uMap, vUv - uStep * 1.385).rgb) * 0.316;
        c += (texture2D(uMap, vUv + uStep * 3.231).rgb + texture2D(uMap, vUv - uStep * 3.231).rgb) * 0.0703;
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const show = new THREE.ShaderMaterial({
    ...plain,
    uniforms: {
      ...picture,
      uGlow: { value: glow[0].texture },
      uWide: { value: wide[0].texture },
      uSeed: { value: 0 },
      /** 0 for the drawing, 1 once the site is real. */
      uFilm: { value: 1 },
    },
    fragmentShader: /* glsl */ `
      uniform sampler2D uFrom, uTo, uGlow, uWide;
      uniform float uMix, uSeed, uFilm;
      varying vec2 vUv;
      float hash(vec2 p) {
        vec3 q = fract(vec3(p.xyx) * 0.1031);
        q += dot(q, q.yzx + 33.33);
        return fract((q.x + q.y) * q.z);
      }
      void main() {
        vec3 c = mix(texture2D(uFrom, vUv).rgb, texture2D(uTo, vUv).rgb, uMix);
        c += texture2D(uGlow, vUv).rgb * 0.16 + texture2D(uWide, vUv).rgb * vec3(0.2, 0.15, 0.1);
        vec2 off = vUv - 0.5;
        c *= 1.0 - dot(off, off) * 0.55 * uFilm;
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        // Grade in display light: firmer contrast, cool shadows, warm highlights.
        vec3 g = clamp(gl_FragColor.rgb, 0.0, 1.0);
        vec3 firm = g * g * (3.0 - 2.0 * g);
        g = mix(g, firm, 0.75 * uFilm);
        float l = dot(g, vec3(0.2126, 0.7152, 0.0722));
        // Deep shadows lose colour, as they do on film.
        g = mix(vec3(l), g, 1.0 + uFilm * mix(-0.4, 0.06, smoothstep(0.02, 0.35, l)));
        g += uFilm * (vec3(-0.012, 0.0, 0.016) * (1.0 - smoothstep(0.0, 0.45, l)) + vec3(0.018, 0.006, -0.016) * smoothstep(0.4, 1.0, l));
        float grain = hash(gl_FragCoord.xy + uSeed) + hash(gl_FragCoord.yx + uSeed + 71.0) - 1.0;
        g += grain * 0.026 * (1.0 - l * 0.6);
        gl_FragColor = vec4(g, 1.0);
      }`,
  });

  type Draw = (material: THREE.Material, to: THREE.WebGLRenderTarget | null) => void;
  function soften(pair: THREE.WebGLRenderTarget[], source: THREE.Texture | null, draw: Draw) {
    const [a, b] = pair;
    blur.uniforms.uMap.value = source ?? a.texture;
    blur.uniforms.uStep.value.set(1 / a.width, 0);
    draw(blur, b);
    blur.uniforms.uMap.value = b.texture;
    blur.uniforms.uStep.value.set(0, 1 / a.height);
    draw(blur, a);
  }

  return {
    materials: [bright, blur, show],
    show,
    /** Develops the picture onto the page. */
    develop(draw: Draw, w: number, h: number, mix: number, film: number) {
      const [qw, qh] = [Math.max(1, w >> 2), Math.max(1, h >> 2)];
      if (glow[0].width !== qw || glow[0].height !== qh) {
        glow.forEach((each) => each.setSize(qw, qh));
        wide.forEach((each) => each.setSize(Math.max(1, qw >> 2), Math.max(1, qh >> 2)));
      }
      picture.uMix.value = mix;
      bright.uniforms.uStep.value.set(1 / w, 1 / h);
      draw(bright, glow[0]);
      soften(glow, null, draw);
      soften(wide, glow[0].texture, draw);
      soften(wide, null, draw);
      show.uniforms.uSeed.value = (show.uniforms.uSeed.value + 17.3) % 911;
      show.uniforms.uFilm.value = film;
      draw(show, null);
    },
    dispose() {
      [...glow, ...wide, bright, blur, show].forEach((each) => each.dispose());
    },
  };
}
