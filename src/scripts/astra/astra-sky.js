import * as THREE from 'three';
import { createInteraction } from './interaction.js';
import vertSrc from './shaders/starfield.vert.glsl?raw';
import euSrc from './shaders/common.eu.glsl?raw';
import esSrc from './shaders/common.es.glsl?raw';
import xSrc from './shaders/common.x.glsl?raw';
import fragSrc from './shaders/starfield.frag.glsl?raw';

const baseUrl = import.meta.env.BASE_URL.replace(/\/?$/, '/');
const BASE = `${baseUrl}vendor/astra/`;

// The source draws the starfield as 4 separate drawArrays(POINTS) calls,
// each bound to a *different* path texture. Counts captured at runtime:
const GROUP_COUNTS = [748, 578, 880, 680];
const GROUP_PATHS = ['path0.bin', 'path1.bin', 'path2.bin', 'path3.bin'];

function buildShaders() {
  const eu = euSrc.replace('${X}', xSrc);
  const vertex = vertSrc.replace('${eu}', eu).replace('${es}', esSrc);
  return { vertex, fragment: fragSrc };
}

function coerceUniform(v) {
  if (Array.isArray(v)) {
    if (v.length === 2) return new THREE.Vector2(v[0], v[1]);
    if (v.length === 3) return new THREE.Vector3(v[0], v[1], v[2]);
    if (v.length === 4) return new THREE.Vector4(v[0], v[1], v[2], v[3]);
  }
  return v;
}

function makeFloatTexture(floatArray, width) {
  const tex = new THREE.DataTexture(floatArray, width, 1, THREE.RGBAFormat, THREE.FloatType);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

async function loadFloat(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`fetch failed: ${url}`);
  return new Float32Array(await res.arrayBuffer());
}

/**
 * Recreate the OpenAI Astra star field on the given canvas.
 * Data assets live in public/vendor/astra/.
 * Returns a dispose() function, or null on failure (caller keeps the static fallback).
 */
export async function initAstraSky(canvas) {
  // WebGL2 is required: the source shader uses gl_VertexID (ES3).
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return null;

  try {
    const [particlesBuf, layout, uniJson, shapeBuf, ...pathBufs] = await Promise.all([
      loadFloat(`${BASE}particles.bin`),
      fetch(`${BASE}particles-layout.json`).then((r) => r.json()),
      fetch(`${BASE}uniforms.json`).then((r) => r.json()),
      loadFloat(`${BASE}pathshape.bin`),
      ...GROUP_PATHS.map((p) => loadFloat(`${BASE}${p}`)),
    ]);

    const { vertex, fragment } = buildShaders();

    // The particle buffer is attribute-major, and within each attribute the 4
    // groups are concatenated in order [748, 578, 880, 680].
    const groupStart = [
      0,
      GROUP_COUNTS[0],
      GROUP_COUNTS[0] + GROUP_COUNTS[1],
      GROUP_COUNTS[0] + GROUP_COUNTS[1] + GROUP_COUNTS[2],
    ];

    function buildGroupGeometry(g) {
      const count = GROUP_COUNTS[g];
      const geometry = new THREE.BufferGeometry();
      for (const name of layout.order) {
        const { offset, length } = layout.layout[name];
        const itemSize = length / layout.N;
        const start = offset + groupStart[g] * itemSize;
        const data = particlesBuf.slice(start, start + count * itemSize);
        geometry.setAttribute(name, new THREE.BufferAttribute(data, itemSize));
      }
      return geometry;
    }

    // One path texture per group + the path shape texture (uPathShapeProgress=0,
    // so the shape is multiplied by zero in the shader and does not affect rendering).
    const pathTextures = pathBufs.map((buf) => makeFloatTexture(buf, 512));
    const shapeTex = makeFloatTexture(shapeBuf, 1024);

    // Base uniforms: captured steady-state values. Per-frame uniforms (uTime,
    // uPathOffset, uLens*) keep a shared value object across all 4 groups so a
    // single update propagates everywhere; only uPathTexture differs per group.
    const uniforms = {};
    for (const key of Object.keys(uniJson)) {
      if (key === 'uPathShapeTexture') { uniforms[key] = { value: shapeTex }; continue; }
      if (key === 'uPathTexture') { continue; } // set per-group below
      uniforms[key] = { value: coerceUniform(uniJson[key]) };
    }
    uniforms.uTime.value = 0;
    uniforms.uViewport = { value: new THREE.Vector2() };
    uniforms.uStrokes = { value: Array.from({ length: 16 }, () => new THREE.Vector4(0, 0, 0, 0)) };
    uniforms.uAges = { value: new Float32Array(16).fill(2) };
    // Keep the captured steady-state uPathOffset so the first frame matches the source.
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    uniforms.uPixelRatio.value = dpr * 1.23;

    const scene = new THREE.Scene();
    const meshes = [];
    for (let g = 0; g < GROUP_COUNTS.length; g++) {
      const geometry = buildGroupGeometry(g);
      const gUniforms = { ...uniforms, uPathTexture: { value: pathTextures[g] } };
      gUniforms.uGuide = { value: new THREE.Vector4() };
      const material = new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        uniforms: gUniforms,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      });
      const points = new THREE.Points(geometry, material);
      points.frustumCulled = false;
      scene.add(points);
      meshes.push({ geometry, material, points });
    }

    // Each pair shares an endpoint. Anchor one light to its final path sample.
    const lights = [0, 2].map((group) => {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(pathBufs[group].slice(-4, -1), 3));
      const material = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: {
          size: { value: 0 }, time: uniforms.uTime, hover: { value: 0 },
          tint: { value: new THREE.Color(group === 0 ? '#ffb952' : '#74caff') },
        },
        vertexShader: `
          uniform float size, time, hover;
          void main() {
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
            gl_PointSize = size * (1. + hover * .38 + .035 * sin(time * 1.6));
          }`,
        fragmentShader: `
          uniform vec3 tint;
          void main() {
            vec2 p = abs(gl_PointCoord - .5) * 2.;
            float r = length(p);
            float rays = exp(-min(p.x,p.y) * 120.) * exp(-r * 5.);
            float core = 1. - smoothstep(.052, .082, r);
            vec3 light = tint * (exp(-r * 5.) + 1.4 * exp(-r * 16.) + rays);
            gl_FragColor = vec4(light + core, 1. - smoothstep(.72, 1., r));
          }`,
      });
      const light = new THREE.Points(geometry, material);
      meshes[group].points.add(light);
      return light;
    });

    // Camera read from the source's live modelView (z = 12) and fov 42.
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
    camera.position.set(0, 0, 12);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true });
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);

    // --- Resize ---
    const parent = canvas.parentElement;
    const interaction = createInteraction(lights, meshes, uniforms, motion);
    function resize() {
      const w = parent.clientWidth || window.innerWidth;
      const h = parent.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // Keep both stream tips in the open space beside the title.
      const halfWidth = camera.aspect * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const narrow = w < 760;
      meshes.forEach(({ points }, i) => {
        const gold = i < 2;
        points.scale.set(halfWidth / (gold ? 8 : 9), narrow ? .64 : .84, 1);
        points.position.set(halfWidth * (gold ? (narrow ? .08 : .27) : narrow ? 1.17 : .61),
          gold ? (narrow ? 1.95 : .68) : (narrow ? 2.79 : 2.07), 0);
      });
      lights.forEach((light, i) => {
        light.material.uniforms.size.value = dpr * Math.min(w * .23, h * .21) * (i ? .74 : 1);
      });
      interaction.resize(w, h, halfWidth);
      if (motion.matches) renderer.render(scene, camera);
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);

    // --- Animation loop ---
    let lastTime = performance.now();
    let raf = 0;
    let running = false;
    const u = uniforms;
    function tick(now) {
      if (!running) return;
      raf = requestAnimationFrame(tick);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      u.uTime.value += dt;
      // pathOffset accumulates: matches source (uPathSpeed * uFlowSpeed per second)
      u.uPathOffset.value += u.uPathSpeed.value * u.uFlowSpeed.value * dt;
      interaction.update(dt);
      renderer.render(scene, camera);
    }
    renderer.render(scene, camera);

    // Pause when tab hidden to save battery.
    function onVisibility() {
      if (document.hidden || motion.matches) {
        running = false;
        cancelAnimationFrame(raf);
        interaction.reset();
        renderer.render(scene, camera);
      }
      else if (!running) { running = true; lastTime = performance.now(); raf = requestAnimationFrame(tick); }
    }
    onVisibility();
    motion.addEventListener('change', onVisibility);
    document.addEventListener('visibilitychange', onVisibility);

    function dispose() {
      running = false;
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVisibility);
      motion.removeEventListener('change', onVisibility);
      interaction.dispose();
      ro.disconnect();
      meshes.forEach((m) => { m.geometry.dispose(); m.material.dispose(); });
      lights.forEach((m) => { m.geometry.dispose(); m.material.dispose(); });
      pathTextures.forEach((t) => t.dispose());
      shapeTex.dispose();
      renderer.dispose();
    }

    if (import.meta.env.DEV) {
      window.__astra = { meshes, scene, camera, renderer, uniforms };
    }
    return { dispose };
  } catch (err) {
    console.error('[astra-sky] init failed:', err);
    return null;
  }
}
