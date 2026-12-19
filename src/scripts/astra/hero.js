// Adapted from the supplied OpenAI Astra Sol hero (3d_aq-893nkco), with local ESM dependencies.
import * as b from "react/jsx-runtime";
import * as c from "react";
import { Canvas, useFrame, useThree, useLoader } from "@react-three/fiber";
import { EffectComposer, Bloom, ToneMapping } from "@react-three/postprocessing";
import { Effect, BlendFunction, ToneMappingMode } from "postprocessing";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import * as Three from "three";
const s = { $i: Three.Vector4, c2: Three.ACESFilmicToneMapping, tq: Three.AdditiveBlending, f5: Three.BufferAttribute, ld: Three.BufferGeometry, Jr: Three.ClampToEdgeWrapping, Es: Three.Color, c_: Three.Curve, UM: Three.CustomBlending, U7: Three.DataTexture, DT: Three.DynamicDrawUsage, FS: Three.Euler, h5: Three.FloatType, C9: Three.Group, HN: Three.HalfFloatType, VV: Three.LinearFilter, rB: Three.MathUtils, r8: Three.NearestFilter, t: Three.Object3D, Vt: Three.OneFactor, sy: Three.Points, as: Three.Quaternion, W1: Three.RGBAFormat, zx: Three.Raycaster, nj: Three.SRGBColorSpace, Zg: Three.ShaderMaterial, L0: Three.Sphere, tx: Three.SrcAlphaFactor, H5: Three.TextureLoader, MY: Three.Uniform, wq: Three.Vector2, cE: Three.Vector3, DB: Three.ZeroFactor };
const g = { f: Canvas }, h = { f: useFrame }, i = { f: useLoader }, j = { f: useThree }, k = { g: EffectComposer, w: Bloom, z: ToneMapping }, l = { F: ToneMappingMode, x: Effect, d: BlendFunction }, v = l, u = { f: SVGLoader }, t = { f: function(a, b2, c2, d, e) {
  let f, g2, h2, i2, j2;
  if (c2 <= 0 || ((a.x || a.y || a.vx || a.vy) && (h2 = Math.exp(-(g2 = 2.3 / Math.sqrt(0.65 + 1.75 * (f = Math.max(0, Math.min(1, (b2 - 1) / 13))) * f * (3 - 2 * f))) * c2), j2 = ((i2 = Math.exp(-c2)) - h2) / (g2 - 1), a.x = a.x * i2 + a.vx * j2, a.y = a.y * i2 + a.vy * j2, a.vx *= h2, a.vy *= h2), !e || !e.dx && !e.dy)) return;
  let k2 = Math.max(0, 1 - Math.hypot(d.x + a.x - e.x, d.y + a.y - e.y) / 190) ** 2;
  a.vx += e.dx * k2 * 8 * d.scale, a.vy += e.dy * k2 * 8 * d.scale;
} };
const O = { default: { root: "astra-field", canvas: "astra-canvas" } }, aS = { default: { hero: "astra-hero", handles: "astra-handles", sunHandle: "astra-sun", starHandle: "astra-star" } };
const P = { src: "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" };
let w = { animated: true, enabled: true, ghosts: 0.1, halo: 0.12, intensity: 0.3, secondary: 0.25, streakLength: 1, streaks: 0.18, verticalStreaks: 0 }, x = { distortion: 0.68, drift: true, driftStrength: 0.28, enabled: true, grain: 0.031, procedural: 0.18, texture: 0.27 }, y = `
  uniform sampler2D uDirtTexture;
  uniform vec2 uCenter;
  uniform float uAnimated;
  uniform float uAspect;
  uniform float uDirtyGlassEnabled;
  uniform float uDistortion;
  uniform float uDirtTextureAspect;
  uniform vec2 uDirtTextureOffset;
  uniform float uDirtTextureRotation;
  uniform float uFlareEnabled;
  uniform float uCrossFlares;
  uniform float uStarburst;
  uniform float uStarburstScale;
  uniform float uMaxStarburstRadius;
  uniform float uViewportHeight;
  uniform float uGhosts;
  uniform float uGrain;
  uniform float uHalo;
  uniform float uIntensity;
  uniform float uProceduralDirt;
  uniform vec2 uSecondaryCenters[5];
  uniform vec3 uSecondaryColors[5];
  uniform float uRayOscillation[5];
  uniform float uSecondaryScales[5];
  uniform float uSecondaryIntensity;
  uniform float uSecondaryVisibility[5];
  uniform float uStreakLength;
  uniform float uStreaks;
  uniform float uTime;
  uniform float uPulseSpeed;
  uniform float uTextureDirt;
  uniform float uVerticalStreaks;
  uniform float uVisibility;

  float astraHash(vec2 point) {
    return fract(sin(dot(point, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float astraNoise(vec2 point) {
    vec2 cell = floor(point);
    vec2 local = fract(point);
    local = local * local * (3.0 - 2.0 * local);

    float a = astraHash(cell);
    float b = astraHash(cell + vec2(1.0, 0.0));
    float c = astraHash(cell + vec2(0.0, 1.0));
    float d = astraHash(cell + vec2(1.0, 1.0));

    return mix(mix(a, b, local.x), mix(c, d, local.x), local.y);
  }

  float astraFbm(vec2 point) {
    float value = 0.0;
    float amplitude = 0.5;

    for (int octave = 0; octave < 4; octave++) {
      value += astraNoise(point) * amplitude;
      point = point * 2.03 + vec2(17.13, 9.71);
      amplitude *= 0.5;
    }

    return value;
  }

  float astraSmudge(vec2 uv, vec2 center, vec2 scale) {
    vec2 point = (uv - center) * scale;
    return exp(-dot(point, point));
  }

  float softDisc(vec2 point, float radius, float softness) {
    return 1.0 - smoothstep(radius - softness, radius + softness, length(point));
  }

  float softRing(vec2 point, float radius, float width) {
    float distanceToRing = abs(length(point) - radius);
    return 1.0 - smoothstep(width, width * 2.0, distanceToRing);
  }

  vec2 aspectCorrect(vec2 point) {
    point.x *= uAspect;
    return point;
  }

  vec2 coverTextureUv(vec2 uv, float viewportAspect, float textureAspect) {
    vec2 centeredUv = uv - 0.5;

    if (viewportAspect > textureAspect) {
      centeredUv.y *= textureAspect / viewportAspect;
    } else {
      centeredUv.x *= viewportAspect / textureAspect;
    }

    return centeredUv + 0.5;
  }

  float secondaryFlare(vec2 center, vec2 uv) {
    vec2 point = aspectCorrect(uv - center);
    float distanceToSource = length(point);
    float core = exp(-distanceToSource * 48.0) * 0.34;
    float halo = exp(-distanceToSource * 17.0) * 0.075;
    float horizontalWindow = 1.0 - smoothstep(
      uStreakLength * 0.72,
      uStreakLength,
      abs(point.x)
    );
    float verticalWindow = 1.0 - smoothstep(
      uStreakLength * 0.72,
      uStreakLength,
      abs(point.y)
    );
    horizontalWindow = mix(horizontalWindow, 1.0, step(0.99, uStreakLength));
    verticalWindow = mix(verticalWindow, 1.0, step(0.99, uStreakLength));
    float horizontalStreak = exp(-abs(point.y) * 360.0)
      * exp(-abs(point.x) * 10.0) * horizontalWindow * 0.42;
    float verticalStreak = exp(-abs(point.x) * 360.0)
      * exp(-abs(point.y) * 10.0) * verticalWindow * 0.42 * uVerticalStreaks;

    return core + halo + (horizontalStreak + verticalStreak) * uCrossFlares;
  }

  vec3 starburstFlare(vec2 center, vec2 uv, vec3 tint, float sourceScale, float oscillation) {
    float rayLength = max(uStreakLength, 0.001);
    float flareScale = max(uStarburstScale, 0.1);
    if (uMaxStarburstRadius > 0.0) {
      flareScale = min(flareScale, uMaxStarburstRadius / max(uViewportHeight * rayLength, 0.001));
    }
    // Only the main star has an enlarged flare source; the stream highlights use scale 1.
    float mainStar = smoothstep(1.0, 2.0, sourceScale);
    oscillation *= 1.0 + 1.4 * mainStar;
    rayLength *= 1.0 + 0.18 * mainStar;
    float desktopScale = 1.0 + 0.12 * mainStar * smoothstep(768.0, 1024.0, uViewportHeight * uAspect);
    vec2 point = aspectCorrect(uv - center) / max(flareScale * sourceScale * desktopScale, 0.001);
    vec2 p = abs(point);
    float radius = length(point);
    // A small white diamond joins four needle-like rays. Widen only at the
    // core, with a pixel-sized floor to keep the rays stable on small screens.
    float diamond = pow(max(1.0 - (p.x + p.y) / 0.008, 0.0), 1.6);
    float core = exp(-dot(point, point) / 0.000012);
    float horizontalWidth = max(0.00055 + 0.0014 * exp(-p.x * 200.0), fwidth(point.y) * 0.65);
    float verticalWidth = max(0.00055 + 0.0014 * exp(-p.y * 200.0), fwidth(point.x) * 0.65);
    float horizontalLength = rayLength * (1.0 + oscillation);
    float verticalLength = rayLength * (1.0 - oscillation);
    float horizontal = exp(-p.y / horizontalWidth) * exp(-p.x / (horizontalLength * 0.28))
      * (1.0 - smoothstep(horizontalLength * 0.45, horizontalLength, p.x));
    float vertical = exp(-p.x / verticalWidth) * exp(-p.y / (verticalLength * 0.28))
      * (1.0 - smoothstep(verticalLength * 0.45, verticalLength, p.y)) * uVerticalStreaks;
    // A shorter, Gaussian-soft diagonal cross sits behind the sharp needles.
    vec2 diagonalPoint = vec2(point.x + point.y, point.y - point.x) * 0.70710678;
    vec2 diagonal = abs(diagonalPoint);
    vec2 diagonalWidth = max(
      vec2(0.0025) + 0.002 * exp(-diagonal * 180.0),
      fwidth(diagonalPoint.yx) * 1.1
    );
    vec2 diagonalLength = rayLength * (1.0 + 0.25 * mainStar)
      * vec2(1.0 + oscillation, 1.0 - oscillation);
    vec2 diagonalRays = exp(-pow(diagonal.yx / diagonalWidth, vec2(2.0)))
      * exp(-diagonal / (diagonalLength * 0.18))
      * (1.0 - smoothstep(diagonalLength * 0.25, diagonalLength * 0.68, diagonal));
    float fineRays = 0.0;
    if (mainStar > 0.0) {
      // Fold the eight octants onto the ray halfway between each pair of spikes.
      vec2 octant = vec2(max(p.x, p.y), min(p.x, p.y));
      float across = dot(octant, vec2(-0.38268343, 0.92387953));
      float width = max(0.0012, max(fwidth(point.x), fwidth(point.y)) * 0.65);
      float reach = rayLength * (1.0 + oscillation);
      fineRays = exp(-across * across / (width * width)) * exp(-radius / (reach * 0.15))
        * (1.0 - smoothstep(reach * 0.24, reach * 0.48, radius)) * mainStar;
    }
    float glow = exp(-radius * 135.0) * 0.65 + exp(-radius * 55.0) * 0.035;
    vec3 rayColor = mix(tint, vec3(1.0), 0.36);
    return vec3(diamond * 7.0 + core * 5.0)
      + rayColor * (horizontal + vertical) * 3.8 * uCrossFlares
      + tint * (diagonalRays.x + diagonalRays.y) * (0.42 + 0.10 * mainStar) * uCrossFlares
      + tint * fineRays * 0.32 * uCrossFlares
      + tint * glow;
  }

  void mainImage(
    const in vec4 inputColor,
    const in vec2 uv,
    out vec4 outputColor
  ) {
    vec3 base = inputColor.rgb;
    vec2 source = aspectCorrect(uv - uCenter);
    float sourceDistance = length(source);
    float pulse = mix(1.0, 0.965 + 0.035 * sin(uTime * uPulseSpeed), uAnimated);

    float core = exp(-sourceDistance * 38.0) * 0.58;
    float halo = exp(-sourceDistance * 11.5) * uHalo;
    halo += softRing(source, 0.105, 0.006) * 0.05 * uHalo;

    float horizontalWindow = 1.0 - smoothstep(
      uStreakLength * 0.72,
      uStreakLength,
      abs(source.x)
    );
    float verticalWindow = 1.0 - smoothstep(
      uStreakLength * 0.72,
      uStreakLength,
      abs(source.y)
    );
    horizontalWindow = mix(horizontalWindow, 1.0, step(0.99, uStreakLength));
    verticalWindow = mix(verticalWindow, 1.0, step(0.99, uStreakLength));
    float horizontalStreak = exp(-abs(source.y) * 310.0)
      * exp(-abs(source.x) * 7.5) * horizontalWindow;
    float softHorizontalStreak = exp(-abs(source.y) * 78.0)
      * exp(-abs(source.x) * 5.2) * horizontalWindow * 0.16;
    float verticalStreak = exp(-abs(source.x) * 310.0)
      * exp(-abs(source.y) * 7.5) * verticalWindow;
    float softVerticalStreak = exp(-abs(source.x) * 78.0)
      * exp(-abs(source.y) * 5.2) * verticalWindow * 0.16;
    float streak = (
      horizontalStreak +
      softHorizontalStreak +
      (verticalStreak + softVerticalStreak) * uVerticalStreaks
    ) * uStreaks * uCrossFlares;

    vec2 opticalAxis = vec2(0.5) - uCenter;
    float centeredSource = 1.0 - smoothstep(0.035, 0.16, length(opticalAxis));
    opticalAxis += vec2(-0.22, 0.09) * centeredSource;
    vec2 ghostA = aspectCorrect(uv - (uCenter + opticalAxis * 0.82));
    vec2 ghostB = aspectCorrect(uv - (uCenter + opticalAxis * 1.38));
    vec2 ghostC = aspectCorrect(uv - (uCenter + opticalAxis * 1.82));
    float ghosts = 0.0;
    ghosts += softDisc(ghostA, 0.016, 0.014) * 0.18;
    ghosts += softRing(ghostB, 0.046, 0.006) * 0.11;
    ghosts += softDisc(ghostC, 0.025, 0.02) * 0.08;
    ghosts *= uGhosts;

    float flare = (core + halo + streak + ghosts) * uIntensity * pulse;
    vec3 secondary = vec3(0.0);
    float secondaryDirtHalo = 0.0;
    for (int i = 0; i < 5; i++) {
      vec3 secondaryLight = uStarburst > 0.5
        ? starburstFlare(uSecondaryCenters[i], uv, uSecondaryColors[i], uSecondaryScales[i], uRayOscillation[i])
        : vec3(0.956) * secondaryFlare(uSecondaryCenters[i], uv);
      secondary += secondaryLight
        * uSecondaryVisibility[i];
      secondaryDirtHalo += exp(
        -length(aspectCorrect(uv - uSecondaryCenters[i])) * 10.0
      ) * uSecondaryVisibility[i];
    }
    secondary *= uIntensity * uSecondaryIntensity;
    vec3 flareColor = (vec3(0.956) * flare * uVisibility + secondary) * uFlareEnabled;

    vec3 opticalColor = base + flareColor;
    if (uDirtyGlassEnabled == 0.0) {
      outputColor = vec4(max(opticalColor, vec3(0.0)), inputColor.a);
      return;
    }

    float luminance = dot(opticalColor, vec3(0.2126, 0.7152, 0.0722));
    float reveal = smoothstep(0.025, 0.72, luminance);
    vec2 glassUv = vec2(uv.x * uAspect, uv.y);

    float broadDirt = astraFbm(glassUv * 2.15 + vec2(1.37, 7.91));
    float fineDirt = astraFbm(glassUv * 8.4 + vec2(12.4, 3.2));
    float smudges = astraSmudge(uv, vec2(0.25, 0.68), vec2(2.1, 5.4));
    smudges += astraSmudge(uv, vec2(0.76, 0.31), vec2(3.6, 2.2)) * 0.8;
    float dirtPattern = clamp(
      (broadDirt - 0.5) * 1.15 +
      (fineDirt - 0.5) * 0.42 +
      smudges * 0.32,
      -0.55,
      0.75
    );
    float proceduralDirt = smoothstep(-0.32, 0.46, dirtPattern);
    vec2 driftingDirtUv = uv - 0.5;
    float dirtRotationCos = cos(uDirtTextureRotation);
    float dirtRotationSin = sin(uDirtTextureRotation);
    driftingDirtUv = mat2(
      dirtRotationCos,
      -dirtRotationSin,
      dirtRotationSin,
      dirtRotationCos
    ) * driftingDirtUv;
    driftingDirtUv += uDirtTextureOffset;
    vec2 dirtTextureUv = clamp(coverTextureUv(
      driftingDirtUv + 0.5,
      uAspect,
      uDirtTextureAspect
    ), vec2(0.001), vec2(0.999));
    vec3 dirtTextureColor = texture2D(uDirtTexture, dirtTextureUv).rgb;
    float dirtTextureLuminance = dot(
      dirtTextureColor,
      vec3(0.2126, 0.7152, 0.0722)
    );
    float photographicDirt = smoothstep(0.1, 0.72, dirtTextureLuminance);
    float textureDirtAmount = uTextureDirt * uDirtyGlassEnabled;
    float proceduralDirtAmount = uProceduralDirt * uDirtyGlassEnabled;
    float dirtMask = clamp(
      photographicDirt * textureDirtAmount +
      proceduralDirt * proceduralDirtAmount,
      0.0,
      1.0
    );
    float dirtVariation = clamp(
      (photographicDirt - 0.4) * textureDirtAmount +
      (proceduralDirt - 0.4) * proceduralDirtAmount,
      -0.7,
      0.9
    );
    float dirtReveal = smoothstep(0.008, 0.2, luminance)
      * (1.0 - smoothstep(0.9, 3.0, luminance) * 0.68);
    float primaryDirtHalo = exp(-sourceDistance * 6.5) * uVisibility;
    float dirtHalo = (
      primaryDirtHalo + secondaryDirtHalo * uSecondaryIntensity
    ) * uIntensity * uFlareEnabled;

    vec2 warpField = vec2(
      astraFbm(glassUv * 3.1 + vec2(3.7, 1.2)),
      astraFbm(glassUv * 3.1 + vec2(9.1, 6.4))
    ) - 0.5;
    vec2 warp = warpField
      * vec2(1.0 / max(uAspect, 0.001), 1.0)
      * uDistortion * 0.004;
    vec3 warpedBase = texture2D(
      inputBuffer,
      clamp(uv + warp, vec2(0.001), vec2(0.999))
    ).rgb;
    opticalColor += (warpedBase - base)
      * reveal * uDirtyGlassEnabled * 0.55;
    opticalColor *= 1.0 + dirtVariation
      * dirtReveal * 0.82;
    opticalColor += vec3(max(dirtVariation, 0.0))
      * dirtReveal
      * (0.022 + min(luminance, 0.8) * 0.055);
    opticalColor += vec3(0.956)
      * dirtHalo
      * dirtMask * 0.14;

    float grain = astraHash(floor(uv * vec2(1536.0, 1024.0)));
    opticalColor += vec3((grain - 0.5) * uGrain)
      * (0.18 + reveal * 0.82) * uDirtyGlassEnabled;

    outputColor = vec4(max(opticalColor, vec3(0.0)), inputColor.a);
  }
`;
class z extends v.x {
  dirtDriftOffset = new s.wq();
  dirtDriftTarget = new s.wq();
  dirtDriftRotation = 0;
  projectedPosition = new s.cE();
  sourceWorldPosition = new s.cE();
  occlusionRay = new s.zx();
  occlusionNdc = new s.wq();
  occlusionHit = new s.cE();
  occlusionSpheres = [];
  occluderCount = 0;
  secondaryProjectedPositions = Array.from({ length: 5 }, () => new s.cE());
  aspect = 1;
  animated = true;
  intensity = w.intensity;
  intensityScale = 1;
  constructor(a, b2, c2 = x) {
    let d;
    super("AstraLensFlare", y, { blendFunction: v.d.NORMAL, uniforms: /* @__PURE__ */ new Map([["uAnimated", new s.MY(1)], ["uAspect", new s.MY(1)], ["uCenter", new s.MY(new s.wq(0.5, 0.5))], ["uDirtTexture", new s.MY(b2)], ["uDirtTextureAspect", new s.MY((d = b2.image, !d?.width || !d.height ? 2 / 3 : d.width / d.height))], ["uDirtTextureOffset", new s.MY(new s.wq())], ["uDirtTextureRotation", new s.MY(0)], ["uDirtyGlassEnabled", new s.MY(+!!c2.enabled)], ["uDistortion", new s.MY(c2.distortion)], ["uFlareEnabled", new s.MY(+!!a.enabled)], ["uCrossFlares", new s.MY(+(false !== a.crossFlares))], ["uStarburst", new s.MY(+("starburst" === a.profile))], ["uStarburstScale", new s.MY(a.secondaryScale ?? 1)], ["uMaxStarburstRadius", new s.MY(a.maxStarburstRadius ?? 0)], ["uViewportHeight", new s.MY(1)], ["uGhosts", new s.MY(a.ghosts)], ["uGrain", new s.MY(c2.grain)], ["uHalo", new s.MY(a.halo)], ["uIntensity", new s.MY(a.intensity)], ["uProceduralDirt", new s.MY(c2.procedural)], ["uSecondaryCenters", new s.MY(Array.from({ length: 5 }, () => new s.wq(-2, -2)))], ["uSecondaryIntensity", new s.MY(a.secondary)], ["uRayOscillation", new s.MY(new Float32Array(5))], ["uSecondaryScales", new s.MY(Array.from({ length: 5 }, () => 1))], ["uSecondaryColors", new s.MY(Array.from({ length: 5 }, () => new s.Es(0.956, 0.956, 0.956)))], ["uSecondaryVisibility", new s.MY(Array.from({ length: 5 }, () => 0))], ["uStreakLength", new s.MY(a.streakLength)], ["uStreaks", new s.MY(a.streaks)], ["uTime", new s.MY(0)], ["uPulseSpeed", new s.MY(0.82)], ["uTextureDirt", new s.MY(c2.texture)], ["uVerticalStreaks", new s.MY(a.verticalStreaks)], ["uVisibility", new s.MY(1)]]) }), this.setConfig(a), this.setDirtyGlass(c2);
  }
  setConfig(a) {
    this.animated = a.animated, this.uniform("uAnimated").value = +!!this.animated, this.uniform("uFlareEnabled").value = +!!a.enabled, this.uniform("uCrossFlares").value = +(false !== a.crossFlares), this.uniform("uStarburst").value = +("starburst" === a.profile), this.uniform("uStarburstScale").value = a.secondaryScale ?? 1, this.uniform("uMaxStarburstRadius").value = a.maxStarburstRadius ?? 0, this.uniform("uGhosts").value = a.ghosts, this.uniform("uHalo").value = a.halo, this.intensity = a.intensity, this.updateIntensity(), this.uniform("uSecondaryIntensity").value = a.secondary, this.uniform("uStreakLength").value = a.streakLength, this.uniform("uStreaks").value = a.streaks, this.uniform("uVerticalStreaks").value = a.verticalStreaks;
  }
  setIntensityScale(a) {
    this.intensityScale = s.rB.clamp(a, 0, 1), this.updateIntensity();
  }
  setDirtyGlass(a) {
    this.uniform("uDirtyGlassEnabled").value = +!!a.enabled, this.uniform("uDistortion").value = a.distortion, this.uniform("uGrain").value = a.grain, this.uniform("uProceduralDirt").value = a.procedural, this.uniform("uTextureDirt").value = a.texture;
  }
  updateDirtDrift(a, b2, c2, d, e, f, g2 = false) {
    let h2 = e.drift && !f ? s.rB.clamp(e.driftStrength, 0, 1) : 0;
    this.dirtDriftTarget.set(-(0.032 * Math.sin(b2 + 0.35 * c2)) * h2, 0.032 * Math.sin(a - 0.2 * c2) * h2);
    let i2 = -(0.055 * Math.sin(c2 + 0.5 * b2)) * h2, j2 = f || g2 ? 1 : 1 - Math.exp(-4 * d);
    this.dirtDriftOffset.lerp(this.dirtDriftTarget, j2), this.dirtDriftRotation = s.rB.lerp(this.dirtDriftRotation, i2, j2), this.uniform("uDirtTextureOffset").value.copy(this.dirtDriftOffset), this.uniform("uDirtTextureRotation").value = this.dirtDriftRotation;
  }
  setViewport(a, b2) {
    this.aspect = a / Math.max(b2, 1), this.uniform("uAspect").value = this.aspect, this.uniform("uViewportHeight").value = Math.max(b2, 1);
  }
  updateSources(a, b2, c2, d, e, f = 1, g2 = [], h2 = 0) {
    for (let a2 of (c2.updateMatrixWorld(), this.occluderCount = 0, g2)) {
      if (a2 && a2.visible) a2.updateWorldMatrix(true, false), a2.geometry.boundingSphere || a2.geometry.computeBoundingSphere(), a2.geometry.boundingSphere && ((this.occlusionSpheres[this.occluderCount] ??= new s.L0()).copy(a2.geometry.boundingSphere).applyMatrix4(a2.matrixWorld), this.occluderCount += 1);
    }
    a.getWorldPosition(this.sourceWorldPosition), this.projectedPosition.copy(this.sourceWorldPosition).project(c2);
    let i2 = this.projectedPosition.x, j2 = this.projectedPosition.y, k2 = Math.max(Math.abs(i2), Math.abs(j2)), l2 = 1 - s.rB.smoothstep(k2, 0.88, 1.08);
    this.uniform("uCenter").value.set(0.5 * i2 + 0.5, 0.5 * j2 + 0.5), this.uniform("uTime").value = e ? 0 : d, this.uniform("uPulseSpeed").value = h2 > 0 ? Math.max(1, Math.round(0.82 * h2 / (2 * Math.PI))) * Math.PI * 2 / h2 : 0.82, this.uniform("uAnimated").value = e || !this.animated ? 0 : 1, this.uniform("uVisibility").value = l2 * s.rB.clamp(f, 0, 1) * this.sourceOcclusionVisibility(this.sourceWorldPosition, this.projectedPosition, c2);
    let m = this.uniform("uSecondaryCenters").value, n = this.uniform("uSecondaryVisibility").value, o = this.uniform("uSecondaryColors").value, p = this.uniform("uRayOscillation").value, q = this.uniform("uSecondaryScales").value;
    for (let a2 = 0; a2 < 5; a2 += 1) {
      let f2 = b2[a2], g3 = this.secondaryProjectedPositions[a2], h3 = m[a2];
      if (!h3 || !g3) continue;
      if (!f2) {
        h3.set(-2, -2), n[a2] = 0;
        continue;
      }
      p[a2] = f2.userData.oscillateRays && !e ? 0.1 * Math.sin(d * Math.PI / 2) : 0, f2.getWorldPosition(this.sourceWorldPosition);
      let i3 = f2.userData.astraFlareColor;
      o[a2].set(i3 instanceof s.Es ? i3 : 16448250);
      let j3 = f2.userData.astraFlareScale;
      q[a2] = void 0 === j3 ? 1 : j3 * Math.max(1, f2.scale.x), g3.copy(this.sourceWorldPosition).project(c2);
      let k3 = Math.max(Math.abs(g3.x), Math.abs(g3.y)), l3 = s.rB.clamp(f2.scale.x, 0, 1);
      h3.set(0.5 * g3.x + 0.5, 0.5 * g3.y + 0.5), n[a2] = l3 * this.sourceOcclusionVisibility(this.sourceWorldPosition, g3, c2) * (1 - s.rB.smoothstep(k3, 0.88, 1.08));
    }
  }
  sourceOcclusionVisibility(a, b2, c2) {
    if (0 === this.occluderCount) return 1;
    this.occlusionNdc.set(b2.x, b2.y), this.occlusionRay.setFromCamera(this.occlusionNdc, c2);
    let d = this.occlusionRay.ray, e = d.origin.distanceTo(a);
    for (let a2 = 0; a2 < this.occluderCount; a2 += 1) {
      let b3 = this.occlusionSpheres[a2];
      if (!b3) continue;
      let c3 = d.intersectSphere(b3, this.occlusionHit);
      if (c3 && d.origin.distanceTo(c3) < e - 1e-4) return 0;
    }
    return 1;
  }
  uniform(a) {
    return this.uniforms.get(a);
  }
  updateIntensity() {
    this.uniform("uIntensity").value = this.intensity * this.intensityScale;
  }
}
let A = [{ colors: ["#6DCBF4", "#7AB1FE", "#F87915", "#FA994C", "#F5F6FB"], id: "astra", label: "Astra" }, { colors: ["#47E2C2", "#6DCBF4", "#B06DFF", "#E96AC8", "#F5F6FB"], id: "aurora", label: "Aurora" }, { colors: ["#F7CB59", "#FA994C", "#F67576", "#B06DFF", "#F5F6FB"], id: "ember", label: "Ember" }], B = "astra", C = { astra: A[0].colors.map((a) => new s.Es(a)), aurora: A[1].colors.map((a) => new s.Es(a)), ember: A[2].colors.map((a) => new s.Es(a)) }, D = /* @__PURE__ */ new Map(), E = new s.Es(1, 1, 1), F = [0.08, 0.58, 0.22, 0.68, 0.44];
function G(a, b2, c2, d, e = B, f) {
  let g2 = (function(a2, b3, c3 = B, d2) {
    if (!a2) return E;
    let e2 = (function(a3, b4) {
      if (!b4) return C[a3] ?? C[B];
      let c4 = b4.join(","), d3 = D.get(c4);
      if (d3) return d3;
      let e3 = b4.map((a4) => new s.Es(a4));
      return D.set(c4, e3), e3;
    })(c3, d2);
    return b3 < 0.36 ? e2[0] ?? E : b3 < 0.52 ? e2[1] ?? E : b3 < 0.64 ? e2[2] ?? E : b3 < 0.74 ? e2[3] ?? E : e2[4] ?? E;
  })(c2, d, e, f);
  a[b2] = g2.r, a[b2 + 1] = g2.g, a[b2 + 2] = g2.b;
}
let H = "data-astra-path-shape", I = `[${H}]`, J = { intensity: 0.7, levels: 5, luminanceSmoothing: 0.18, luminanceThreshold: 0.62, mipmapBlur: true, radius: 0.72 }, K = { ...x, texture: 0.33 }, L = { density: 4, densityFalloff: 0.22, flowInward: true, flowSpeed: 0.8, intensity: 1.35, scatter: 0.4, size: 2.05, smallSize: 1, largeSize: 1, sizeFalloff: 0.45, twinkleSpeed: 0.62 }, M = { ...w, intensity: 0.28, secondary: 0.55, streakLength: 0.03485, verticalStreaks: 1 }, N = `
  varying float vBrightness;
  varying vec3 vColor;
  varying float vLens;
  varying float vOpacity;
  varying float vRayStrength;

  void main() {
    vec2 point = (gl_PointCoord - vec2(0.5)) * 2.0;
    float distanceToCenter = length(point);
    float disc = 1.0 - smoothstep(0.08, 1.0, distanceToCenter);
    float core = pow(disc, 2.2);
    float horizontalRay = exp(-abs(point.y) * 28.0)
      * (1.0 - smoothstep(0.18, 1.0, abs(point.x)));
    float verticalRay = exp(-abs(point.x) * 28.0)
      * (1.0 - smoothstep(0.18, 1.0, abs(point.y)));
    float rays = max(horizontalRay, verticalRay) * 0.28 * vRayStrength;
    float alpha = max(core, rays) * vOpacity;

    if (alpha <= 0.001) {
      discard;
    }

    float whiteCore = core
      * smoothstep(0.9, 2.8, vBrightness)
      * 0.82;
    float colorEnergy = 1.0
      - min(vColor.r, min(vColor.g, vColor.b));
    vec3 emission = mix(vColor, vec3(1.0), whiteCore)
      * vBrightness
      * (1.0 + colorEnergy * 0.42);
    gl_FragColor = vec4(emission, alpha);
  }
`;
;
function Q(a, b2 = 1, c2 = 0) {
  let d = Math.min(Math.max((3.3 * a - 0.5) / 2.8, 0), 1);
  return Math.atan2(b2, c2) * (d * d * d * (d * (6 * d - 15) + 10) - 1);
}
function R(a, b2, c2) {
  let d = Math.min(Math.max((a - b2) / (c2 - b2), 0), 1);
  return d * d * d * (d * (6 * d - 15) + 10);
}
function S(a) {
  let b2 = 4.8 * Math.min(Math.max(a, 0), 1), c2 = R(b2, 0.45, 4.8);
  return { expansion: c2, scatter: R(b2, 1.45, 4.8), flare: 1 - R(b2, 0.45, 1.1), bodies: { brightness: 0.35 + 0.65 * c2, sunWhiteHeat: 1 - R(b2, 0.45, 3.6), scale: 0.035 + 0.965 * c2, separation: 0.7, rotation: 1 - R(b2, 1.8, 4.8), center: c2 } };
}
function T(a, b2, c2) {
  let d = ((a / b2 + c2) % 1 + 1) % 1, e = (a2) => {
    let b3 = Math.min(Math.max(a2, 0), 1);
    return b3 * b3 * (3 - 2 * b3);
  };
  return { age: d, seconds: (d - 0.5) * b2, opacity: e(d / 0.1) * e((1 - d) / 0.1) };
}
let U = `
  uniform float uOrbitAge;

  vec2 whirlPosition(vec2 position, float seed, float depth) {
    if (uOrbitAge >= 1.0) return position;
    vec2 scale = vec2(1.0, 0.62);
    vec2 p = position / scale;
    float radius = length(p);
    float lag = 0.10 * seed + 0.05 * depth;
    float t = smoothstep(lag, 0.82 + lag, uOrbitAge);
    float wave = sin(3.14159265 * t);
    float tide = wave * wave;
    // Inner stars move ahead of the outer sky. Each completes its turn with
    // zero angular velocity, directly on its ordinary moving trajectory.
    float current = (1.0 - smoothstep(2.0, 11.0, radius)) * 1.65
      + seed * 0.9 - depth * 0.65;
    float angle = 6.2831853 * t + tide * current;
    float c = cos(angle), s = sin(angle);
    float drift = sin(angle + seed * 6.2831853);
    float gatheredRadius = 2.8 + 0.50 * radius + 2.1 * seed + 0.70 * drift;
    vec2 swept = mat2(c, s, -s, c) * (p / max(radius, 0.001));
    return swept * mix(radius, gatheredRadius, tide) * scale;
  }
`, V = 9.7 / 325, W = s.rB.degToRad(-52), X = { accretionRatio: 0.42, ambientAmount: 0.04, ambientSpeed: 0.55, coreIntensity: 1.45, duration: 8, exhaleStrength: 0.42, inwardStrength: 1.2, propagationSoftness: 0.16, settleDuration: 1.2, startScale: 0.58 }, Y = { duration: 8, growthSpeed: 0.55, softness: 0.075, startZoom: 4 }, Z = { depthDisplacement: 0.5, followDamping: 12, illumination: 0.55, magnification: 0.18, rotationLag: 0.68, radius: 156 }, $ = { density: 0.55, driftSpeed: 0.2, enabled: true, intensity: 2, reach: 0.17, spread: 0.4, tightSpread: 0.03 }, _ = [{ depth: 0.62, phase: 0.16, speed: 0.025, strong: true }, { depth: -0.46, phase: 0.72, speed: -0.018, strong: false }, { depth: 0.78, phase: 0.38, speed: 0.021, strong: true }, { depth: -0.7, phase: 0.58, speed: -0.016, strong: false }, { depth: 0.42, phase: 0.08, speed: 0.03, strong: true }], aa = `<svg viewBox="0 0 231 325" xmlns="http://www.w3.org/2000/svg">${["M128.472 2.36011C65.4727 24.3601 10.7725 93.1601 9.97246 162.36C8.97246 248.86 79.4138 262.86 87.9725 262.86C116.973 262.86 135.973 244.36 135.973 221.36C135.973 189.86 102.973 193.86 102.973 209.36", "M224.973 31.8602C132.473 3.86011 29.9727 75.8601 29.9727 159.86C29.9727 247.86 98.4726 259.86 126.473 247.86", "M126.473 215.359C124.639 222.692 117.073 237.159 101.473 236.359C89.1905 235.729 76.0585 219.995 76.4724 195.859C76.4724 165.859 100.473 142.859 132.473 142.859C171.973 142.859 213.473 171.36 213.473 231.36C213.473 276.36 170.473 328.36 85.9727 316.86", "M106.973 237.36C81.9727 240.36 61.4727 222.86 61.4727 184.86C61.4727 153.36 91.9727 123.36 132.473 123.36C172.973 123.36 227.973 149.86 227.973 225.36C227.973 287.36 168.473 322.36 121.473 322.36C53.4727 322.36 10.9727 264.86 2.47266 208.36", "M114.973 211.36C114.973 225.86 92.4727 226.86 92.4727 205.36C92.4727 183.86 109.938 175.36 127.973 175.36C146.008 175.36 174.473 195.86 174.473 230.86C174.473 264.36 148.473 281.86 133.973 287.36C119.473 292.86 81.6727 296.56 54.4727 269.36"].map((a) => `<path d="${a}"/>`).join("")}</svg>`;
class ab extends s.c_ {
  source;
  depth;
  rotationDepth;
  depthPhase;
  layout;
  constructor(a, b2, c2, d, e) {
    super(), this.source = a, this.depth = b2, this.rotationDepth = c2, this.depthPhase = d, this.layout = e, this.arcLengthDivisions = 640;
  }
  getPoint(a, b2 = new s.cE()) {
    let c2 = s.rB.clamp(a, 0, 1), d = this.source.getPointAt(c2), e = Math.sin(c2 * Math.PI), f = Math.sin(c2 * Math.PI * 1.35 + this.depthPhase) * this.depth * this.rotationDepth * e;
    return b2.set((d.x - (this.layout?.centerX ?? 114.973)) * (this.layout ? this.layout.worldHeight / this.layout.height : V), ((this.layout?.centerY ?? 211.36) - d.y) * (this.layout ? this.layout.worldHeight / this.layout.height : V), f);
  }
}
function ac({ pathLayout: a, backgroundColor: h2 = "#000000", ariaLabel: i2, sceneContent: j2, sceneOccluders: k2, paused: l2 = false, trailDispersion: m = 0, minimumParticleSize: n = 0, accretionExhale: o = X, animationPlaying: p = true, animationPreset: r = "legacy-zoom", animationRestartKey: t2 = 0, bloomIntensity: u2 = 0.7, sunBloomIntensity: v2 = 0.7, sunSurfaceSpeed: w2 = 1, sunLensFlare: x2 = true, className: y2 = "", sceneFrame: z2, colorMode: C2 = true, colorPalette: D2 = B, colorPaletteColors: E2 = (function(a2) {
  return A.find((b2) => b2.id === a2)?.colors ?? A[0].colors;
})(D2), dirtyGlass: F2 = K, faceForward: G2 = true, grow: J2 = Y, interaction: N2 = Z, interactionMode: P2 = "rotate", lensFlare: Q2 = M, loop: R2, manualRendering: S2 = false, pixelRatio: T2, renderDriver: U2, orbitalDust: V2 = $, pathShapeScatter: W2 = 1, horizontalRotationOnly: _2 = false, rotationDispersion: aa2 = false, maxExpansion: ab2 = 1.25, rotationDepth: af2 = 1.4, scrollDisperseDistance: ag2 = 800, scrollEffects: ah2 = false, scrollStarDriftSpeed: ai2 = 1, scrollStartOffset: aj2 = 0, scrollTextFadeDistance: ak2 = 200, showCenterCluster: al2 = true, showCelestialBodies: am2 = false, showLabels: an2 = true, stars: ao2 = L }) {
  let ar2 = [1, 1.5], as2 = (0, c.useRef)(null), at2 = (0, c.useRef)(new s.wq()), au2 = (0, c.useRef)(false), av2 = (0, c.useRef)(null), aw2 = (0, c.useRef)({ pointerId: -1, x: 0, y: 0 }), ax2 = (0, c.useRef)(null), ay2 = (0, c.useRef)(null), az2 = (0, c.useRef)(0), aA2 = (0, c.useRef)([]), aB2 = (0, c.useRef)({ centerNdc: new s.wq(), id: null, samples: null, sizeNdc: new s.wq(), strength: 0 }), aC2 = (0, c.useRef)({ stroke: null, active: false, x: 0, y: 0 }), [aD2, aE2] = (0, c.useState)(false), aF2 = (function() {
    let [a2, b2] = (0, c.useState)(false);
    return (0, c.useEffect)(() => {
      let a3 = window.matchMedia("(prefers-reduced-motion: reduce)"), c2 = () => b2(a3.matches);
      return c2(), a3.addEventListener("change", c2), () => a3.removeEventListener("change", c2);
    }, []), a2;
  })(), aG2 = (function(a2) {
    let [b2, d] = (0, c.useState)(true);
    return (0, c.useEffect)(() => {
      let b3 = a2.current;
      if (!b3) return;
      let c2 = new IntersectionObserver(([a3]) => d(a3.isIntersecting), { rootMargin: "120px" });
      return c2.observe(b3), () => c2.disconnect();
    }, [a2]), b2;
  })(as2), aH2 = (function() {
    let [a2, b2] = (0, c.useState)(() => "u" < typeof document || !document.hidden);
    return (0, c.useEffect)(() => {
      let a3 = () => b2(!document.hidden);
      return document.addEventListener("visibilitychange", a3), () => document.removeEventListener("visibilitychange", a3);
    }, []), a2;
  })(), aI2 = !l2 && !aF2 && aG2 && aH2, aJ2 = (a2) => {
    const touch = a2.touches;
    if (touch && touch.length !== 1) return aK2();
    let b2 = scenePointer(touch ? touch[0] : a2, a2.currentTarget);
    if ("hover-drift" === P2) {
      let c2 = b2.x, d = b2.y, e = aC2.current.stroke, f = s.rB.clamp;
      aC2.current.stroke = { x: c2, y: d, dx: e ? f(e.dx + f(c2 - e.x, -60, 60), -80, 80) : 0, dy: e ? f(e.dy + f(d - e.y, -60, 60), -80, 80) : 0 };
    }
    aC2.current.active = true, aC2.current.x = b2.x / Math.max(b2.width, 1) * 2 - 1, aC2.current.y = 1 - 2 * b2.y / Math.max(b2.height, 1), av2.current?.();
  }, aK2 = () => {
    aC2.current.stroke = null, aC2.current.active = false, av2.current?.();
  }, aL2 = (a2, b2) => {
    aw2.current.pointerId === a2 && (aw2.current.pointerId = -1, aE2(false), G2 && (at2.current.set(0, 0), au2.current = true, av2.current?.()), b2.hasPointerCapture(a2) && b2.releasePointerCapture(a2));
  };
  return (0, c.useEffect)(() => {
    aw2.current.pointerId = -1, at2.current.set(0, 0), au2.current = true, aC2.current.stroke = null, aC2.current.active = false, av2.current?.();
  }, [P2]), (0, c.useEffect)(() => {
    _2 && (at2.current.x = 0, av2.current?.());
  }, [_2]), (0, c.useEffect)(() => {
    let a2 = (a3) => {
      if (aF2 || "rotate" !== P2 || 0 !== a3.button || -1 !== aw2.current.pointerId) return;
      let b3 = aB2.current, c3 = aA2.current.find((a4) => a4.id === b3.id);
      if (!c3 || b3.strength <= 0.05) return;
      let d = c3.element.getBoundingClientRect();
      a3.clientX >= d.left && a3.clientX <= d.right && a3.clientY >= d.top && a3.clientY <= d.bottom && (aw2.current = { pointerId: a3.pointerId, x: a3.clientX, y: a3.clientY }, au2.current = false, aE2(true));
    }, b2 = (a3) => {
      if (aw2.current.pointerId !== a3.pointerId) return;
      let b3 = a3.clientX - aw2.current.x, c3 = a3.clientY - aw2.current.y;
      aw2.current.x = a3.clientX, aw2.current.y = a3.clientY, at2.current.y += 5e-3 * b3, _2 || (at2.current.x += 5e-3 * c3), av2.current?.();
    }, c2 = (a3) => {
      var b3;
      b3 = a3.pointerId, aw2.current.pointerId === b3 && (aw2.current.pointerId = -1, aE2(false), G2 && (at2.current.set(0, 0), au2.current = true, av2.current?.()));
    };
    return window.addEventListener("pointerdown", a2), window.addEventListener("pointermove", b2), window.addEventListener("pointerup", c2), window.addEventListener("pointercancel", c2), () => {
      window.removeEventListener("pointerdown", a2), window.removeEventListener("pointermove", b2), window.removeEventListener("pointerup", c2), window.removeEventListener("pointercancel", c2);
    };
  }, [G2, _2, P2, aF2]), (0, c.useEffect)(() => {
    let a2 = 0, b2 = () => {
      aA2.current = Array.from(document.querySelectorAll(I)).flatMap((a3, b3) => {
        let c3 = a3.querySelector("svg"), d = c3?.viewBox.baseVal;
        if (!c3 || !d || d.width <= 0 || d.height <= 0) return [];
        let e = c3.getScreenCTM(), f = Array.from(c3.querySelectorAll("path")).map((a4) => {
          try {
            let b4 = a4.getTotalLength(), c4 = a4.getScreenCTM(), d2 = e && c4 ? e.inverse().multiply(c4) : null;
            return b4 > 0 ? { length: b4, matrix: d2, path: a4 } : null;
          } catch {
            return null;
          }
        }).filter((a4) => null !== a4), g2 = f.reduce((a4, b4) => a4 + b4.length, 0);
        if (g2 <= 0) return [];
        let h3 = new Float32Array(4096), i3 = 0, j3 = 0;
        for (let a4 = 0; a4 < 1024; a4 += 1) {
          let b4 = (a4 + 0.5) / 1024 * g2;
          for (; i3 < f.length - 1 && b4 > j3 + f[i3].length; ) j3 += f[i3].length, i3 += 1;
          let c4 = f[i3], e2 = c4.path.getPointAtLength(b4 - j3), k3 = c4.matrix ? new DOMPoint(e2.x, e2.y).matrixTransform(c4.matrix) : e2, l3 = 4 * a4, m2 = j3 / g2, n2 = (j3 + c4.length) / g2;
          h3[l3] = (k3.x - d.x) / d.width - 0.5, h3[l3 + 1] = 0.5 - (k3.y - d.y) / d.height, h3[l3 + 2] = m2, h3[l3 + 3] = n2;
        }
        return [{ aspectRatio: d.width / d.height, element: a3, id: `${a3.dataset.astraPathShape || "shape"}-${b3}`, samples: h3 }];
      });
    }, c2 = new MutationObserver(() => {
      window.cancelAnimationFrame(a2), a2 = window.requestAnimationFrame(b2);
    });
    return b2(), c2.observe(document.body, { attributeFilter: [H, "d", "viewBox"], attributes: true, childList: true, subtree: true }), () => {
      window.cancelAnimationFrame(a2), c2.disconnect();
    };
  }, []), (0, c.useEffect)(() => {
    let a2 = () => {
      let a3 = window.scrollY - Math.max(aj2, 0), b2 = ah2 ? aF2 ? 1 : Math.max(a3 / Math.max(ag2, 1), 0) : 0, c2 = Math.max(a3 / Math.max(ak2, 1), 0), d = ah2 ? aF2 ? 0 : 1 - s.rB.smootherstep(c2, 0, 1) : 1;
      (function(a4, b3, c3) {
        if (!c3 || 0 === a4.length) {
          b3.strength = 0;
          return;
        }
        let d2 = Math.max(window.innerWidth, 1), e = Math.max(window.innerHeight, 1), f = null, g2 = null, h3 = 0;
        for (let b4 of a4) {
          let a5 = b4.element.getBoundingClientRect(), c4 = (e - a5.top) / Math.max(e + a5.height, 1), d3 = s.rB.smootherstep(c4, 0.05, 0.28) * (1 - s.rB.smootherstep(c4, 0.72, 0.95));
          d3 > h3 && (f = a5, h3 = d3, g2 = b4);
        }
        if (!g2 || !f || h3 <= 0) {
          b3.strength = 0;
          return;
        }
        let i3 = f.width / Math.max(f.height, 1) > g2.aspectRatio ? f.height * g2.aspectRatio : f.width, j3 = i3 / g2.aspectRatio;
        b3.centerNdc.set((f.left + 0.5 * f.width) / d2 * 2 - 1, 1 - (f.top + 0.5 * f.height) / e * 2), b3.id = g2.id, b3.samples = g2.samples, b3.sizeNdc.set(i3 / d2 * 2, j3 / e * 2), b3.strength = h3;
      })(aA2.current, aB2.current, ah2 && !aF2), az2.current = b2, ax2.current && (ax2.current.style.opacity = String(d)), ay2.current && (ay2.current.style.opacity = String(d)), av2.current?.();
    };
    if (a2(), ah2 && !aF2) return window.addEventListener("resize", a2), window.addEventListener("scroll", a2, { passive: true }), () => {
      window.removeEventListener("resize", a2), window.removeEventListener("scroll", a2);
    };
  }, [aF2, ag2, ah2, aj2, ak2]), (0, b.jsxs)("div", { className: O.default.root, "data-dragging": aD2 ? "true" : void 0, "data-interaction": P2, "data-interactive": aF2 || "none" === P2 ? void 0 : "true", onPointerCancel: (a2) => {
    if (a2.pointerType === 'touch' && P2 === 'hover-drift') return;
    aK2(), aL2(a2.pointerId, a2.currentTarget);
  // Touch events continue after native scrolling cancels pointer events.
  }, onTouchStart: aJ2, onTouchMove: aJ2, onTouchEnd: aK2, onTouchCancel: aK2,
  onPointerDown: (a2) => {
    if (!aF2 && 0 === a2.button && -1 === aw2.current.pointerId) {
      if ("depth-lens" === P2) {
        aJ2(a2), a2.currentTarget.setPointerCapture(a2.pointerId);
        return;
      }
      "rotate" === P2 && (aw2.current = { pointerId: a2.pointerId, x: a2.clientX, y: a2.clientY }, au2.current = false, a2.currentTarget.setPointerCapture(a2.pointerId), aE2(true));
    }
  }, onPointerMove: (a2) => {
    if (P2 === 'hover-drift' && a2.pointerType === 'touch') return;
    if ("hover-drift" === P2 && (0 !== a2.buttons || "mouse" !== a2.pointerType)) return void aK2();
    if (!aF2 && ("depth-lens" === P2 || "hover-drift" === P2 && "mouse" === a2.pointerType)) return void aJ2(a2);
    if (aF2 || aw2.current.pointerId !== a2.pointerId) return;
    let b2 = a2.clientX - aw2.current.x, c2 = a2.clientY - aw2.current.y;
    aw2.current.x = a2.clientX, aw2.current.y = a2.clientY, at2.current.y += 5e-3 * b2, _2 || (at2.current.x += 5e-3 * c2), av2.current?.();
  }, onPointerLeave: (event) => {
    if (event.pointerType === 'touch' && P2 === 'hover-drift') return;
    ("depth-lens" === P2 || "hover-drift" === P2) && aK2();
  }, onPointerUp: (a2) => {
    if ("depth-lens" === P2) {
      "mouse" !== a2.pointerType && aK2(), a2.currentTarget.hasPointerCapture(a2.pointerId) && a2.currentTarget.releasePointerCapture(a2.pointerId);
      return;
    }
    aL2(a2.pointerId, a2.currentTarget);
  }, ref: as2, role: "img", children: [(0, b.jsx)(g.f, { resize: { offsetSize: true }, "aria-hidden": "true", camera: { far: 40, near: 0.1, position: [0, 1.2, 12] }, className: O.default.canvas, dpr: void 0 === T2 ? ar2 : Math.min(T2, ar2[1]), fallback: null, frameloop: S2 ? "never" : aI2 ? "always" : "demand", gl: { alpha: false, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: S2, toneMapping: s.c2, toneMappingExposure: 1 }, onCreated: ({ gl: a2 }) => {
    a2.outputColorSpace = s.nj, a2.setClearColor(0, 1);
  }, orthographic: true, children: (0, b.jsx)(c.Suspense, { fallback: null, children: (0, b.jsx)(ae, { postprocessing: true, pathLayout: a, backgroundColor: h2, sceneContent: j2, sceneOccluders: k2, paused: l2, trailDispersion: m, minimumParticleSize: n, accretionExhale: o, animationPlaying: p, animationPreset: r, animationRestartKey: t2, bloomIntensity: u2, sunBloomIntensity: v2, sunSurfaceSpeed: w2, sunLensFlare: x2, sceneFrame: z2, colorMode: C2, colorPalette: D2, colorPaletteColors: E2, dirtyGlass: F2, grow: J2, interaction: N2, interactionMode: P2, lensFlare: Q2, loop: R2, orbitalDust: V2, pathShapeFrameRef: aB2, pathShapeScatter: W2, horizontalRotationOnly: _2, rotationDispersion: aa2, maxExpansion: ab2, pointerStateRef: aC2, reducedMotion: aF2, renderDriver: U2, requestRenderRef: av2, returningToFaceRef: au2, rotationDepth: af2, scrollEffects: ah2, scrollProgressRef: az2, scrollStarDriftSpeed: ai2, showCenterCluster: al2, showCelestialBodies: am2, stars: ao2, targetSpinRef: at2 }) }) }), null] });
}
function ae({ postprocessing: a, pathLayout: d, backgroundColor: e, sceneContent: f, sceneOccluders: g2, paused: i2, trailDispersion: k2, minimumParticleSize: l2, accretionExhale: m, animationPlaying: n, animationPreset: o, animationRestartKey: p, bloomIntensity: q, sunBloomIntensity: r, sunSurfaceSpeed: t2, sunLensFlare: v2, sceneFrame: w2, colorMode: x2, colorPalette: y2, colorPaletteColors: z2, dirtyGlass: A2, grow: B2, interaction: C2, interactionMode: D2, lensFlare: E2, loop: H2, orbitalDust: I2, pathShapeFrameRef: J2, pathShapeScatter: K2, horizontalRotationOnly: L2, rotationDispersion: M2, maxExpansion: N2, pointerStateRef: O2, reducedMotion: P2, renderDriver: R2, requestRenderRef: U2, returningToFaceRef: V2, rotationDepth: $2, scrollEffects: ac2, scrollProgressRef: ad, scrollStarDriftSpeed: ah2, showCenterCluster: aj2, showCelestialBodies: ao2, stars: ay2, targetSpinRef: az2 }) {
  let { camera: aA2, gl: aB2, invalidate: aC2, size: aD2 } = (0, j.f)(), aE2 = Math.max(w2?.height ?? aD2.height, 1), aF2 = d ? d.worldHeight * Math.max(1, d.width / d.height / (aD2.width / aE2)) : aD2.width / aE2 < 0.72 ? 12.7 : 10.9, aG2 = d?.cameraCenterY ?? 1.2, aH2 = aF2 * aD2.height / aE2, aI2 = (0, c.useRef)(null), aJ2 = (0, c.useRef)(null), aK2 = (0, c.useRef)(null), aL2 = (0, c.useRef)(null), aM2 = (0, c.useRef)(null), aN2 = (0, c.useRef)(null), aO2 = (0, c.useRef)(S(0).bodies), aP2 = (0, c.useRef)(0), aQ2 = (0, c.useRef)(0), aR2 = (0, c.useRef)(0), aS2 = (0, c.useRef)(0), aT2 = (0, c.useRef)(null), aU2 = (0, c.useRef)(0), aV2 = (0, c.useRef)("converge-tilt" === o ? 0.14 : 1), aW2 = (0, c.useRef)(1), aX = (0, c.useRef)(0), aY = (0, c.useMemo)(() => new s.cE(), []), aZ = (0, c.useMemo)(() => new s.cE(), []), a$ = (0, c.useMemo)(() => new s.as(), []), a_ = (0, c.useRef)(new s.wq()), a0 = (0, c.useRef)(0), a1 = (0, c.useRef)(0), a2 = (0, c.useRef)(new s.wq()), a3 = (0, c.useRef)(0), a4 = (0, c.useMemo)(() => new s.cE(), []), a5 = (0, c.useMemo)(() => new s.cE(), []), a6 = (0, c.useMemo)(() => new s.cE(), []), a7 = (0, c.useMemo)(() => new s.cE(), []), a8 = (0, c.useMemo)(() => new s.FS(), []), a9 = (0, c.useMemo)(() => new s.cE(), []), ba = (0, c.useMemo)(() => new s.cE(), []), bb = (0, c.useMemo)(() => new s.wq(), []), bc = (0, c.useMemo)(() => new s.wq(), []), bd = (0, c.useMemo)(() => new s.wq(), []), be = (0, c.useMemo)(() => {
    let a10;
    return (a10 = new s.U7(new Float32Array(4096), 1024, 1, s.W1, s.h5)).magFilter = s.VV, a10.minFilter = s.VV, a10.generateMipmaps = false, a10.needsUpdate = true, a10.wrapS = s.Jr, a10.wrapT = s.Jr, a10;
  }, []), bf = (0, c.useMemo)(() => {
    if ("u" < typeof DOMParser) return [];
    let a10 = d ? `<svg viewBox="0 0 ${d.width} ${d.height}" xmlns="http://www.w3.org/2000/svg">${d.paths.map((a11) => `<path d="${a11.d}"/>`).join("")}</svg>` : aa;
    return new u.f().parse(a10).paths.map((a11) => a11.subPaths[0]).filter((a11) => void 0 !== a11);
  }, [d]), bg = (0, c.useMemo)(() => (function(a10, b2, c2, d2, e2, f2, g3, h2, i3) {
    let j2 = new s.C9(), k3 = [], l3 = [], m2 = [], n2 = [], o2 = null;
    if (a10.forEach((a11, h3) => {
      let o3 = i3?.paths[h3] ?? _[h3];
      if (!o3) return;
      let p3 = new ab(a11, o3.depth, s.rB.clamp(b2, 0, 2), 0.82 * h3, i3), q3 = aw(p3, o3.speed, d2.flowInward), r2 = aw(p3, o3.speed, false), t3 = (function(a12, b3, c3, d3, e3, f3, g4, h4, i4) {
        let j3 = b3.strong ? 220 : 170, k4 = Math.max(8, Math.round(j3 * s.rB.clamp(e3.density, 0.25, 4))), l4 = k4 + Math.round(j3 * (b3.followupDensity ?? 0)), m3 = new Float32Array(3 * l4), n3 = new Float32Array(l4), o4 = new Float32Array(l4), p4 = new Float32Array(3 * l4), q4 = new Float32Array(l4), r3 = new Float32Array(l4), t4 = new Float32Array(l4), u3 = new Float32Array(l4), v4 = new Float32Array(l4), w4 = new Float32Array(l4), x4 = new Float32Array(l4), y4 = am(608135816 ^ (d3 + 1) * 2654435769), z3 = am(2752067618 ^ (d3 + 1) * 698298832), A3 = new s.cE(), B3 = new s.cE(), C3 = new s.cE(), D3 = new s.cE(), E3 = s.rB.clamp(e3.densityFalloff, 0, 1), H3 = s.rB.clamp(e3.scatter, 0, 0.45), I3 = (function(a13) {
          let b4 = new Float32Array(2048), c4 = new s.cE();
          for (let d5 = 0; d5 < 512; d5 += 1) {
            a13.getPointAt(d5 / 511, c4);
            let e4 = 4 * d5;
            b4[e4] = c4.x, b4[e4 + 1] = c4.y, b4[e4 + 2] = c4.z, b4[e4 + 3] = 1;
          }
          let d4 = new s.U7(b4, 512, 1, s.W1, s.h5);
          return d4.generateMipmaps = false, d4.magFilter = s.r8, d4.minFilter = s.r8, d4.needsUpdate = true, d4.wrapS = s.Jr, d4.wrapT = s.Jr, d4;
        })(a12), J3 = -1 / 0, K3 = 0, L3 = 0, M3 = 0.5, N3 = 0;
        for (let c4 = 0; c4 < l4; c4 += 1) {
          let d4 = y4(), i5 = av(d4, E3), j4 = as(i5, b3.fadeEnd);
          a12.getPointAt(i5, A3), a12.getTangentAt(i5, B3).normalize(), C3.set(-B3.y, B3.x, 0).normalize();
          let l5 = H3 * (c4 >= k4 ? 1.9 : 1) * s.rB.lerp(0.3, 1, j4) * (0.22 + 0.78 * y4()), r4 = (y4() + y4() - 1) * l5, F2 = (y4() + y4() - 1) * l5 * 0.65, I4 = s.rB.lerp((b3.strong ? 0.085 : 0.055) * 0.22, b3.strong ? 0.085 : 0.055, j4), O4 = y4() < I4, P4 = O4 && b3.followupDensity ? s.rB.clamp(r4, -0.09, 0.09) : r4;
          A3.addScaledVector(C3, P4), A3.z += F2;
          let Q3 = (O4 ? 0.85 + 1.25 * y4() : 0.12 + 0.68 * Math.pow(y4(), 2.4)) * s.rB.clamp(e3.size, 0.25, 3), R4 = (O4 ? 2 + 1.5 * y4() : 0.56 + 0.78 * y4()) * (b3.strong ? 1 : 0.82), S3 = 3 * c4;
          m3[S3] = A3.x, m3[S3 + 1] = A3.y, m3[S3 + 2] = A3.z, n3[c4] = P4, o4[c4] = R4, G(p4, S3, f3, z3(), g4, h4), q4[c4] = F2, t4[c4] = 0.82 + 0.16 * y4(), u3[c4] = d4, v4[c4] = Q3, w4[c4] = y4() * Math.PI * 2, x4[c4] = 0.65 + 0.7 * y4(), c4 < k4 && Q3 > J3 && (J3 = Q3, K3 = P4, L3 = F2, M3 = d4, N3 = c4, D3.copy(A3));
        }
        let O3 = (b3.strong ? 2.2 : 2.05) * s.rB.clamp(e3.size, 0.25, 3);
        v4[N3] = Math.max(v4[N3], O3), o4[N3] = Math.max(o4[N3], b3.strong ? 3.35 : 2.85), r3[N3] = 1;
        let P3 = b3.depth * s.rB.clamp(i4, 0, 2), Q2 = 0.82 * d3, R3 = Math.fround((function(a13, b4) {
          return (a13 % b4 + b4) % b4;
        })((u3[N3] ?? 0) * 0.754877666 + (w4[N3] ?? 0) * 0.159154943 + (v4[N3] ?? 0) * 0.117, 1)), S2 = an(u3[N3] ?? 0, w4[N3] ?? 0, 127.1, 311.7), T2 = an(w4[N3] ?? 0, v4[N3] ?? 0, 269.5, 183.3), U3 = an(u3[N3] ?? 0, o4[N3] ?? 0, 419.2, 371.9), V3 = Math.fround((S2 + T2 - 1) * 0.12), W2 = Math.fround((U3 - 0.5) * 0.22);
        G(p4, 3 * N3, f3, F[d3] ?? 0.08, g4, h4);
        let X2 = new s.ld();
        X2.setAttribute("position", new s.f5(m3, 3)), X2.setAttribute("orbitProgress", new s.f5(u3, 1)), X2.setAttribute("starAcrossOffset", new s.f5(n3, 1)), X2.setAttribute("starDepthOffset", new s.f5(q4, 1)), X2.setAttribute("starHero", new s.f5(r3, 1)), X2.setAttribute("starBrightness", new s.f5(o4, 1)), X2.setAttribute("starColor", new s.f5(p4, 3)), X2.setAttribute("starOpacity", new s.f5(t4, 1)), X2.setAttribute("starScale", new s.f5(v4, 1)), X2.setAttribute("twinklePhase", new s.f5(w4, 1)), X2.setAttribute("twinkleRate", new s.f5(x4, 1));
        let Y2 = ap(e3, I3, c3, P3, Q2, 0.5, { acrossScatter: V3, depthScatter: W2, seed: R3 });
        Y2.uniforms.uInitialCount.value = k4, Y2.uniforms.uEndFade.value = +(false !== b3.fadeEnd);
        let Z2 = new s.sy(X2, Y2);
        return Z2.frustumCulled = false, Z2.renderOrder = 40 + d3, { flareAcrossOffset: K3, flareDepthOffset: L3, flarePosition: D3, flareProgress: M3, flareLoopPhase: (w4[N3] ?? 0) / (2 * Math.PI), flareShapeAcrossScatter: V3, flareShapeDepthScatter: W2, flareShapeSeed: R3, geometry: X2, material: Y2, pathShapeDepth: P3, pathShapeDepthPhase: Q2, pathTexture: I3, points: Z2 };
      })(p3, o3, q3, h3, d2, e2, f2, i3?.paths[h3]?.colors ?? g3, b2), u2 = c2.enabled ? (function(a12, b3, c3, d3, e3, f3, g4) {
        let h4 = Math.max(1, Math.round((b3.strong ? 150 : 90) * s.rB.clamp(e3.density, 0.1, 4))), i4 = new Float32Array(3 * h4), j3 = new Float32Array(h4), k4 = new Float32Array(3 * h4), l4 = new Float32Array(3 * h4), m3 = new Float32Array(h4), n3 = new Float32Array(h4), o4 = new Float32Array(h4), p4 = am(2654435769 ^ (d3 + 1) * 2246822507), q4 = new s.cE(), r3 = new s.cE(), t4 = new s.cE(), u3 = s.rB.clamp(e3.spread, 0, 0.65), v4 = Math.min(s.rB.clamp(e3.tightSpread, 0, 0.3), u3), w4 = s.rB.clamp(f3, 0, 1), x4 = s.rB.clamp(g4, 0, 1);
        for (let c4 = 0; c4 < h4; c4 += 1) {
          let d4 = (c4 + 0.92 * p4()) / h4, e4 = (p4() + p4() + p4()) / 3, f4 = p4() < w4 ? e4 : d4, g5 = as(f4, b3.fadeEnd), y5 = s.rB.lerp(1, 0.18 + 0.82 * Math.pow(g5, 0.68), x4);
          a12.getPointAt(f4, q4), a12.getTangentAt(f4, r3).normalize(), t4.set(-r3.y, r3.x, 0).normalize();
          let z4 = 0.68 > p4(), A4 = (z4 ? v4 : u3) * y5, B3 = (p4() + p4() - 1) * A4, C3 = (p4() + p4() - 1) * A4 * 0.7;
          q4.addScaledVector(t4, B3), q4.z += C3;
          let D3 = 3 * c4;
          l4[D3] = t4.x * B3, l4[D3 + 1] = t4.y * B3, l4[D3 + 2] = C3, i4[D3] = q4.x, i4[D3 + 1] = q4.y, i4[D3 + 2] = q4.z, m3[c4] = f4, j3[c4] = p4(), k4[D3] = r3.x, k4[D3 + 1] = r3.y, k4[D3 + 2] = r3.z, o4[c4] = p4() * (z4 ? 1 : 0.72) * y5, n3[c4] = (function(a13, b4 = true) {
            return s.rB.smoothstep(a13, 0, 0.07) * (b4 ? 1 - s.rB.smoothstep(a13, 0.84, 1) : 1);
          })(f4, b3.fadeEnd) * (z4 ? 1 : 0.72) * (0.38 + 0.58 * p4()) * s.rB.lerp(1, 0.3 + 0.7 * g5, x4);
        }
        let y4 = new s.ld();
        y4.setAttribute("position", new s.f5(i4, 3)), y4.setAttribute("driftPhase", new s.f5(j3, 1)), y4.setAttribute("trailOffset", new s.f5(l4, 3)), y4.setAttribute("driftTangent", new s.f5(k4, 3)), y4.setAttribute("orbitProgress", new s.f5(m3, 1)), y4.setAttribute("particleOpacity", new s.f5(n3, 1)), y4.setAttribute("particleScale", new s.f5(o4, 1));
        let z3 = new s.Zg({ blending: s.tq, depthTest: false, depthWrite: false, fragmentShader: al, toneMapped: false, transparent: true, uniforms: { uOrbitAge: { value: 1 }, uGuide: { value: new s.$i() }, uTrailDispersion: { value: 0 }, uEndWidth: { value: 1 }, uMinPointSize: { value: 0 }, uAccretionRatio: { value: X.accretionRatio }, uAmbientPulse: { value: 1 }, uCoreIntensity: { value: X.coreIntensity }, uDirection: { value: c3 < 0 ? -1 : 1 }, uDriftDistance: { value: 0.16 }, uFadeProgress: { value: 1 }, uDriftSpeed: { value: s.rB.clamp(e3.driftSpeed, 0, 1.5) }, uExhaleStrength: { value: X.exhaleStrength }, uFormationEnabled: { value: 0 }, uFormationProgress: { value: 1 }, uGrowthEnabled: { value: 0 }, uGrowthProgress: { value: 1 }, uGrowthRadius: { value: 8.2 }, uGrowthSoftness: { value: Y.softness }, uHeadProgress: { value: b3.phase }, uInwardStrength: { value: X.inwardStrength }, uIntensity: { value: s.rB.clamp(e3.intensity, 0, 3) }, uLightReach: { value: s.rB.clamp(e3.reach, 0.02, 0.4) * (b3.strong ? 1.15 : 1) }, uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) }, uStarBrightness: { value: b3.strong ? 1 : 0.62 }, uStarVisibility: { value: 1 }, uLensActive: { value: 0 }, uLensDepth: { value: Z.depthDisplacement }, uLensIllumination: { value: Z.illumination }, uLensMagnification: { value: Z.magnification }, uLensPointer: { value: new s.wq() }, uLensRadius: { value: 0.2 }, uPropagationSoftness: { value: X.propagationSoftness }, uZoomRevealExpansion: { value: 0 }, uZoomReveal: { value: 0 }, uScatterSize: { value: new s.wq(12, 12) }, uScrollScatter: { value: 0 }, uRotationScatter: { value: 0 }, uMaxExpansion: { value: 1.25 }, uSettleRatio: { value: 0.15 }, uTrailEnabled: { value: 1 }, uTrailLength: { value: 0.18 }, uTime: { value: 0 } }, vertexShader: ak }), A3 = new s.sy(y4, z3);
        return A3.frustumCulled = false, A3.renderOrder = 70 + d3, { geometry: y4, material: z3, points: A3 };
      })(p3, o3, q3, h3, c2, d2.densityFalloff, d2.sizeFalloff) : null, v3 = new s.C9(), w3 = null, x3 = o3.endWidth ?? 1;
      t3.material.uniforms.uEndWidth.value = x3, v3.add(t3.points), u2 && (u2.material.uniforms.uEndWidth.value = x3, v3.add(u2.points), k3.push(u2.geometry, u2.material)), (w3 = new s.t()).userData.astraFlareColor = new s.Es(i3?.paths[h3]?.colors?.[0] ?? "#fafafa"), w3.position.copy(t3.flarePosition);
      let y3 = av(t3.flareProgress, d2.densityFalloff);
      w3.scale.setScalar(at(y3, o3.fadeEnd) * au(y3, d2.sizeFalloff, o3.fadeEnd)), v3.add(w3), n2.push(w3), j2.add(v3), l3.push({ group: v3, lag: 0.18 + 0.17 * h3, spin: new s.wq() }), m2.push({ hoverLayers: i3 ? [ar(t3.points, d2.densityFalloff, t3.pathTexture), ...u2 ? [ar(u2.points, d2.densityFalloff)] : []] : void 0, curve: p3, fadeEnd: false !== o3.fadeEnd, dustMaterial: u2?.material ?? null, flareAcrossOffset: t3.flareAcrossOffset, flareDepthOffset: t3.flareDepthOffset, flareProgress: t3.flareProgress, flareLoopPhase: t3.flareLoopPhase, flareShapeAcrossScatter: t3.flareShapeAcrossScatter, flareShapeDepthScatter: t3.flareShapeDepthScatter, flareShapeSeed: t3.flareShapeSeed, flareSource: w3, isCore: false, outwardSpeed: r2, phase: o3.phase, motionOffset: 0, speed: q3, starMaterial: t3.material, strong: o3.strong, pathShapeDepth: t3.pathShapeDepth, pathShapeDepthPhase: t3.pathShapeDepthPhase, pathShapeTravel: 0, travel: o3.phase }), k3.push(t3.geometry, t3.material, t3.pathTexture);
    }), h2) {
      let a11 = (function(a12, b3, c3, d3, e3) {
        let f3 = Math.max(18, Math.round(24 * s.rB.clamp(a12.density, 0.25, 4))), g4 = new Float32Array(3 * f3), h3 = new Float32Array(f3), i4 = new Float32Array(3 * f3), j3 = new Float32Array(f3), k4 = new Float32Array(f3), l4 = new Float32Array(f3), m3 = new Float32Array(f3), n3 = new Float32Array(f3), o3 = am(3084996962), p3 = am(3232508343), q3 = 0, r2 = -1 / 0;
        for (let b4 = 0; b4 < f3; b4 += 1) {
          let f4 = 0.42 * Math.pow(o3(), 2.4), j4 = o3() * Math.PI * 2, t4 = 3 * b4;
          g4[t4] = Math.cos(j4) * f4, g4[t4 + 1] = Math.sin(j4) * f4 * 0.72, g4[t4 + 2] = (o3() - 0.5) * 0.16;
          let u3 = 1 - f4 / 0.42;
          h3[b4] = 1.2 + 2.8 * u3 + 0.6 * o3(), G(i4, t4, c3, u3 > 0.74 ? 0.99 : p3(), d3, e3), k4[b4] = 0.62 + 0.38 * u3, l4[b4] = (0.28 + 1.45 * u3 + 0.45 * o3()) * s.rB.clamp(a12.size, 0.25, 3) * 0.8;
          let v4 = h3[b4] * l4[b4];
          v4 > r2 && (q3 = b4, r2 = v4), m3[b4] = o3() * Math.PI * 2, n3[b4] = 0.55 + 0.45 * o3();
        }
        j3[q3] = 1;
        let t3 = new s.ld();
        t3.setAttribute("position", new s.f5(g4, 3)), t3.setAttribute("orbitProgress", new s.f5(new Float32Array(f3), 1)), t3.setAttribute("starAcrossOffset", new s.f5(new Float32Array(f3), 1)), t3.setAttribute("starDepthOffset", new s.f5(new Float32Array(f3), 1)), t3.setAttribute("starHero", new s.f5(j3, 1)), t3.setAttribute("starBrightness", new s.f5(h3, 1)), t3.setAttribute("starColor", new s.f5(i4, 3)), t3.setAttribute("starOpacity", new s.f5(k4, 1)), t3.setAttribute("starScale", new s.f5(l4, 1)), t3.setAttribute("twinklePhase", new s.f5(m3, 1)), t3.setAttribute("twinkleRate", new s.f5(n3, 1));
        let u2 = ap({ ...a12, intensity: 1.22 * a12.intensity }, null, 0, 0.18, 2.4, 0.5), v3 = new s.sy(t3, u2);
        return v3.frustumCulled = false, v3.renderOrder = 100, b3.push(t3, u2), { material: u2, points: v3 };
      })(d2, k3, e2, f2, g3);
      j2.add(a11.points), o2 = a11.points, m2.push({ curve: null, fadeEnd: true, dustMaterial: null, flareAcrossOffset: 0, flareDepthOffset: 0, flareProgress: 0, flareLoopPhase: 0, flareShapeAcrossScatter: 0, flareShapeDepthScatter: 0, flareShapeSeed: 0, flareSource: null, isCore: true, outwardSpeed: 0, phase: 0, motionOffset: 0, speed: 0, starMaterial: a11.material, strong: true, pathShapeDepth: 0.18, pathShapeDepthPhase: 2.4, pathShapeTravel: 0, travel: 0 });
    }
    let p2 = new s.t();
    p2.position.set(0, 0, 0.08), j2.add(p2);
    let q2 = [];
    if (i3?.flareAnchors) for (let a11 of i3.flareAnchors) {
      let b3 = new s.t();
      b3.userData.astraFlareColor = new s.Es(a11.color ?? "#fafafa"), b3.userData.astraFlareScale = a11.scale ?? 1, b3.userData.oscillateRays = true;
      let c3 = i3.worldHeight / i3.height;
      b3.position.set((a11.x - i3.centerX) * c3, (i3.centerY - a11.y) * c3, 0.5), j2.add(b3), b3.userData.restPosition = b3.position.clone(), q2.push(b3), n2.push(b3);
    }
    return { coreCluster: o2, coreSource: p2, disposables: k3, group: j2, orbits: l3, pathLayers: m2, fixedFlareSources: q2, secondarySources: n2 };
  })(bf, $2, I2, ay2, x2, y2, z2, aj2, d), [x2, y2, z2, I2, d, $2, aj2, bf, ay2]), bh = (0, c.useRef)(bg);
  return (0, c.useEffect)(() => {
    bg.group.traverse((a10) => {
      if (a10 instanceof s.sy) for (let b2 of Array.isArray(a10.material) ? a10.material : [a10.material]) b2.depthTest = ao2 || !!g2?.length, b2 instanceof s.Zg && b2.uniforms.uCrossFlares && (b2.uniforms.uCrossFlares.value = +(false !== E2.crossFlares));
    }), aC2();
  }, [bg, ao2, g2, E2.crossFlares, aC2]), (0, c.useEffect)(() => (U2.current = aC2, () => {
    U2.current = null;
  }), [aC2, U2]), (0, c.useEffect)(() => () => {
    be.dispose();
  }, [be]), (0, c.useEffect)(() => {
    let a10 = "accretion-exhale" === o ? s.rB.clamp(m.duration, 1, 30) : "grow" === o ? s.rB.clamp(B2.duration, 1, 30) : "converge-tilt" === o ? 4 : "eclipse" === o ? 3.3 : "zoom-reveal" === o ? 4.8 : 10, b2 = "grow" === o ? a10 / s.rB.clamp(B2.growthSpeed, 0.2, 2) : a10;
    for (let c2 of (a1.current = n && "none" !== o ? 0 : a10, a0.current = n && "grow" === o ? 0 : b2, "zoom-reveal" === o && (aQ2.current = 0, aR2.current = 0), bh.current.pathLayers)) c2.motionOffset = 0, c2.travel = c2.phase;
    aC2();
  }, [m.duration, n, o, p, B2.duration, B2.growthSpeed, aC2]), (0, c.useEffect)(() => (bh.current = bg, () => {
    bg.disposables.forEach((a10) => a10.dispose());
  }), [bg]), (0, c.useEffect)(() => {
    aC2();
  }, [q, r, t2, v2, m, n, o, x2, y2, z2, A2, B2, C2, D2, aC2, E2, I2, i2, k2, l2, P2, L2, M2, N2, aj2, ay2]), (0, h.f)((a10, b2) => {
    var c2, e2, f2, g3, h2, j2, p2, q2;
    let r2, t3 = P2 && !H2?.ignoreReducedMotion, u2 = H2 ? Math.max(H2.duration, 1 / 60) : 0, v3 = aB2.getPixelRatio() * aD2.height / 720, x3 = d ? aB2.getPixelRatio() * Math.min(aD2.width / d.width, aE2 / d.height) : null, y3 = aI2.current, z3 = aJ2.current, A3 = aK2.current, E3 = aL2.current;
    if (!y3 || !z3 || !A3 || !E3) return;
    let F2 = H2 || i2 ? 0 : Math.min(b2, 0.05);
    H2 ? aP2.current = t3 ? 0 : (e2 = H2.time.current, (e2 % (f2 = u2) + f2) % f2) : t3 || (aP2.current += F2);
    let G2 = "accretion-exhale" === o ? s.rB.clamp(m.duration, 1, 30) : "grow" === o ? s.rB.clamp(B2.duration, 1, 30) : "converge-tilt" === o ? 4 : "eclipse" === o ? 3.3 : "zoom-reveal" === o ? 4.8 : 10;
    !t3 && n && "none" !== o && (a1.current = Math.min(a1.current + F2, G2 + 1.2 * ("zoom-reveal" === o)));
    let R3 = G2 / s.rB.clamp(B2.growthSpeed, 0.2, 2);
    !t3 && n && "grow" === o && (a0.current = Math.min(a0.current + F2, R3));
    let U3 = t3 || !n || "none" === o ? 1 : s.rB.clamp(a1.current / G2, 0, 1), X2 = "zoom-reveal" === o ? S(U3) : null;
    X2 && (aO2.current = X2.bodies);
    let Y2 = X2 ? Math.PI - Math.atan2(2 * (c2 = aD2.width, c2 * aH2 / Math.max(aD2.height, 1) * (c2 < 640 ? 0.4 : 0.32)) * X2.bodies.separation, 2) : 0, Z2 = Y2 * (X2?.bodies.rotation ?? 0);
    A3.rotation.y = Z2, A3.position.set(-0.2 * Math.sin(Z2), 0, 0.2 * (1 - Math.cos(Z2))), E3.rotation.y = -Y2, E3.position.set(0.2 * Math.sin(Y2), 0, 0.2 * (1 - Math.cos(Y2)));
    let $3 = "legacy-zoom" === o ? (g3 = U3) >= 1 ? 1 : 1 - 2 ** (-10 * g3) : 1, _2 = "converge-tilt" === o ? s.rB.lerp(0.9, 0, ax(U3)) : 0, aa2 = "converge-tilt" === o ? ax(s.rB.clamp(U3 / 0.88, 0, 1)) : 1, ab2 = "converge-tilt" === o ? s.rB.lerp(0.9, 0, aa2) : 0, ae2 = "converge-tilt" === o ? s.rB.smootherstep(_2, 0, 0.5) : 0, af2 = "converge-tilt" === o ? s.rB.smootherstep(U3, 0, 0.5) : 1, aj3 = "converge-tilt" === o ? s.rB.smootherstep(ab2, 0, 0.75) : 0, ak2 = "converge-tilt" === o ? 1 - s.rB.smootherstep(ab2, 0.75, 1) : 0, al2 = "converge-tilt" === o ? s.rB.lerp(0.14, 1, af2) : 1, am2 = X2 ? X2.flare : "converge-tilt" === o ? s.rB.smootherstep(U3, 0.375, 0.5) : 1, an2 = "converge-tilt" === o ? s.rB.lerp(1, 0.45, ae2) : 1, ap2 = "accretion-exhale" === o ? s.rB.smootherstep(U3, 0, 1) : 1, ar2 = "grow" === o ? s.rB.smootherstep(U3, 0, 1) : 1, as2 = "grow" === o ? t3 || !n ? 1 : s.rB.smootherstep(s.rB.clamp(a0.current / R3, 0, 1), 0, 1) : 1, aw2 = "grow" === o ? s.rB.smootherstep(as2, 0.72, 1) : 1, aC3 = ac2 ? Math.max(ad.current, 0) : 0, bf2 = t3 ? aC3 : s.rB.damp(aS2.current, aC3, 5.5, F2);
    aS2.current = bf2;
    let bg2 = s.rB.clamp(bf2, 0, 1), bi = s.rB.smootherstep(bg2, 0, 0.5), bj = s.rB.smootherstep(bg2, 0, 0.75), bk = 1 - s.rB.smootherstep(bg2, 0.75, 1), bl = s.rB.smootherstep(bg2, 0.5, 1), bm = "converge-tilt" === o ? s.rB.smootherstep(_2, 0.5, 1) : 0, bn = Math.max(bl, bm, X2?.scatter ?? 0), bo = 1 - Math.max(bl, bm);
    aV2.current = al2, aW2.current = am2, aX.current = bn;
    let bp = Math.min(ac2 ? s.rB.lerp(1, 0.45, bi) : 1, an2);
    if ("legacy-zoom" === o) y3.scale.setScalar(s.rB.lerp(2.35, 1, $3)), y3.rotation.set(s.rB.lerp(s.rB.degToRad(-42), 0, $3), s.rB.lerp(Math.PI, 0, $3), s.rB.lerp(s.rB.degToRad(5), 0, $3));
    else if ("eclipse" === o) {
      let a11 = aN2.current?.parent?.position, b3 = aM2.current?.parent?.position, c3 = a11 && b3 ? Q(U3, a11.x - b3.x, a11.z - b3.z) : Q(U3);
      y3.scale.setScalar(1), y3.rotation.set(0, c3, 0);
    } else if ("converge-tilt" === o) y3.scale.setScalar(1), y3.rotation.set(W * aj3 * ak2, 0, 0);
    else if ("accretion-exhale" === o) {
      let a11 = s.rB.smootherstep(ap2, s.rB.clamp(m.accretionRatio, 0.12, 0.72), 1);
      y3.scale.setScalar(s.rB.lerp(s.rB.clamp(m.startScale, 0.3, 1.25), 1, a11)), y3.rotation.set(0, 0, 0);
    } else y3.scale.setScalar(1), y3.rotation.set(0, 0, 0);
    if (y3.scale.setScalar(s.rB.lerp(y3.scale.x, 1, bl)), y3.rotation.x = s.rB.lerp(y3.rotation.x, 0, bi) + W * bj * bk, y3.rotation.y = s.rB.lerp(y3.rotation.y, 0, bi), y3.rotation.z = s.rB.lerp(y3.rotation.z, 0, bi), t3) z3.rotation.set(0, 0, 0);
    else {
      let a11 = 1 - Math.exp(-(V2.current ? 5.5 : 14) * F2), b3 = "rotate" !== D2 || L2 ? 0 : az2.current.x * bo, c3 = "rotate" === D2 ? az2.current.y * bo : 0;
      z3.rotation.x = s.rB.lerp(z3.rotation.x, b3, a11), z3.rotation.y = s.rB.lerp(z3.rotation.y, c3, a11);
    }
    z3.getWorldQuaternion(a$), aY.set(0, 0, 1).applyQuaternion(a$), aA2.getWorldDirection(aZ);
    let bq = !M2 || t3 || X2 ? 0 : (r2 = Math.min(Math.max((0.97 - Math.abs(aY.dot(aZ))) / 0.72, 0), 1)) * r2 * r2 * (r2 * (6 * r2 - 15) + 10);
    aX.current = Math.max(bn, bq);
    let br = O2.current, bs = !t3 && "depth-lens" === D2, bt = 1 - Math.exp(-s.rB.clamp(C2.followDamping, 1, 30) * F2);
    a2.current.x = s.rB.lerp(a2.current.x, br.x, bt), a2.current.y = s.rB.lerp(a2.current.y, br.y, bt), a3.current = s.rB.lerp(a3.current, bs && br.active ? 1 : 0, bt);
    let bu = aD2.width / Math.max(aD2.height, 1), bv = aH2 * bu, bw = J2.current;
    bw.id && bw.samples && bw.id !== aT2.current && (be.image.data.set(bw.samples), be.needsUpdate = true, aT2.current = bw.id), aU2.current = t3 ? 0 : s.rB.damp(aU2.current, bw.strength, 7, F2);
    let bx = aU2.current;
    if (t3) a_.current.set(0, 0);
    else {
      let a11 = s.rB.smootherstep(bx, 0.05, 0.4), b3 = 1 - Math.exp(-(V2.current ? 5.5 : 14) * F2), c3 = "rotate" === D2 ? az2.current.x * a11 : 0, d2 = "rotate" === D2 ? az2.current.y * a11 : 0;
      a_.current.x = s.rB.lerp(a_.current.x, c3, b3), a_.current.y = s.rB.lerp(a_.current.y, d2, b3);
    }
    bc.set(bw.centerNdc.x * bv * 0.5, bw.centerNdc.y * aH2 * 0.5), bd.set(bw.sizeNdc.x * bv * 0.5, bw.sizeNdc.y * aH2 * 0.5);
    let by = Math.min(0.5 * Math.min(676, Math.max(aD2.width - 48, 0)) + 48, 0.36 * aD2.width) / Math.max(aD2.width, 1) * bv, bz = "grow" === o ? s.rB.smootherstep(ar2, 0, 1) : 1, bA = "grow" === o ? s.rB.lerp(0, aG2, bz) : aG2, bB = s.rB.lerp(bA, 0, bi) + (w2 ? (w2.centerY - aD2.height / 2) * aF2 / aE2 : 0), bC = Math.max(12, Math.min(1.12 * bv * 0.34, 1.12 * aF2 * 0.4) * s.rB.clamp(N2, 0.25, 3.5) + 2, ao2 ? 0.4 * bv + 0.3 * aH2 : 12);
    aA2.position.set(0, bB, bC), aA2.far = Math.max(40, 2 * bC + aH2), aA2.lookAt(0, bB, 0);
    let bD = "grow" === o ? s.rB.lerp(s.rB.clamp(B2.startZoom, 1, 8), 1, bz) : 1;
    aA2.zoom = aD2.height / aH2 * s.rB.lerp(bD, 1, bl), aA2.updateProjectionMatrix();
    let bE = "legacy-zoom" === o ? s.rB.lerp(8, 1, $3) : "accretion-exhale" === o ? s.rB.lerp(Math.max(1, 4 * m.inwardStrength), 1, ap2) : 1, bF = s.rB.clamp(m.settleDuration / G2, 0.03, 0.4), bG = "accretion-exhale" === o && ap2 >= 0.999 && !t3 ? 1 + Math.sin(aP2.current * s.rB.clamp(m.ambientSpeed, 0, 3) * Math.PI * 2) * s.rB.clamp(m.ambientAmount, 0, 0.16) : 1, bH = 2 * s.rB.clamp(C2.radius, 32, 360) / Math.max(aD2.height, 1), bI = bh.current;
    if (bI.coreCluster) {
      let a11 = 0.36 * s.rB.clamp(ay2.flowSpeed, 0, 3) * (X2 ? 0.2 : 1), b3 = "grow" !== o && ay2.flowInward ? 1 : -1, c3 = (ac2 ? s.rB.lerp(1, 0.08, bi) : 1) * bo * (X2 ? s.rB.smootherstep(a1.current - G2, 0, 1.2) : 1);
      if (t3) aQ2.current = 0, aR2.current = 0;
      else if (H2) aQ2.current = 0, aR2.current = 0;
      else {
        aQ2.current = (h2 = aQ2.current + F2 * a11 * b3 * c3 + Math.PI, (h2 % (j2 = 2 * Math.PI) + j2) % j2 - Math.PI);
        let d2 = ac2 ? s.rB.lerp(aQ2.current, 0, bi) : aQ2.current, e3 = 1 - Math.exp(-(ac2 ? s.rB.lerp(14, 3.5, bi) : 14) * F2), f3 = Math.atan2(Math.sin(d2 - aR2.current), Math.cos(d2 - aR2.current));
        aR2.current = (p2 = aR2.current + f3 * e3 + Math.PI, (p2 % (q2 = 2 * Math.PI) + q2) % q2 - Math.PI);
      }
      bI.coreCluster.rotation.set(t3 || H2 ? 0 : 0.08 * Math.sin(0.22 * aP2.current) * c3, t3 || H2 ? 0 : 0.14 * Math.cos(0.28 * aP2.current) * c3, aR2.current);
    }
    let bJ = s.rB.clamp(C2.rotationLag, 0, 1), bK = V2.current ? 5.5 : 14;
    for (let a11 of bI.orbits) {
      if (t3) a11.spin.set(0, 0);
      else {
        let b4 = 1 - Math.exp(-(bK / (1 + a11.lag * bJ * 2.5)) * F2), c4 = "rotate" === D2 ? az2.current.x * bo : 0, d2 = "rotate" === D2 ? az2.current.y * bo : 0;
        a11.spin.x = s.rB.lerp(a11.spin.x, c4, b4), a11.spin.y = s.rB.lerp(a11.spin.y, d2, b4);
      }
      let b3 = 0, c3 = 0;
      if ("legacy-zoom" === o) {
        let d2 = Math.pow($3, 1 + 0.9 * a11.lag), e3 = $3 - d2;
        b3 = s.rB.degToRad(-42 * e3), c3 = Math.PI * e3;
      }
      a11.group.rotation.set(b3 + a11.spin.x - z3.rotation.x, c3 + a11.spin.y - z3.rotation.y, 0);
    }
    let bL = 0;
    if (d?.scrollTravelSeconds && !t3 && !i2 && !H2) {
      let a11 = s.rB.clamp(window.scrollY / Math.max(window.innerHeight, 1), 0, 1);
      bL = d.scrollTravelSeconds * a11 * (2 - a11);
    }
    let bM = d?.guides, bN = t3 || H2 ? 1 : d?.orbitAge?.current ?? 1, bO = 1 - s.rB.smoothstep(bN, 0, 0.03) + s.rB.smoothstep(bN, 0.97, 1), bP = aD2.height / aH2, bQ = (a11, b3) => {
      if (a11.tip.equals(a11.previousTip)) return null;
      let { x: c3, y: d2 } = b3.getPointAt(1, ba);
      return { x: aD2.width / 2 + (c3 + a11.tip.x) * bP, y: aD2.height / 2 - (d2 + a11.tip.y) * bP, dx: (a11.tip.x - a11.previousTip.x) * bP, dy: (a11.previousTip.y - a11.tip.y) * bP };
    }, bR = bI.pathLayers[0]?.curve, bS = bI.pathLayers[2]?.curve, bT = bM && bR ? bQ(bM.gold, bR) : null, bU = bM && bS ? bQ(bM.blue, bS) : null, bV = d?.intro?.current;
    for (let a11 of bI.fixedFlareSources) {
      if (d?.guides) {
        let b3 = d.guides.blue.tip;
        a11.position.copy(a11.userData.restPosition), a11.position.x += b3.x, a11.position.y += b3.y;
      }
      a11.scale.setScalar(bV ? bV.blueStarReveal ?? 0 : 1);
    }
    for (let [a11, b3] of bI.pathLayers.entries()) {
      let c3 = b3.starMaterial.uniforms, e3 = d?.guides?.[a11 < 2 ? "gold" : "blue"];
      if (e3 && (c3.uOrbitAge.value = bN, b3.dustMaterial && (b3.dustMaterial.uniforms.uOrbitAge.value = bN), c3.uFreeFlow.value = t3 || H2 ? 0 : 1, c3.uGuide.value.set(e3.tip.x, e3.tip.y, e3.bend.x, e3.bend.y), b3.dustMaterial?.uniforms.uGuide.value.copy(c3.uGuide.value)), bV) {
        c3.uFollowupReveal.value = s.rB.clamp((bV.elapsed - 1.77 - 2.6) / 2.6, 0, 1);
        let b4 = d?.paths[a11]?.endWidth;
        if (void 0 !== b4) {
          let a12 = s.rB.smoothstep(c3.uFollowupReveal.value, 0, 1);
          c3.uEndWidth.value = s.rB.lerp(b4, 0.55, a12);
        }
        let e4 = a11 < 2 ? 0.6 : 1.77;
        c3.uFadeProgress.value = s.rB.clamp((bV.elapsed - e4) / 2.6, 0, 1);
      }
      let f3 = X2 ? 0 : "grow" === o ? b3.outwardSpeed : b3.speed, g4 = b3.isCore ? 0.022 : Math.abs(f3), h3 = s.rB.smootherstep(bx, 0.08, 0.5), i3 = H2 ? T(aP2.current, u2, b3.phase) : null, j3 = H2 ? T(aP2.current, u2, b3.flareLoopPhase) : null;
      if (H2) b3.pathShapeTravel = 0, b3.motionOffset = 0, b3.travel = ((b3.phase + (i3?.seconds ?? 0) * Math.abs(f3)) % 1 + 1) % 1;
      else if (!t3) if (b3.pathShapeTravel = ((b3.pathShapeTravel + F2 * g4 * (ay2.flowInward ? 1 : -1) * s.rB.clamp(ay2.flowSpeed, 0, 3) * h3) % 1 + 1) % 1, "grow" === o && 0 !== f3) {
        let a12 = Math.abs(f3) * s.rB.clamp(ay2.flowSpeed, 0, 3) * aw2;
        b3.motionOffset = ((b3.motionOffset + F2 * a12 * Math.sign(f3) * bo) % 1 + 1) % 1, b3.travel = ((b3.phase + b3.motionOffset) % 1 + 1) % 1;
      } else b3.motionOffset += F2 * f3 * s.rB.clamp(ay2.flowSpeed, 0, 3) * bo, e3 || (b3.motionOffset = (b3.motionOffset % 1 + 1) % 1), b3.travel = ((b3.travel + F2 * bE * Math.abs(f3) * bo) % 1 + 1) % 1;
      let n2 = bL * f3 * s.rB.clamp(ay2.flowSpeed, 0, 3), p3 = b3.motionOffset + n2;
      if ("hover-drift" === D2 && !t3) for (let d2 of b3.hoverLayers ?? []) d2(aA2, aD2.width, aD2.height, p3, k2, c3.uEndWidth.value, F2, bN < 1 ? null : br.stroke, e3, bN < 1 ? null : a11 < 2 ? bU : bT);
      let q3 = t3 ? b3.phase : ((b3.travel + Math.abs(n2)) % 1 + 1) % 1, r3 = f3 < 0 ? 1 - q3 : q3;
      if (b3.starMaterial.uniforms.uLoopDuration.value = t3 ? 0 : u2, b3.starMaterial.uniforms.uTrailDispersion.value = k2, b3.starMaterial.uniforms.uMinPointSize.value = l2 * aB2.getPixelRatio(), b3.starMaterial.uniforms.uLoopCoreSpeed.value = H2 && b3.isCore ? 0.36 * s.rB.clamp(ay2.flowSpeed, 0, 3) * (ay2.flowInward ? 1 : -1) : 0, H2 ? b3.starMaterial.uniforms.uPixelRatio.value = v3 : null !== x3 && (b3.starMaterial.uniforms.uPixelRatio.value = x3), b3.starMaterial.uniforms.uTime.value = t3 ? 0 : "grow" === o ? b3.motionOffset : aP2.current, b3.starMaterial.uniforms.uPathSpeed.value = "grow" === o && 0 !== f3 ? 1 : f3, b3.starMaterial.uniforms.uPathOffset.value = t3 ? 0 : p3, b3.starMaterial.uniforms.uPathShapeCenter.value.copy(bc), b3.starMaterial.uniforms.uPathShapeProgress.value = bx, b3.starMaterial.uniforms.uPathShapeMotion.value = b3.pathShapeTravel, b3.starMaterial.uniforms.uPathShapeRotation.value.copy(a_.current), b3.starMaterial.uniforms.uPathShapeScatter.value = s.rB.clamp(K2, 0, 3), b3.starMaterial.uniforms.uPathShapeSize.value.copy(bd), b3.starMaterial.uniforms.uPathShapeTexture.value = be, b3.starMaterial.uniforms.uGrowthDirection.value = f3 < 0 ? -1 : 1, b3.starMaterial.uniforms.uFlowSpeed.value = "grow" === o && 0 !== f3 ? bo : s.rB.clamp(ay2.flowSpeed, 0, 3) * bo, b3.starMaterial.uniforms.uTwinkleSpeed.value = t3 ? 0 : s.rB.clamp(ay2.twinkleSpeed, 0, 2) * bo, b3.starMaterial.uniforms.uIntensity.value = s.rB.clamp(ay2.intensity * (b3.isCore ? 1.22 : 1), 0.1, 3) * al2, b3.starMaterial.uniforms.uZoomRevealExpansion.value = X2?.expansion ?? 0, b3.starMaterial.uniforms.uZoomReveal.value = +!!X2, b3.starMaterial.uniforms.uScrollScatter.value = bn, b3.starMaterial.uniforms.uRotationScatter.value = bq, b3.starMaterial.uniforms.uMaxExpansion.value = s.rB.clamp(N2, 0.25, 3.5), b3.starMaterial.uniforms.uScrollDrift.value = t3 ? 0 : bf2 * s.rB.clamp(ah2, 0, 3), b3.starMaterial.uniforms.uScrollSizeScale.value = bp, b3.starMaterial.uniforms.uTextClearance.value = X2 ? 0 : by, b3.starMaterial.uniforms.uScatterSize.value.set(aH2 * bu * 1.12, 1.12 * aF2), ag(b3.starMaterial, "accretion-exhale" === o, ap2, "grow" === o && !b3.isCore, as2, B2.softness, bG, bF, m, a3.current, a2.current, bH, C2), b3.curve && b3.flareSource) {
        let a12 = av(((b3.flareProgress + (t3 ? 0 : j3 ? j3.seconds * f3 * s.rB.clamp(ay2.flowSpeed, 0, 3) : p3)) % 1 + 1) % 1, ay2.densityFalloff), d2 = "grow" === o ? (function(a13, b4, c4) {
          let d3 = (c4 > 0 ? a13 : 1 - a13) * 0.24, e4 = s.rB.clamp((b4 - d3) / Math.max(1 - d3, 1e-4), 0, 1), f4 = s.rB.smoothstep(e4, 0, 1);
          return s.rB.lerp(c4 > 0 ? 0 : 1, a13, f4);
        })(a12, as2, f3 < 0 ? -1 : 1) : a12;
        if (b3.curve.getPointAt(d2, b3.flareSource.position), e3) {
          let a13 = d2 * d2 * d2, c4 = 3 * d2 * d2 * (1 - d2);
          b3.flareSource.position.x += a13 * e3.tip.x + c4 * e3.bend.x, b3.flareSource.position.y += a13 * e3.tip.y + c4 * e3.bend.y;
        }
        b3.curve.getTangentAt(d2, a5).normalize(), a4.set(-a5.y, a5.x, 0).normalize();
        let g5 = ai(d2, k2, c3.uEndWidth.value);
        b3.flareSource.position.addScaledVector(a4, b3.flareAcrossOffset * g5), b3.flareSource.position.z += b3.flareDepthOffset * g5;
        let h4 = at(d2, b3.fadeEnd) * au(d2, ay2.sizeFalloff, b3.fadeEnd) * ("accretion-exhale" === o ? s.rB.smootherstep(ap2, s.rB.clamp(m.accretionRatio, 0.12, 0.72), 1) : 1) * ("grow" === o ? (function(a13, b4, c4) {
          let d3 = (c4 > 0 ? a13 : 1 - a13) * 0.24;
          return s.rB.smoothstep(b4, d3, d3 + 0.025);
        })(a12, as2, f3 < 0 ? -1 : 1) : 1) * bo * bp * (1 - bq) * (t3 ? 1 : j3?.opacity ?? 1), i4 = 0;
        if (bw.samples && bx > 1e-3) {
          let a13 = 1 / 1023;
          !(function(a14, b4, c5) {
            let d4 = Math.max(Math.floor(a14.length / 4), 1), e5 = 4 * Math.min(Math.floor(s.rB.clamp(b4, 0, 0.999999) * d4), d4 - 1);
            c5.set(a14[e5 + 2] ?? 0, a14[e5 + 3] ?? 1);
          })(bw.samples, b3.flareShapeSeed, bb);
          let c4 = bb.x, d3 = bb.y, e4 = Math.max(d3 - c4, a13), f4 = av(s.rB.clamp((b3.flareShapeSeed - c4) / e4, 0, 1) + b3.pathShapeTravel / e4, ay2.densityFalloff), g6 = s.rB.lerp(c4, d3, f4);
          aq(bw.samples, g6, ba), aq(bw.samples, Math.max(g6 - a13, c4), a7), aq(bw.samples, Math.min(g6 + a13, d3), a6), a5.set((a6.x - a7.x) * bd.x, (a6.y - a7.y) * bd.y, 0).normalize(), a4.set(-a5.y, a5.x, 0).normalize();
          let h5 = Math.sin(f4 * Math.PI), j4 = Math.sin(f4 * Math.PI * 1.35 + b3.pathShapeDepthPhase) * b3.pathShapeDepth * h5, k3 = s.rB.clamp(K2, 0, 3);
          a9.set(ba.x * bd.x, ba.y * bd.y, (j4 + 0.75 * b3.flareDepthOffset + b3.flareShapeDepthScatter) * k3).addScaledVector(a4, (1.1 * b3.flareAcrossOffset + b3.flareShapeAcrossScatter) * k3), a8.set(a_.current.x, a_.current.y, 0, "YXZ"), a9.applyEuler(a8), ba.set(bc.x + a9.x, bc.y + a9.y, a9.z), b3.flareSource.position.lerp(ba, bx);
          let l4 = s.rB.smoothstep(a9.z, -1.15, 1.15);
          i4 = s.rB.lerp(0.72, 1, l4) * at(f4) * au(f4, ay2.sizeFalloff);
        }
        let l3 = 0.54 * (f3 > 0 ? b3.flareProgress : 1 - b3.flareProgress) + 0.2 * b3.flareLoopPhase, n3 = s.rB.smoothstep(c3.uFadeProgress.value, l3, l3 + 0.26);
        b3.flareSource.scale.setScalar(s.rB.lerp(h4, i4, bx) * s.rB.clamp(ay2.largeSize ?? 1, 0.25, 3) * n3 * bO);
      }
      if (b3.dustMaterial) {
        b3.dustMaterial.uniforms.uEndWidth.value = c3.uEndWidth.value, b3.dustMaterial.uniforms.uFadeProgress.value = c3.uFadeProgress.value, b3.dustMaterial.uniforms.uTrailDispersion.value = k2, b3.dustMaterial.uniforms.uMinPointSize.value = l2 * aB2.getPixelRatio();
        let a12 = s.rB.clamp(I2.driftSpeed, 0, 1.5), d2 = H2 && a12 > 0 ? Math.ceil(a12 * u2) / u2 : a12;
        b3.dustMaterial.uniforms.uDriftSpeed.value = t3 || X2 ? 0 : d2 * bo, b3.dustMaterial.uniforms.uDriftDistance.value = 0.16 * (H2 && d2 > 0 ? a12 / d2 : 1), H2 ? b3.dustMaterial.uniforms.uPixelRatio.value = v3 : null !== x3 && (b3.dustMaterial.uniforms.uPixelRatio.value = x3), b3.dustMaterial.uniforms.uZoomRevealExpansion.value = X2?.expansion ?? 0, b3.dustMaterial.uniforms.uZoomReveal.value = +!!X2, b3.dustMaterial.uniforms.uScrollScatter.value = bn, b3.dustMaterial.uniforms.uRotationScatter.value = bq, b3.dustMaterial.uniforms.uMaxExpansion.value = s.rB.clamp(N2, 0.25, 3.5), b3.dustMaterial.uniforms.uStarVisibility.value = bo * (t3 ? 1 : i3?.opacity ?? 1), b3.dustMaterial.uniforms.uTrailEnabled.value = bo, b3.dustMaterial.uniforms.uScatterSize.value.set(aH2 * bu * 1.12, 1.12 * aF2), b3.dustMaterial.uniforms.uHeadProgress.value = r3, b3.dustMaterial.uniforms.uDirection.value = f3 < 0 ? -1 : 1, b3.dustMaterial.uniforms.uIntensity.value = s.rB.clamp(I2.intensity * al2, 0, 3), b3.dustMaterial.uniforms.uLightReach.value = s.rB.clamp(I2.reach, 0.02, 0.4) * (b3.strong ? 1.15 : 1), b3.dustMaterial.uniforms.uTime.value = t3 ? 0 : aP2.current, ag(b3.dustMaterial, "accretion-exhale" === o, ap2, "grow" === o, as2, B2.softness, bG, bF, m, a3.current, a2.current, bH, C2);
      }
    }
    br.stroke && (br.stroke.dx = br.stroke.dy = 0);
  }, H2 ? -1 : 0), (0, b.jsxs)(b.Fragment, { children: [(0, b.jsx)("color", { args: [e], attach: "background" }), (0, b.jsx)("group", { ref: aI2, children: (0, b.jsx)("group", { ref: aJ2, children: (0, b.jsx)("group", { ref: aK2, children: (0, b.jsxs)("group", { ref: aL2, children: [(0, b.jsx)("primitive", { dispose: null, object: bg.group }), f] }) }) }) }), "none" !== a && (0, b.jsx)(af, { fullEffects: "full" === a, animationRootRef: aI2, sceneOccluders: g2, bloomIntensity: q, sunBloomIntensity: r, sunSurfaceRef: aM2, moonSurfaceRef: aN2, showCelestialBodies: ao2, coreSource: bg.coreSource, dirtyGlass: A2, elapsedRef: aP2, introBrightnessRef: aV2, introLensFlareIntensityRef: aW2, lensFlare: E2, loop: H2, pathShapeProgressRef: aU2, reducedMotion: P2, renderDriver: R2, scrollEffects: ac2, scrollOffsetRef: aS2, sceneScatterProgressRef: aX, secondarySources: bg.secondarySources, showCenterCluster: aj2, spinRootRef: aJ2 })] });
}
function af({ fullEffects: a, animationRootRef: d, sceneOccluders: e, bloomIntensity: f, sunBloomIntensity: g2, sunSurfaceRef: m, moonSurfaceRef: n, showCelestialBodies: o, coreSource: p, dirtyGlass: q, elapsedRef: r, introBrightnessRef: t2, introLensFlareIntensityRef: u2, lensFlare: v2, loop: w2, pathShapeProgressRef: x2, reducedMotion: y2, renderDriver: A2, scrollEffects: B2, scrollOffsetRef: C2, sceneScatterProgressRef: D2, secondarySources: E2, showCenterCluster: F2, spinRootRef: G2 }) {
  let { camera: H2, size: I2 } = (0, j.f)(), L2 = (0, i.f)(s.H5, P.src), N2 = (0, c.useMemo)(() => new z(M, L2, K), [L2]);
  return (0, c.useEffect)(() => {
    N2.setConfig(v2);
  }, [v2, N2]), (0, c.useEffect)(() => {
    N2.setDirtyGlass(q);
  }, [q, N2]), (0, c.useEffect)(() => {
    N2.setViewport(I2.width, I2.height);
  }, [N2, I2.height, I2.width]), (0, c.useEffect)(() => () => {
    N2.dispose();
  }, [N2]), (0, h.f)((a2, b2) => {
    let c2 = y2 && !w2?.ignoreReducedMotion, f2 = B2 ? s.rB.smootherstep(s.rB.clamp(C2.current, 0, 1), 0, 0.5) : 0, g3 = B2 ? s.rB.smootherstep(s.rB.clamp(C2.current, 0, 1), 0.5, 1) : 0;
    N2.setIntensityScale(Math.max((1 - f2) * (1 - D2.current) * u2.current, x2.current)), N2.updateSources(p, E2, H2, c2 ? 0 : r.current, c2, F2 ? (1 - Math.max(g3, D2.current)) * u2.current : 0, [...o ? [m.current, n.current] : [], ...e?.map((a3) => a3.current) ?? []], w2?.duration);
    let h2 = d.current, i2 = G2.current;
    N2.updateDirtDrift((h2?.rotation.x ?? 0) + (i2?.rotation.x ?? 0), (h2?.rotation.y ?? 0) + (i2?.rotation.y ?? 0), (h2?.rotation.z ?? 0) + (i2?.rotation.z ?? 0), Math.min(b2, 0.05), q, c2, !!w2);
  }), (0, b.jsxs)(k.g, { frameBufferType: s.HN, multisampling: 2 * !!a, children: [(0, b.jsx)(k.w, { ...J, levels: a ? J.levels : 3, intensity: f }), (0, b.jsx)("primitive", { dispose: null, object: N2 }), (0, b.jsx)(k.z, { mode: l.F.ACES_FILMIC })] });
}
function ag(a, b2, c2, d, e, f, g2, h2, i2, j2, k2, l2, m) {
  let n = a.uniforms;
  n.uAccretionRatio.value = s.rB.clamp(i2.accretionRatio, 0.12, 0.72), n.uAmbientPulse.value = g2, n.uCoreIntensity.value = s.rB.clamp(i2.coreIntensity, 0.5, 3), n.uExhaleStrength.value = s.rB.clamp(i2.exhaleStrength, 0, 1.5), n.uFormationEnabled.value = +!!b2, n.uFormationProgress.value = c2, n.uGrowthEnabled.value = +!!d, n.uGrowthProgress.value = e, n.uGrowthSoftness.value = s.rB.clamp(f, 5e-3, 0.3), n.uInwardStrength.value = s.rB.clamp(i2.inwardStrength, 0, 3), n.uPropagationSoftness.value = s.rB.clamp(i2.propagationSoftness, 0, 0.6), n.uSettleRatio.value = h2, n.uLensActive.value = j2, n.uLensDepth.value = s.rB.clamp(m.depthDisplacement, -1.5, 1.5), n.uLensIllumination.value = s.rB.clamp(m.illumination, 0, 2), n.uLensMagnification.value = s.rB.clamp(m.magnification, -0.3, 0.8), n.uLensPointer.value.copy(k2), n.uLensRadius.value = l2;
}
let ah = `
  vec3 zoomRevealPosition(
    vec3 start, vec3 target, float sphereRadius, float expansion
  ) {
    vec3 center = vec3(0.0, 1.2, 0.0);
    vec3 from = start - center;
    vec3 to = target - center;
    float startRadius = length(from.xy);
    float startAngle = startRadius > 0.0001 ? atan(from.y, from.x) : 0.0;
    float endAngle = length(to.xy) > 0.0001 ? atan(to.y, to.x) : startAngle;
    float angleDelta = atan(sin(endAngle - startAngle), cos(endAngle - startAngle)) * 0.1;
    float angle = startAngle + angleDelta;
    // The destination must lie beyond the tangent at the starting point:
    // dot(from.xy, destination.xy - from.xy) >= 0 prevents any inward travel.
    float endRadius = max(startRadius / cos(angleDelta), length(to.xy));
    float depthLimit = sqrt(max(sphereRadius * sphereRadius - endRadius * endRadius, 0.0));
    vec3 destination = center + vec3(
      vec2(cos(angle), sin(angle)) * endRadius,
      clamp(to.z, -depthLimit, depthLimit)
    );
    return mix(start, destination, expansion);
  }
`;
function ai(a, b2, c2) {
  return s.rB.lerp(1, c2, s.rB.smoothstep(a, 0.94, 1)) * (1 + 18 * s.rB.clamp(b2, 0, 1) * Math.pow(1 - s.rB.clamp(a, 0, 1), 1.35));
}
let aj = `
  ${U}
  uniform vec4 uGuide;
  // Cubic Bezier displacement, anchored upstream with a trailing control point.
  vec2 streamOffset(float t) {
    return t * t * (t * uGuide.xy + 3.0 * (1.0 - t) * uGuide.zw);
  }
  uniform float uTrailDispersion;
  uniform float uEndWidth;
  uniform float uMinPointSize;
  float trailSpreadScale(float progress) {
    float taper = mix(1.0, uEndWidth, smoothstep(0.94, 1.0, progress));
    return taper * (1.0 + clamp(uTrailDispersion, 0.0, 1.0) * 18.0
      * pow(1.0 - clamp(progress, 0.0, 1.0), 1.35));
  }
`, ak = `
  ${ah}
  ${aj}
  attribute float driftPhase;
  attribute vec3 driftTangent;
  attribute vec3 trailOffset;
  attribute float orbitProgress;
  attribute float particleOpacity;
  attribute float particleScale;

  uniform float uDirection;
  uniform float uDriftDistance;
  uniform float uFadeProgress;
  uniform float uDriftSpeed;
  uniform float uAccretionRatio;
  uniform float uAmbientPulse;
  uniform float uCoreIntensity;
  uniform float uExhaleStrength;
  uniform float uFormationEnabled;
  uniform float uFormationProgress;
  uniform float uGrowthEnabled;
  uniform float uGrowthProgress;
  uniform float uGrowthRadius;
  uniform float uGrowthSoftness;
  uniform float uHeadProgress;
  uniform float uInwardStrength;
  uniform float uIntensity;
  uniform float uLightReach;
  uniform float uPixelRatio;
  uniform float uStarBrightness;
  uniform float uStarVisibility;
  uniform float uTrailEnabled;
  uniform float uTrailLength;
  uniform float uTime;
  uniform float uPropagationSoftness;
  uniform float uSettleRatio;
  uniform float uLensActive;
  uniform float uLensDepth;
  uniform float uLensIllumination;
  uniform float uLensMagnification;
  uniform vec2 uLensPointer;
  attribute vec2 hoverOffset;
  uniform float uLensRadius;
  uniform float uZoomRevealExpansion;
  uniform float uZoomReveal;
  uniform vec2 uScatterSize;
  uniform float uScrollScatter;
  uniform float uRotationScatter;
  uniform float uMaxExpansion;

  varying float vBrightness;
  varying float vLens;
  varying float vOpacity;

  void main() {
    float distanceToStar = abs(orbitProgress - uHeadProgress);
    float illumination = 1.0 - smoothstep(
      uLightReach * 0.08,
      uLightReach,
      distanceToStar
    );
    illumination *= illumination * uStarVisibility;

    float distanceBehind = uDirection > 0.0
      ? uHeadProgress - orbitProgress
      : orbitProgress - uHeadProgress;
    if (distanceBehind < 0.0) {
      distanceBehind += 1.0;
    }

    float trailIllumination = 1.0 - smoothstep(
      0.0,
      max(uTrailLength, 0.0001),
      distanceBehind
    );
    trailIllumination *= trailIllumination
      * uTrailEnabled
      * uStarVisibility;
    illumination = max(illumination, trailIllumination * 0.68);

    vBrightness = uIntensity * (
      0.16 + illumination * uStarBrightness * 3.6
    );
    vOpacity = particleOpacity * (0.22 + illumination * 0.78);
    float distanceFromSource = uDirection > 0.0 ? orbitProgress : 1.0 - orbitProgress;
    float fadeStart = 0.54 * distanceFromSource + 0.2 * fract(driftPhase);
    vOpacity *= smoothstep(fadeStart, fadeStart + 0.26, uFadeProgress);
    float driftActive = step(0.0001, uDriftSpeed);
    float driftCycle = fract(driftPhase + uTime * uDriftSpeed);
    float driftFade = smoothstep(0.0, 0.1, driftCycle)
      * (1.0 - smoothstep(0.9, 1.0, driftCycle));
    vOpacity *= mix(1.0, driftFade, driftActive);
    vec3 basePosition = position + trailOffset * (trailSpreadScale(orbitProgress) - 1.0) + driftTangent
      * (driftCycle - 0.5)
      * uDriftDistance
      * uDirection
      * driftActive;
    basePosition.xy += streamOffset(orbitProgress);
    float strain = min(length(uGuide.xy - uGuide.zw), 4.0);
    basePosition.xy += trailOffset.xy * strain * sin(orbitProgress * 3.14159265);
    float radialDistance = length(basePosition.xy);
    float localProgress = clamp(
      uFormationProgress
        - radialDistance * uPropagationSoftness * 0.018,
      0.0,
      1.0
    );
    float accretionEnd = clamp(uAccretionRatio, 0.12, 0.72);
    float settleStart = max(accretionEnd + 0.08, 1.0 - uSettleRatio);
    float inward = smoothstep(0.0, accretionEnd, localProgress);
    float exhale = smoothstep(accretionEnd, settleStart, localProgress);
    vec2 radialDirection = basePosition.xy / max(radialDistance, 0.0001);
    vec3 farPosition = basePosition;
    farPosition.xy += radialDirection * uInwardStrength * (2.0 + radialDistance * 0.28);
    farPosition.z += uInwardStrength * 0.8;
    vec3 condensedPosition = vec3(
      basePosition.xy * 0.045,
      basePosition.z * 0.12
    );
    vec3 formedPosition = mix(farPosition, condensedPosition, inward);
    formedPosition = mix(formedPosition, basePosition, exhale);
    formedPosition.xy += radialDirection
      * sin(exhale * 3.14159265359)
      * (1.0 - exhale)
      * uExhaleStrength;
    float formationVisibility = mix(0.08, 0.56, inward);
    formationVisibility = mix(formationVisibility, 1.0, exhale);
    float coreBurst = exp(-pow((localProgress - accretionEnd) * 11.0, 2.0));
    vBrightness *= mix(
      1.0,
      uAmbientPulse + coreBurst * (uCoreIntensity - 1.0),
      uFormationEnabled
    );
    vOpacity *= mix(1.0, formationVisibility, uFormationEnabled);
    vec3 animatedPosition = mix(basePosition, formedPosition, uFormationEnabled);
    float scatterX = fract(sin(
      dot(vec2(orbitProgress, driftPhase), vec2(127.1, 311.7))
    ) * 43758.5453);
    float scatterY = fract(sin(
      dot(vec2(driftPhase, particleScale), vec2(269.5, 183.3))
    ) * 43758.5453);
    float scatterZ = fract(sin(
      dot(vec2(orbitProgress, particleOpacity), vec2(419.2, 371.9))
    ) * 43758.5453);
    vec3 scatteredPosition = vec3(
      (scatterX - 0.5) * uScatterSize.x,
      (scatterY - 0.5) * uScatterSize.y,
      (scatterZ - 0.5) * 0.5
    );
    scatteredPosition.y -= (1.0 - uZoomReveal) * sin(uScrollScatter * 3.14159265359)
      * (0.7 + scatterZ * 1.4);
    // Uniform directions and cube-root radii fill a sphere instead of a box.
    float scatterAzimuth = scatterX * 6.28318530718;
    float scatterHeight = scatterY * 2.0 - 1.0;
    float scatterRing = sqrt(max(0.0, 1.0 - scatterHeight * scatterHeight));
    float sphereRadius = min(uScatterSize.x * 0.34, uScatterSize.y * 0.4) * uMaxExpansion;
    float scatterRadius = pow(scatterZ, 1.0 / 3.0) * sphereRadius;
    vec3 rotationScatterPosition = vec3(
      cos(scatterAzimuth) * scatterRing,
      scatterHeight,
      sin(scatterAzimuth) * scatterRing
    ) * scatterRadius + vec3(0.0, 1.2, 0.0);
    // Zoom Reveal grows directly into the sphere, with no inward settling phase.
    vec3 revealPosition = zoomRevealPosition(
      animatedPosition, rotationScatterPosition, sphereRadius,
      uZoomRevealExpansion
    );
    animatedPosition = mix(
      mix(animatedPosition, scatteredPosition, uScrollScatter),
      revealPosition,
      uZoomReveal
    );
    // Break up the 6 while keeping the dispersed stars close to its original volume.
    animatedPosition = mix(animatedPosition, rotationScatterPosition, uRotationScatter * 0.7);
    float growthVisibility = (
      1.0 - smoothstep(
        uGrowthProgress,
        uGrowthProgress + max(uGrowthSoftness, 0.001),
        radialDistance / max(uGrowthRadius, 0.001)
      )
    ) * smoothstep(0.0, 0.025, uGrowthProgress);
    vOpacity *= mix(1.0, growthVisibility, uGrowthEnabled);
    gl_PointSize = uPixelRatio * (
      1.0 + particleScale * 1.35 + illumination * 1.25
    ) * mix(1.0, 1.0 + coreBurst * 0.35, uFormationEnabled)
      * mix(1.0, 0.3 + growthVisibility * 0.7, uGrowthEnabled);

    animatedPosition.xy = whirlPosition(animatedPosition.xy, fract(driftPhase), 0.85);
    vec4 viewPosition = modelViewMatrix * vec4(animatedPosition, 1.0);
    vec4 clipPosition = projectionMatrix * viewPosition;
    vec2 ndc = clipPosition.xy / max(clipPosition.w, 0.0001);
    float lensDistance = length(ndc - uLensPointer);
    vLens = (1.0 - smoothstep(0.0, uLensRadius, lensDistance)) * uLensActive;
    viewPosition.z += vLens * uLensDepth;
    clipPosition = projectionMatrix * viewPosition;
    clipPosition.xy = uLensPointer * clipPosition.w
      + (clipPosition.xy - uLensPointer * clipPosition.w)
      * (1.0 + vLens * uLensMagnification);
    vBrightness *= 1.0 + vLens * uLensIllumination;
    gl_PointSize *= 1.0 + vLens * uLensMagnification * 0.7;
    // Keep a stable sampling footprint, reducing opacity instead of dropping
    // tiny particles below a pixel as they travel across the screen.
    vOpacity *= min(1.0, gl_PointSize / max(uMinPointSize, 0.001));
    gl_PointSize = max(gl_PointSize, uMinPointSize);
    clipPosition.xy += clipPosition.w * hoverOffset;
    gl_Position = clipPosition;
  }
`, al = `
  varying float vBrightness;
  varying float vLens;
  varying float vOpacity;

  void main() {
    float distanceToCenter = length(gl_PointCoord - vec2(0.5)) * 2.0;
    float disc = 1.0 - smoothstep(0.22, 1.0, distanceToCenter);
    float alpha = pow(disc, 1.5) * vOpacity;

    if (alpha <= 0.001) {
      discard;
    }

    gl_FragColor = vec4(vec3(vBrightness), alpha);
  }
`;
function am(a) {
  let b2 = a >>> 0;
  return () => {
    let a2 = b2 += 1831565813;
    return a2 = Math.imul(a2 ^ a2 >>> 15, 1 | a2), (((a2 ^= a2 + Math.imul(a2 ^ a2 >>> 7, 61 | a2)) ^ a2 >>> 14) >>> 0) / 4294967296;
  };
}
function an(a, b2, c2, d) {
  let e = 43758.5453 * Math.sin(a * c2 + b2 * d);
  return e - Math.floor(e);
}
let ao = `
  ${aj}
  ${ah}
  attribute float orbitProgress;
  attribute float starAcrossOffset;
  attribute float starBrightness;
  attribute vec3 starColor;
  attribute float starDepthOffset;
  attribute float starHero;
  attribute float starOpacity;
  attribute float starScale;
  attribute float twinklePhase;
  attribute float twinkleRate;

  uniform float uIntensity;
  uniform float uAccretionRatio;
  uniform float uAmbientPulse;
  uniform float uCoreIntensity;
  uniform float uDensityFalloff;
  uniform float uFlowSpeed;
  uniform float uExhaleStrength;
  uniform float uFormationEnabled;
  uniform float uFormationProgress;
  uniform float uGrowthEnabled;
  uniform float uGrowthDirection;
  uniform float uGrowthProgress;
  uniform float uGrowthRadius;
  uniform float uGrowthSoftness;
  uniform float uInwardStrength;
  uniform float uLensActive;
  uniform float uLensDepth;
  uniform float uLensIllumination;
  uniform float uLensMagnification;
  uniform vec2 uLensPointer;
  attribute vec2 hoverOffset;
  uniform float uLensRadius;
  uniform vec2 uPathShapeCenter;
  uniform float uPathShapeBrightRetention;
  uniform float uPathShapeDepth;
  uniform float uPathShapeDepthPhase;
  uniform float uPathShapeMotion;
  uniform float uPathShapeProgress;
  uniform vec2 uPathShapeRotation;
  uniform float uPathShapeScatter;
  uniform float uPathShapeSampleCount;
  uniform vec2 uPathShapeSize;
  uniform vec2 uPathShapeTrackedScatter;
  uniform float uPathShapeTrackedSeed;
  uniform float uPathShapeTrackingEnabled;
  uniform sampler2D uPathShapeTexture;
  uniform float uZoomRevealExpansion;
  uniform float uZoomReveal;
  uniform vec2 uScatterSize;
  uniform float uScrollDrift;
  uniform float uScrollScatter;
  uniform float uRotationScatter;
  uniform float uMaxExpansion;
  uniform float uScrollSizeScale;
  uniform float uTextClearance;
  uniform float uPathMotion;
  uniform float uPathOffset;
  uniform float uFreeFlow;
  uniform float uPathSampleCount;
  uniform float uPathSpeed;
  uniform float uPixelRatio;
  uniform float uSizeFalloff;
  uniform float uInitialCount;
  uniform float uFollowupReveal;
  uniform float uFadeProgress;
  uniform float uEndFade;
  uniform float uSmallStarSize;
  uniform float uLargeStarSize;
  uniform float uCrossFlares;
  uniform float uPropagationSoftness;
  uniform float uSettleRatio;
  uniform float uTime;
  uniform float uLoopDuration;
  uniform float uLoopCoreSpeed;
  uniform float uTwinkleSpeed;
  uniform sampler2D uPathTexture;

  varying float vBrightness;
  varying vec3 vColor;
  varying float vLens;
  varying float vOpacity;
  varying float vRayStrength;

  vec3 samplePath(float progress) {
    float scaledProgress = clamp(progress, 0.0, 1.0)
      * (uPathSampleCount - 1.0);
    float lowerIndex = floor(scaledProgress);
    float upperIndex = min(lowerIndex + 1.0, uPathSampleCount - 1.0);
    float blend = fract(scaledProgress);
    vec3 lowerPoint = texture2D(
      uPathTexture,
      vec2((lowerIndex + 0.5) / uPathSampleCount, 0.5)
    ).xyz;
    vec3 upperPoint = texture2D(
      uPathTexture,
      vec2((upperIndex + 0.5) / uPathSampleCount, 0.5)
    ).xyz;
    return mix(lowerPoint, upperPoint, blend);
  }

  vec4 samplePathShape(float progress) {
    float scaledProgress = clamp(progress, 0.0, 1.0)
      * (uPathShapeSampleCount - 1.0);
    float lowerIndex = floor(scaledProgress);
    float upperIndex = min(lowerIndex + 1.0, uPathShapeSampleCount - 1.0);
    float blend = fract(scaledProgress);
    vec4 lowerPoint = texture2D(
      uPathShapeTexture,
      vec2((lowerIndex + 0.5) / uPathShapeSampleCount, 0.5)
    );
    vec4 upperPoint = texture2D(
      uPathShapeTexture,
      vec2((upperIndex + 0.5) / uPathShapeSampleCount, 0.5)
    );
    return mix(lowerPoint, upperPoint, blend);
  }

  vec2 samplePathShapeRange(float progress) {
    float sampleIndex = min(
      floor(clamp(progress, 0.0, 0.999999) * uPathShapeSampleCount),
      uPathShapeSampleCount - 1.0
    );
    return texture2D(
      uPathShapeTexture,
      vec2((sampleIndex + 0.5) / uPathShapeSampleCount, 0.5)
    ).zw;
  }

  void main() {
    float loopSeconds = 0.0;
    float loopOpacity = 1.0;
    float loopEnabled = step(0.0001, uLoopDuration);
    if (loopEnabled > 0.5) {
      float age = fract(twinklePhase / 6.28318530718 + uTime / uLoopDuration);
      loopSeconds = (age - 0.5) * uLoopDuration;
      loopOpacity = smoothstep(0.0, 0.10, age)
        * (1.0 - smoothstep(0.90, 1.0, age));
      // Keep the core's brightest anchor steady as its surrounding stars recycle.
      if (uPathMotion < 0.5 && starHero > 0.5) {
        loopSeconds = 0.0;
        loopOpacity = 1.0;
      }
    }
    float pathOffset = loopEnabled > 0.5
      ? loopSeconds * uPathSpeed * uFlowSpeed
      : uPathOffset;
    // Nearer, brighter stars cruise faster. Keep the tracked flare on its CPU path.
    float layer = clamp(starScale * 0.34 + starDepthOffset * 0.8, 0.0, 1.0);
    float mobility = uFreeFlow * (1.0 - starHero);
    float cruise = mix(1.0, 0.42 + 1.65 * layer, mobility);
    float pathPhase = fract(orbitProgress + pathOffset * cruise);
    float targetProgress = pathPhase + uDensityFalloff
      * sin(pathPhase * 6.28318530718)
      / 6.28318530718;
    float outwardTarget = uGrowthDirection > 0.0
      ? targetProgress
      : 1.0 - targetProgress;
    float growthBirth = outwardTarget * 0.24;
    float growthLocal = clamp(
      (uGrowthProgress - growthBirth) / max(1.0 - growthBirth, 0.0001),
      0.0,
      1.0
    );
    float growthTravel = growthLocal * growthLocal * (3.0 - 2.0 * growthLocal);
    float growthStart = uGrowthDirection > 0.0 ? 0.0 : 1.0;
    float emittedProgress = mix(growthStart, targetProgress, growthTravel);
    float progress = mix(targetProgress, emittedProgress, uGrowthEnabled);
    float growthVisibility = smoothstep(
      growthBirth,
      growthBirth + 0.025,
      uGrowthProgress
    );
    float middleWeight = sin(clamp(progress, 0.0, 1.0) * 3.14159265359);
    middleWeight = mix(middleWeight, 1.0, smoothstep(0.5, 1.0, progress) * (1.0 - uEndFade));
    float sizeEnvelope = mix(
      1.0,
      0.14 + 0.86 * pow(max(middleWeight, 0.0), 0.68),
      uSizeFalloff
    );
    float endpointVisibility = smoothstep(0.0, 0.055, progress)
      * (1.0 - smoothstep(0.945, 1.0, progress) * uEndFade);
    vec3 animatedPosition = position;

    if (uPathMotion > 0.5) {
      float tangentStep = 1.0 / max(uPathSampleCount - 1.0, 1.0);
      vec3 pathPosition = samplePath(progress);
      pathPosition.xy += streamOffset(progress);
      // Broad, slow currents share a rhythm; each star has its own depth and phase.
      float belly = sin(progress * 3.14159265);
      float strain = min(length(uGuide.xy - uGuide.zw), 4.0);
      float drift = mobility * (0.18 + layer * 0.38 + strain * 0.35) * belly;
      float wave = uTime * (0.28 + layer * 0.31) + twinklePhase;
      pathPosition.xy += drift * vec2(sin(wave + pathPosition.y), cos(wave * 0.73 + pathPosition.x * 0.6));
      pathPosition.z += drift * sin(wave * 0.57);
      vec3 before = samplePath(max(progress - tangentStep, 0.0));
      vec3 after = samplePath(min(progress + tangentStep, 1.0));
      vec3 tangent = normalize(after - before);
      vec3 across = normalize(vec3(-tangent.y, tangent.x, 0.0));
      float spread = trailSpreadScale(progress);
      animatedPosition = pathPosition
        + across * starAcrossOffset * spread * mix(1.0, growthTravel, uGrowthEnabled)
        + vec3(
          0.0,
          0.0,
          starDepthOffset * spread * mix(1.0, growthTravel, uGrowthEnabled)
        );
    } else {
      sizeEnvelope = 1.0;
      endpointVisibility = 1.0;
      if (loopEnabled > 0.5) {
        float angle = loopSeconds * uLoopCoreSpeed;
        float cosAngle = cos(angle);
        float sinAngle = sin(angle);
        animatedPosition.xy = vec2(
          animatedPosition.x * cosAngle - animatedPosition.y * sinAngle,
          animatedPosition.x * sinAngle + animatedPosition.y * cosAngle
        );
      }
    }

    float radialDistance = length(animatedPosition.xy);
    float localProgress = clamp(
      uFormationProgress
        - radialDistance * uPropagationSoftness * 0.018,
      0.0,
      1.0
    );
    float accretionEnd = clamp(uAccretionRatio, 0.12, 0.72);
    float settleStart = max(accretionEnd + 0.08, 1.0 - uSettleRatio);
    float inward = smoothstep(0.0, accretionEnd, localProgress);
    float exhale = smoothstep(accretionEnd, settleStart, localProgress);
    vec2 radialDirection = animatedPosition.xy / max(radialDistance, 0.0001);
    vec3 farPosition = animatedPosition;
    farPosition.xy += radialDirection * uInwardStrength * (2.0 + radialDistance * 0.28);
    farPosition.z += uInwardStrength * 0.8;
    vec3 condensedPosition = vec3(
      animatedPosition.xy * 0.045,
      animatedPosition.z * 0.12
    );
    vec3 formedPosition = mix(farPosition, condensedPosition, inward);
    formedPosition = mix(formedPosition, animatedPosition, exhale);
    formedPosition.xy += radialDirection
      * sin(exhale * 3.14159265359)
      * (1.0 - exhale)
      * uExhaleStrength;
    float formationVisibility = mix(0.06, 0.58, inward);
    formationVisibility = mix(formationVisibility, 1.0, exhale);
    float coreBurst = exp(-pow((localProgress - accretionEnd) * 11.0, 2.0));
    animatedPosition = mix(animatedPosition, formedPosition, uFormationEnabled);
    float scatterX = fract(sin(
      dot(vec2(orbitProgress, twinklePhase), vec2(127.1, 311.7))
    ) * 43758.5453);
    float scatterY = fract(sin(
      dot(vec2(twinklePhase, starScale), vec2(269.5, 183.3))
    ) * 43758.5453);
    float scatterZ = fract(sin(
      dot(vec2(orbitProgress, starBrightness), vec2(419.2, 371.9))
    ) * 43758.5453);
    float clearanceSeed = fract(sin(
      dot(vec2(starOpacity, twinkleRate), vec2(157.3, 283.9))
    ) * 43758.5453);
    float keepInCenter = step(0.72, clearanceSeed);
    float scatterSide = scatterX < 0.5 ? -1.0 : 1.0;
    float outerProgress = fract(scatterX * 2.0);
    float outerX = scatterSide * mix(
      uTextClearance,
      uScatterSize.x * 0.5,
      outerProgress
    );
    vec3 scatteredPosition = vec3(
      mix(outerX, (scatterX - 0.5) * uScatterSize.x, keepInCenter),
      (scatterY - 0.5) * uScatterSize.y,
      (scatterZ - 0.5) * 0.5
    );
    float scrollDrift = uScrollDrift * mix(0.035, 0.09, scatterZ);
    scatteredPosition.y = mod(
      scatteredPosition.y + scrollDrift + uScatterSize.y * 0.5,
      uScatterSize.y
    ) - uScatterSize.y * 0.5;
    scatteredPosition.y -= (1.0 - uZoomReveal) * sin(uScrollScatter * 3.14159265359)
      * (0.8 + scatterZ * 1.6);
    // Uniform directions and cube-root radii fill a sphere instead of a box.
    float scatterAzimuth = scatterX * 6.28318530718;
    float scatterHeight = scatterY * 2.0 - 1.0;
    float scatterRing = sqrt(max(0.0, 1.0 - scatterHeight * scatterHeight));
    float sphereRadius = min(uScatterSize.x * 0.34, uScatterSize.y * 0.4) * uMaxExpansion;
    float scatterRadius = pow(scatterZ, 1.0 / 3.0) * sphereRadius;
    vec3 rotationScatterPosition = vec3(
      cos(scatterAzimuth) * scatterRing,
      scatterHeight,
      sin(scatterAzimuth) * scatterRing
    ) * scatterRadius + vec3(0.0, 1.2, 0.0);
    // Zoom Reveal grows directly into the sphere, with no inward settling phase.
    vec3 revealPosition = zoomRevealPosition(
      animatedPosition, rotationScatterPosition, sphereRadius,
      uZoomRevealExpansion
    );
    animatedPosition = mix(
      mix(animatedPosition, scatteredPosition, uScrollScatter),
      revealPosition,
      uZoomReveal
    );
    // Break up the 6 while keeping the dispersed stars close to its original volume.
    animatedPosition = mix(animatedPosition, rotationScatterPosition, uRotationScatter * 0.7);
    float pathShapeDepthCue = 1.0;
    float pathShapeOpacityCue = 1.0;
    float pathShapeBrightKeep = 1.0;
    float shapeBaseSeed = fract(
      orbitProgress * 0.754877666
      + twinklePhase * 0.159154943
      + starScale * 0.117
    );
    float pathShapeTrackingWeight = starHero * uPathShapeTrackingEnabled;
    shapeBaseSeed = mix(
      shapeBaseSeed,
      uPathShapeTrackedSeed,
      pathShapeTrackingWeight
    );
    vec2 shapeRange = samplePathShapeRange(shapeBaseSeed);
    float shapeRangeSpan = max(
      shapeRange.y - shapeRange.x,
      1.0 / uPathShapeSampleCount
    );
    float shapeLocalSeed = clamp(
      (shapeBaseSeed - shapeRange.x) / shapeRangeSpan,
      0.0,
      1.0
    );
    float shapeLocalPhase = fract(
      shapeLocalSeed + uPathShapeMotion / shapeRangeSpan
    );
    float shapeLocalProgress = shapeLocalPhase + uDensityFalloff
      * sin(shapeLocalPhase * 6.28318530718)
      / 6.28318530718;
    float shapeSeed = mix(
      shapeRange.x,
      shapeRange.y,
      shapeLocalProgress
    );
    float shapeStep = 1.0 / max(uPathShapeSampleCount - 1.0, 1.0);
    vec3 pathShapePosition = samplePathShape(shapeSeed).xyz;
    vec2 pathShapeBefore = samplePathShape(
      max(shapeSeed - shapeStep, shapeRange.x)
    ).xy * uPathShapeSize;
    vec2 pathShapeAfter = samplePathShape(
      min(shapeSeed + shapeStep, shapeRange.y)
    ).xy * uPathShapeSize;
    vec2 pathShapeTangent = normalize(
      pathShapeAfter - pathShapeBefore + vec2(0.0001, 0.0)
    );
    vec2 pathShapeAcross = vec2(
      -pathShapeTangent.y,
      pathShapeTangent.x
    );
    float pathShapeRandomAcrossScatter = mix(
      (scatterX + scatterY - 1.0) * 0.12,
      uPathShapeTrackedScatter.x,
      pathShapeTrackingWeight
    );
    float pathShapeScatter = (
      starAcrossOffset * 1.1
      + pathShapeRandomAcrossScatter
    ) * uPathShapeScatter;
    float pathShapeDepthEnvelope = sin(
      shapeLocalProgress * 3.14159265359
    );
    float pathShapeContourDepth = sin(
      shapeLocalProgress * 3.14159265359 * 1.35
        + uPathShapeDepthPhase
    ) * uPathShapeDepth * pathShapeDepthEnvelope;
    float pathShapeRandomDepthScatter = mix(
      (scatterZ - 0.5) * 0.22,
      uPathShapeTrackedScatter.y,
      pathShapeTrackingWeight
    );
    vec3 pathShapeOffset = vec3(
      pathShapePosition.xy * uPathShapeSize
        + pathShapeAcross * pathShapeScatter,
      pathShapeContourDepth
      + starDepthOffset * 0.75
      + pathShapeRandomDepthScatter
    );
    pathShapeOffset.z *= uPathShapeScatter;
    float pathShapeCosX = cos(uPathShapeRotation.x);
    float pathShapeSinX = sin(uPathShapeRotation.x);
    pathShapeOffset = vec3(
      pathShapeOffset.x,
      pathShapeOffset.y * pathShapeCosX
        - pathShapeOffset.z * pathShapeSinX,
      pathShapeOffset.y * pathShapeSinX
        + pathShapeOffset.z * pathShapeCosX
    );
    float pathShapeCosY = cos(uPathShapeRotation.y);
    float pathShapeSinY = sin(uPathShapeRotation.y);
    pathShapeOffset = vec3(
      pathShapeOffset.x * pathShapeCosY
        + pathShapeOffset.z * pathShapeSinY,
      pathShapeOffset.y,
      -pathShapeOffset.x * pathShapeSinY
        + pathShapeOffset.z * pathShapeCosY
    );
    pathShapePosition = vec3(uPathShapeCenter, 0.0) + pathShapeOffset;
    float pathShapeFrontness = smoothstep(-1.15, 1.15, pathShapeOffset.z);
    pathShapeDepthCue = mix(0.78, 1.18, pathShapeFrontness);
    pathShapeOpacityCue = mix(0.72, 1.0, pathShapeFrontness);
    float pathShapeMiddleWeight = sin(
      clamp(shapeLocalProgress, 0.0, 1.0) * 3.14159265359
    );
    float pathShapeSizeEnvelope = mix(
      1.0,
      0.14 + 0.86 * pow(max(pathShapeMiddleWeight, 0.0), 0.68),
      uSizeFalloff
    );
    float pathShapeEndpointVisibility = smoothstep(
      0.0,
      0.055,
      shapeLocalProgress
    ) * (1.0 - smoothstep(0.945, 1.0, shapeLocalProgress));
    float pathShapeBrightSeed = fract(sin(
      dot(vec2(orbitProgress, twinklePhase), vec2(193.7, 417.2))
    ) * 43758.5453);
    pathShapeBrightKeep = max(
      starHero,
      step(1.0 - uPathShapeBrightRetention, pathShapeBrightSeed)
    );
    animatedPosition = mix(
      animatedPosition,
      pathShapePosition,
      uPathShapeProgress
    );
    endpointVisibility = mix(endpointVisibility, 1.0, max(uScrollScatter, uRotationScatter));
    sizeEnvelope = mix(sizeEnvelope, 1.0, max(uScrollScatter, uRotationScatter));
    endpointVisibility = mix(
      endpointVisibility,
      pathShapeEndpointVisibility,
      uPathShapeProgress
    );
    sizeEnvelope = mix(
      sizeEnvelope,
      pathShapeSizeEnvelope,
      uPathShapeProgress
    );

    float twinkleTime = loopEnabled > 0.5 ? loopSeconds : uTime;
    float twinkle = 0.86 + 0.14 * sin(
      twinklePhase + twinkleTime * uTwinkleSpeed * twinkleRate
    );
    float brightStarWeight = smoothstep(1.35, 1.65, starBrightness);
    float pathShapeSuppressedBright = uPathShapeProgress
      * brightStarWeight
      * (1.0 - pathShapeBrightKeep);
    vBrightness = uIntensity * starBrightness * twinkle
      * mix(
        1.0,
        uAmbientPulse + coreBurst * (uCoreIntensity - 1.0),
        uFormationEnabled
      )
      * mix(1.0, pathShapeDepthCue, uPathShapeProgress)
      * mix(1.0, 0.42, pathShapeSuppressedBright);
    vColor = starColor;
    float distanceFromSource = uPathSpeed > 0.0 ? orbitProgress : 1.0 - orbitProgress;
    float fadeStart = 0.54 * distanceFromSource + 0.2 * fract(twinklePhase / 6.28318530718);
    float followupOpacity = float(gl_VertexID) < uInitialCount ? 1.0
      : smoothstep(0.2 * fract(twinklePhase / 6.28318530718),
                   0.8 + 0.2 * fract(twinklePhase / 6.28318530718), uFollowupReveal);
    vOpacity = followupOpacity * starOpacity * smoothstep(fadeStart, fadeStart + 0.26, uFadeProgress)
      * loopOpacity
      * endpointVisibility
      * (0.92 + twinkle * 0.08)
      * mix(1.0, formationVisibility, uFormationEnabled);
    vOpacity *= mix(1.0, growthVisibility, uGrowthEnabled);
    vOpacity *= mix(1.0, pathShapeOpacityCue, uPathShapeProgress);
    vRayStrength = uCrossFlares * smoothstep(1.45, 2.8, starBrightness)
      * mix(1.0, pathShapeBrightKeep, uPathShapeProgress);
    float scrollSizeScale = mix(
      uScrollSizeScale,
      1.0,
      uPathShapeProgress * brightStarWeight * pathShapeBrightKeep
    );
    gl_PointSize = uPixelRatio
      * (0.35 + starScale * sizeEnvelope * endpointVisibility * 3.8
        * mix(uSmallStarSize, uLargeStarSize, brightStarWeight))
      * (0.97 + twinkle * 0.03)
      * mix(1.0, 1.0 + coreBurst * 0.42, uFormationEnabled)
      * mix(1.0, 0.3 + growthVisibility * 0.7, uGrowthEnabled)
      * scrollSizeScale
      * mix(1.0, pathShapeDepthCue, uPathShapeProgress);
    animatedPosition.xy = whirlPosition(animatedPosition.xy, fract(twinklePhase), 1.0 - layer);
    vec4 viewPosition = modelViewMatrix * vec4(animatedPosition, 1.0);
    vec4 clipPosition = projectionMatrix * viewPosition;
    vec2 ndc = clipPosition.xy / max(clipPosition.w, 0.0001);
    float lensDistance = length(ndc - uLensPointer);
    vLens = (1.0 - smoothstep(0.0, uLensRadius, lensDistance)) * uLensActive;
    viewPosition.z += vLens * uLensDepth;
    clipPosition = projectionMatrix * viewPosition;
    clipPosition.xy = uLensPointer * clipPosition.w
      + (clipPosition.xy - uLensPointer * clipPosition.w)
      * (1.0 + vLens * uLensMagnification);
    vBrightness *= 1.0 + vLens * uLensIllumination;
    gl_PointSize *= 1.0 + vLens * uLensMagnification * 0.7;
    vOpacity *= min(1.0, gl_PointSize / max(uMinPointSize, 0.001));
    gl_PointSize = max(gl_PointSize, uMinPointSize);
    clipPosition.xy += clipPosition.w * hoverOffset;
    gl_Position = clipPosition;
  }
`;
function ap(a, b2 = null, c2 = 0, d = 0.18, e = 0, f = 0.5, g2) {
  return new s.Zg({ blending: s.tq, depthTest: false, depthWrite: false, fragmentShader: N, toneMapped: false, transparent: true, uniforms: { uCrossFlares: { value: 1 }, uInitialCount: { value: 1e9 }, uFollowupReveal: { value: 1 }, uFadeProgress: { value: 1 }, uEndFade: { value: 1 }, uOrbitAge: { value: 1 }, uGuide: { value: new s.$i() }, uTrailDispersion: { value: 0 }, uEndWidth: { value: 1 }, uMinPointSize: { value: 0 }, uAccretionRatio: { value: X.accretionRatio }, uAmbientPulse: { value: 1 }, uCoreIntensity: { value: X.coreIntensity }, uDensityFalloff: { value: s.rB.clamp(a.densityFalloff, 0, 0.98) }, uFlowSpeed: { value: s.rB.clamp(a.flowSpeed, 0, 3) }, uExhaleStrength: { value: X.exhaleStrength }, uFormationEnabled: { value: 0 }, uFormationProgress: { value: 1 }, uGrowthEnabled: { value: 0 }, uGrowthDirection: { value: 1 }, uGrowthProgress: { value: 1 }, uGrowthRadius: { value: 8.2 }, uGrowthSoftness: { value: Y.softness }, uInwardStrength: { value: X.inwardStrength }, uIntensity: { value: s.rB.clamp(a.intensity, 0.1, 3) }, uPathMotion: { value: +!!b2 }, uPathOffset: { value: 0 }, uFreeFlow: { value: 0 }, uPathSampleCount: { value: 512 }, uPathSpeed: { value: c2 }, uPathTexture: { value: b2 }, uPathShapeCenter: { value: new s.wq() }, uPathShapeBrightRetention: { value: s.rB.clamp(f, 0, 1) }, uPathShapeDepth: { value: s.rB.clamp(d, -1.8, 1.8) }, uPathShapeDepthPhase: { value: e }, uPathShapeMotion: { value: 0 }, uPathShapeProgress: { value: 0 }, uPathShapeRotation: { value: new s.wq() }, uPathShapeScatter: { value: 1 }, uPathShapeSampleCount: { value: 1024 }, uPathShapeSize: { value: new s.wq() }, uPathShapeTrackedScatter: { value: new s.wq(g2?.acrossScatter ?? 0, g2?.depthScatter ?? 0) }, uPathShapeTrackedSeed: { value: g2?.seed ?? 0 }, uPathShapeTrackingEnabled: { value: +!!g2 }, uPathShapeTexture: { value: null }, uLensActive: { value: 0 }, uLensDepth: { value: Z.depthDisplacement }, uLensIllumination: { value: Z.illumination }, uLensMagnification: { value: Z.magnification }, uLensPointer: { value: new s.wq() }, uLensRadius: { value: 0.2 }, uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) }, uSizeFalloff: { value: s.rB.clamp(a.sizeFalloff, 0, 1) }, uSmallStarSize: { value: s.rB.clamp(a.smallSize ?? 1, 0.25, 3) }, uLargeStarSize: { value: s.rB.clamp(a.largeSize ?? 1, 0.25, 3) }, uPropagationSoftness: { value: X.propagationSoftness }, uZoomRevealExpansion: { value: 0 }, uZoomReveal: { value: 0 }, uScatterSize: { value: new s.wq(12, 12) }, uScrollDrift: { value: 0 }, uScrollScatter: { value: 0 }, uRotationScatter: { value: 0 }, uMaxExpansion: { value: 1.25 }, uScrollSizeScale: { value: 1 }, uTextClearance: { value: 3 }, uSettleRatio: { value: 0.15 }, uTime: { value: 0 }, uLoopDuration: { value: 0 }, uLoopCoreSpeed: { value: 0 }, uTwinkleSpeed: { value: s.rB.clamp(a.twinkleSpeed, 0, 2) } }, vertexShader: ao });
}
function aq(a, b2, c2) {
  let d = Math.max(Math.floor(a.length / 4), 1), e = s.rB.clamp(b2, 0, 1) * (d - 1), f = Math.floor(e), g2 = Math.min(f + 1, d - 1), h2 = e - f, i2 = 4 * f, j2 = 4 * g2;
  return c2.set(s.rB.lerp(a[i2] ?? 0, a[j2] ?? 0, h2), s.rB.lerp(a[i2 + 1] ?? 0, a[j2 + 1] ?? 0, h2), s.rB.lerp(a[i2 + 2] ?? 0, a[j2 + 2] ?? 0, h2));
}
function ar(a, b2, c2) {
  let d = a.geometry, e = d.getAttribute("position"), f = d.getAttribute("orbitProgress"), g2 = d.getAttribute(c2 ? "starScale" : "particleScale"), h2 = d.getAttribute("starDepthOffset"), i2 = d.getAttribute("starHero"), j2 = d.getAttribute("starAcrossOffset"), k2 = d.getAttribute("trailOffset"), l2 = c2?.image.data, m = new s.f5(new Float32Array(2 * e.count), 2);
  m.setUsage(s.DT), d.setAttribute("hoverOffset", m);
  let n = Array.from({ length: e.count }, () => ({ x: 0, y: 0, vx: 0, vy: 0 })), o = new s.cE(), p = { x: 0, y: 0, scale: 1 }, q = false;
  return (c3, d2, r, u2, v2, w2, x2, y2, z2, A2) => {
    let B2 = y2 && (y2.dx || y2.dy) ? y2 : null;
    if (B2 || A2 || q) {
      for (let [y3, C2] of (q = false, n.entries())) {
        if (B2 || A2) {
          let m2 = f.getX(y3);
          if (o.fromBufferAttribute(e, y3), l2) {
            let a2 = s.rB.clamp(0.34 * g2.getX(y3) + 0.8 * h2.getX(y3), 0, 1), c4 = z2 && !i2.getX(y3) ? 0.42 + 1.65 * a2 : 1, d3 = (m2 = av(f.getX(y3) + u2 * c4, b2)) * (l2.length / 4 - 1), e2 = 4 * Math.min(Math.floor(d3), l2.length / 4 - 2), k3 = d3 - e2 / 4, n2 = l2[e2] ?? 0, p2 = l2[e2 + 1] ?? 0, q2 = (l2[e2 + 4] ?? n2) - n2, r2 = (l2[e2 + 5] ?? p2) - p2, t2 = j2.getX(y3) * ai(m2, v2, w2) / (Math.hypot(q2, r2) || 1);
            o.x = n2 + q2 * k3 - r2 * t2, o.y = p2 + r2 * k3 + q2 * t2;
          } else if (k2) {
            let a2 = ai(f.getX(y3), v2, w2) - 1;
            o.x += k2.getX(y3) * a2, o.y += k2.getY(y3) * a2;
          }
          if (z2) {
            let a2 = m2 ** 3, b3 = 3 * m2 ** 2 * (1 - m2);
            o.x += z2.tip.x * a2 + z2.bend.x * b3, o.y += z2.tip.y * a2 + z2.bend.y * b3;
          }
          o.applyMatrix4(a.matrixWorld).project(c3), p.x = (o.x + 1) * d2 / 2, p.y = (1 - o.y) * r / 2, p.scale = z2 ? 0.38 / Math.sqrt(Math.max(0.3, g2.getX(y3))) : 0.05 * s.rB.clamp(g2.getX(y3), 0.5, 2);
        }
        if ((0, t.f)(C2, 2 * g2.getX(y3), x2, p, B2), A2) {
          let a2 = Math.hypot(A2.dx, A2.dy), b3 = p.x + C2.x - A2.x, c4 = p.y + C2.y - A2.y, e2 = s.rB.clamp(-(b3 * A2.dx + c4 * A2.dy) / Math.max(a2 * a2, 1e-3), 0, 1), f2 = b3 + e2 * A2.dx, g3 = c4 + e2 * A2.dy, h3 = Math.hypot(f2, g3), i3 = 0.23 * Math.min(d2, r), j3 = 13 * Math.min(a2, 0.5 * i3) * p.scale * Math.max(0, 1 - h3 / i3) ** 2;
          C2.vx += j3 * (f2 / Math.max(h3, 1) + 0.6 * A2.dx / Math.max(a2, 1)), C2.vy += j3 * (g3 / Math.max(h3, 1) + 0.6 * A2.dy / Math.max(a2, 1));
        }
        Math.abs(C2.x) + Math.abs(C2.y) + Math.abs(C2.vx) + Math.abs(C2.vy) < 0.015 ? C2.x = C2.y = C2.vx = C2.vy = 0 : q = true, m.setXY(y3, 2 * C2.x / d2, -2 * C2.y / r);
      }
      m.needsUpdate = true;
    }
  };
}
function as(a, b2 = true) {
  let c2 = Math.sin(s.rB.clamp(a, 0, 1) * Math.PI);
  return b2 ? c2 : s.rB.lerp(c2, 1, s.rB.smoothstep(a, 0.5, 1));
}
function at(a, b2 = true) {
  return s.rB.smoothstep(a, 0, 0.055) * (b2 ? 1 - s.rB.smoothstep(a, 0.945, 1) : 1);
}
function au(a, b2, c2 = true) {
  return s.rB.lerp(1, 0.14 + 0.86 * Math.pow(as(a, c2), 0.68), s.rB.clamp(b2, 0, 1));
}
function av(a, b2) {
  let c2 = (a % 1 + 1) % 1;
  return c2 + s.rB.clamp(b2, 0, 0.98) * Math.sin(c2 * Math.PI * 2) / (2 * Math.PI);
}
function aw(a, b2, c2) {
  let d = a.getPointAt(0).lengthSq(), e = a.getPointAt(1).lengthSq() < d;
  return Math.abs(b2) * ((c2 ? e : !e) ? 1 : -1);
}
function ax(a) {
  if (a <= 0.85) return a ** 3;
  let b2 = (a - 0.85) / (1 - 0.85), c2 = b2 ** 2, d = b2 ** 3;
  return (2 * d - 3 * c2 + 1) * 0.6141249999999999 + 2.1674999999999995 * (1 - 0.85) * (d - 2 * c2 + b2) + (-2 * d + 3 * c2);
}
function ay(a, b2, c2 = 0) {
  return [10.9 / 764 * (a - 679), 10.9 / 764 * (382 - b2), c2];
}
let az = "#FFC77D", aA = "#94CCF4", aB = [[-110, 420], [80, 191], [303, 78], [523, 98]], aC = [[1468, 350], [1273, 557], [1050, 690], [830, 666]];
function aD(a) {
  let [b2, ...c2] = a;
  return `M ${b2.join(" ")} C ${c2.map((a2) => a2.join(" ")).join(" ")}`;
}
function aE() {
  return { held: false, target: new s.wq(), tip: new s.wq(), previousTip: new s.wq(), tipVelocity: new s.wq(), bend: new s.wq(), bendVelocity: new s.wq() };
}
function aF(a, b2, c2 = !a.held) {
  if (a.previousTip.copy(a.tip), a.tip.distanceToSquared(a.target) + a.bend.distanceToSquared(a.target) + a.tipVelocity.lengthSq() + a.bendVelocity.lengthSq() < 1e-7) {
    let b3 = !a.tip.equals(a.target) || !a.bend.equals(a.target);
    return a.tip.copy(a.target), a.bend.copy(a.target), a.tipVelocity.set(0, 0), a.bendVelocity.set(0, 0), b3;
  }
  let d = Math.min(b2, 0.05), e = Math.max(1, Math.ceil(120 * d)), f = d / e * (c2 ? 0.18 : 1), g2 = c2 ? 225 : 420;
  for (let b3 = 0; b3 < e; b3++) for (let b4 of ["x", "y"]) a.tipVelocity[b4] += ((a.target[b4] - a.tip[b4]) * g2 - 30 * a.tipVelocity[b4]) * f, a.tip[b4] += a.tipVelocity[b4] * f, a.bendVelocity[b4] += ((a.tip[b4] - a.bend[b4]) * 80 - 10 * a.bendVelocity[b4]) * f, a.bend[b4] += a.bendVelocity[b4] * f;
  return true;
}
let aG = ay(859, 251), aH = ay(472, 530), aI = `
  varying vec3 vNormal;
  varying vec3 vLocalNormal;
  void main() {
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vLocalNormal = normal;
    gl_Position = projectionMatrix * viewPosition;
  }
`, aJ = `
  vec3 sunRim(vec3 color, float radius, float bloomScale) {
    float edge = radius - 1.0;
    float rim = exp(-pow(edge / 0.045, 2.0))
      + exp(-pow(edge / 0.11, 2.0)) * 0.22;
    vec3 warmGold = vec3(color.r, max(color.g, color.r * 0.7), color.b);
    return mix(warmGold, vec3(1.0), 0.12) * rim * 1.25 * bloomScale;
  }
`, aK = `
  uniform float uRevealBrightness;
  uniform float uWhiteHeat;
  varying vec3 vNormal;
  varying vec3 vLocalNormal;
  uniform vec3 uColor;
  uniform float uBloomScale;
  uniform vec3 uSurfaceDrift;
  ${aJ}

  float solarHash(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float solarNoise(vec3 p) {
    vec3 cell = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(solarHash(cell), solarHash(cell + vec3(1, 0, 0)), f.x),
          mix(solarHash(cell + vec3(0, 1, 0)), solarHash(cell + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(solarHash(cell + vec3(0, 0, 1)), solarHash(cell + vec3(1, 0, 1)), f.x),
          mix(solarHash(cell + vec3(0, 1, 1)), solarHash(cell + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }

  void main() {
    vec3 normal = normalize(vNormal);
    float facing = max(normal.z, 0.0);
    vec3 surface = normalize(vLocalNormal);
    // Visible convection at hero scale, with continuous rather than random motion.
    vec3 drift = uSurfaceDrift;
    float broad = solarNoise(surface * 5.0 + vec3(7.1, 2.8, 4.3) + drift);
    vec3 warped = surface * 15.0 + broad * 2.2 + drift.yzx * 2.0;
    float cells = solarNoise(warped);
    // Fade the finest detail when it becomes smaller than a screen pixel.
    float detailVisibility = 1.0 - smoothstep(0.5, 1.5, length(fwidth(surface * 42.0)));
    float grain = mix(0.5, solarNoise(surface * 42.0 + drift.zxy * 4.0), detailVisibility);
    float heat = smoothstep(0.15, 0.85, broad * 0.45 + cells * 0.4 + grain * 0.15);
    // At full-disk scale, granulation contributes only subtle contrast.
    heat = mix(0.5, heat, 0.18);
    float colorEnergy = 1.0 - min(uColor.r, min(uColor.g, uColor.b));
    // Map temperature to orange, gold, then yellow, without adding white.
    // Keep the blue channel low so HDR bloom cannot bleach the hot patches.
    vec3 deepOrange = uColor * vec3(1.0, mix(1.0, 0.62, colorEnergy), 1.0);
    vec3 gold = vec3(uColor.r, max(uColor.g, uColor.r * 0.48), uColor.b);
    vec3 hotYellow = vec3(uColor.r, max(uColor.g, uColor.r * 0.92), uColor.b);
    vec3 surfaceColor = mix(deepOrange, gold, smoothstep(0.12, 0.58, heat));
    surfaceColor = mix(surfaceColor, hotYellow, smoothstep(0.5, 0.88, heat));
    float roundness = mix(0.5, 1.0, sqrt(facing))
      * (0.9 + 0.1 * dot(normal, normalize(vec3(-0.4, 0.5, 1.0))));
    vec3 emission = surfaceColor
      * mix(1.1, 2.2, heat) * roundness * (1.0 + colorEnergy * 0.15);
    // Feather the outer ~8% into the optical halo's color at the limb.
    // Keep the sphere opaque so it still occludes stars and masks bloom.
    vec3 limbGlow = uColor * (0.28 + 0.055) * 4.0 * uBloomScale;
    emission = mix(limbGlow, emission, smoothstep(0.0, 0.4, facing));
    emission += sunRim(uColor, sqrt(max(1.0 - facing * facing, 0.0)), uBloomScale);
    // Fade a white-hot surface into the live texture without a second mesh or
    // changing opacity/depth, so the sun continues to hide the moon and stars.
    vec3 whiteHot = vec3(2.2) * mix(0.65, 1.0, sqrt(facing))
      + sunRim(vec3(1.0), sqrt(max(1.0 - facing * facing, 0.0)), uBloomScale);
    emission = mix(emission, whiteHot, uWhiteHeat);
    emission *= mix(0.78, 1.0, smoothstep(0.0, 0.75, facing));
    // Brighten the textured surface itself; keep depth and opacity stable.
    gl_FragColor = vec4(emission * uRevealBrightness, 1.0);
  }
`, aL = `
  varying vec2 vPoint;
  void main() {
    vPoint = (uv - 0.5) * 14.0;
    vec4 viewCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    vec2 scale = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz));
    viewCenter.xy += position.xy * scale;
    gl_Position = projectionMatrix * viewCenter;
  }
`, aM = `
  uniform float uRevealBrightness;
  uniform float uWhiteHeat;
  varying vec2 vPoint;
  uniform vec3 uColor;
  uniform float uFlareIntensity;
  uniform float uBloomScale;
  ${aJ}
  void main() {
    float radius = length(vPoint);
    float outside = max(radius - 1.0, 0.0);
    // A tight rim plus a much fainter, long tail; no visible halo boundary.
    float halo = exp(-outside * 4.8) * 0.28
      + exp(-outside * 1.15) * 0.055;
    halo *= 1.0 - smoothstep(4.5, 7.0, radius);
    vec2 p = abs(vPoint);
    // Shorter rays retain their narrow cores, with soft light around each axis.
    float horizontal = exp(-p.y * 95.0) * exp(-p.x * 0.85)
      + exp(-p.y * 12.0) * exp(-p.x * 1.0) * 0.24
      + exp(-p.y * 4.0) * exp(-p.x * 1.2) * 0.045;
    float vertical = exp(-p.x * 95.0) * exp(-p.y * 0.85)
      + exp(-p.x * 12.0) * exp(-p.y * 1.0) * 0.24
      + exp(-p.x * 4.0) * exp(-p.y * 1.2) * 0.045;
    float fade = 1.0 - smoothstep(2.8, 4.2, max(p.x, p.y));
    float rays = (horizontal + vertical) * fade * uFlareIntensity;
    // The halo cools from white to the normal palette along with the surface.
    vec3 glowColor = mix(uColor, vec3(1.0), uWhiteHeat);
    vec3 light = glowColor * halo * 4.0 * uBloomScale
      + sunRim(glowColor, radius, uBloomScale)
      + mix(glowColor, vec3(1.0), 0.2) * rays * 2.6;
    gl_FragColor = vec4(light * uRevealBrightness, 1.0);
  }
`;
function aN({ radius: a = 1, color: d = "#F87915", playing: e = true, reducedMotion: f = false, bloomIntensity: g2 = 0.35, surfaceSpeed: i2 = 4, flareIntensity: j2 = 0, surfaceRef: k2, revealRef: l2, loop: m }) {
  let n = (0, c.useRef)(0), o = (0, c.useRef)(null), p = (0, c.useRef)(null), q = (0, c.useMemo)(() => ({ uRevealBrightness: { value: 1 }, uWhiteHeat: { value: 0 }, uColor: { value: new s.Es(d) }, uSurfaceDrift: { value: new s.cE() }, uBloomScale: { value: g2 / 0.7 }, uFlareIntensity: { value: j2 } }), [d, g2, j2]);
  return (0, h.f)((a2, b2) => {
    for (let a3 of (m || !e || f || (n.current += Math.min(b2, 0.05) * s.rB.clamp(i2, 0, 4)), [o.current, p.current])) {
      if (!a3) continue;
      a3.uniforms.uWhiteHeat.value = l2?.current.sunWhiteHeat ?? 0, a3.uniforms.uRevealBrightness.value = a3 === p.current ? l2?.current.halo ?? 1 : l2?.current.surface ?? 1;
      let b3 = a3.uniforms.uSurfaceDrift.value;
      m ? b3.set(...(function(a4, b4, c2) {
        let d2 = Number.isFinite(b4) ? Math.max(2, Math.min(120, b4)) : 8, e2 = (a4 % d2 + d2) % d2 / d2 * Math.PI * 2, f2 = d2 * Math.max(0, Math.min(4, c2)) / (2 * Math.PI), g3 = Math.sin(e2) * f2, h2 = (1 - Math.cos(e2)) * f2;
        return [0.12 * g3 + 0.082319 * h2, 0.072 * g3 - 0.137199 * h2, -0.096 * g3];
      })(m.time.current, m.duration, i2)) : b3.set(0.12, 0.072, -0.096).multiplyScalar(f ? 0 : n.current);
    }
  }), (0, b.jsxs)(b.Fragment, { children: [(0, b.jsxs)("mesh", { name: "sun-surface", ref: k2, children: [(0, b.jsx)("sphereGeometry", { args: [a, 64, 48] }), (0, b.jsx)("shaderMaterial", { ref: o, vertexShader: aI, fragmentShader: aK, uniforms: q, toneMapped: false })] }), (0, b.jsxs)("mesh", { name: "sun-corona-and-flare", renderOrder: 110, frustumCulled: false, children: [(0, b.jsx)("planeGeometry", { args: [14 * a, 14 * a] }), (0, b.jsx)("shaderMaterial", { ref: p, vertexShader: aL, fragmentShader: aM, uniforms: q, blending: s.UM, blendSrc: s.tx, blendDst: s.Vt, blendSrcAlpha: s.DB, blendDstAlpha: s.Vt, transparent: true, depthWrite: false, toneMapped: false })] })] });
}
function aO(a) {
  return a.map(([a2, b2]) => {
    let [c2, d] = ay(a2, b2);
    return new s.wq(c2, d);
  });
}
let aP = `
  ${U}
  uniform float uRestCount;
  uniform vec2 uGoldTail[4];
  uniform vec2 uBlueTail[4];

  vec2 tailPosition(float t, bool gold) {
    vec2 a = gold ? uGoldTail[0] : uBlueTail[0];
    vec2 b = gold ? uGoldTail[1] : uBlueTail[1];
    vec2 c = gold ? uGoldTail[2] : uBlueTail[2];
    vec2 d = gold ? uGoldTail[3] : uBlueTail[3];
    float k = 1.0 - t;
    return k*k*k*a + 3.0*k*t*(k*b + t*c) + t*t*t*d;
  }

  attribute float starSize;
  attribute float brightness;
  uniform float uGlint;
  uniform vec2 uBlueTip;
  uniform float uSpread;
  uniform vec3 uHover;
  uniform float uAspect;
  uniform float uScale;
  uniform float uMaxFlareSize;
  varying float vBrightness;
  varying vec3 vColor;
  varying float vLens;
  varying float vOpacity;
  varying float vRayStrength;
  void main() {
    vBrightness = brightness * mix(1.0, uGlint, step(20.0, starSize));
    vColor = color;
    vLens = 0.0;
    vOpacity = 0.8;
    vRayStrength = step(20.0, starSize);
    vec3 skyPosition = position;
    if (vRayStrength > 0.5) skyPosition.xy += uBlueTip;
    if (vRayStrength < 0.5) skyPosition.xy *= 1.0 + uSpread * (0.05 + brightness * 0.08);
    float glow = 0.0;
    if (vRayStrength < 0.5 && uOrbitAge < 1.0) {
      float seed = fract(brightness * 23.7);
      vec2 whirl = whirlPosition(skyPosition.xy, seed, 1.0 - brightness);
      // Keep the ambient sky steady while the stream particles circle the title.
      skyPosition.xy = mix(skyPosition.xy, whirl, float(gl_VertexID) < uRestCount ? 0.10 : 1.0);
      if (float(gl_VertexID) >= uRestCount) {
        float delay = 0.23 * fract(position.z * 37.2);
        float age = max(0.0, uOrbitAge - delay);
        // Stagger the return, leaving time to coast along the tail before fading.
        float returnDelay = fract(position.z * 13.7);
        float settle = smoothstep(0.49 + 0.13 * returnDelay, 0.90 + 0.10 * returnDelay, uOrbitAge);
        float travel = smoothstep(0.0, 0.27, age) * (1.0 - settle);
        float inWhirl = smoothstep(0.08, 0.35, age) * (1.0 - smoothstep(0.0, 0.86, settle));
        float tailT = 0.14 + seed * 0.20 + travel * 0.52;
        bool gold = color.r > color.b;
        vec2 tail = tailPosition(tailT, gold);
        vec2 tangent = normalize(tailPosition(tailT + 0.01, gold) - tail);
        tail += vec2(-tangent.y, tangent.x) * (returnDelay - 0.5) * 0.9 * settle;
        skyPosition.xy = mix(tail, skyPosition.xy, inWhirl);
        vOpacity *= smoothstep(0.0, 0.045, age) * (1.0 - smoothstep(0.46, 1.0, settle));
      }
      glow = smoothstep(0.02, 0.27, uOrbitAge) * (1.0 - smoothstep(0.55, 0.98, uOrbitAge));
      vBrightness *= 1.0 + glow * 1.9;
    }
    if (float(gl_VertexID) >= uRestCount) {
      float radius = length(skyPosition.xy / vec2(1.0, 0.62));
      vOpacity *= smoothstep(0.02, 0.27, uOrbitAge) * (1.0 - smoothstep(7.0, 17.0, radius));
    }
    gl_Position = projectionMatrix * modelViewMatrix * vec4(skyPosition, 1.0);
    if (vRayStrength < 0.5) {
      vec2 aspect = vec2(uAspect, 1.0);
      vec2 away = (gl_Position.xy / gl_Position.w - uHover.xy) * aspect;
      float distanceToPointer = length(away);
      float influence = 1.0 - smoothstep(0.0, 0.30, distanceToPointer);
      gl_Position.xy += gl_Position.w * away / max(distanceToPointer, 0.045)
        / aspect * influence * uHover.z * 0.045;
    }
    gl_PointSize = max(1.0, starSize * uScale * (1.0 + 0.55 * glow));
    if (vRayStrength > 0.5) gl_PointSize = min(gl_PointSize, uMaxFlareSize);
  }
`;
function aQ({ hover: a, x: d, y: e, radius: f, color: g2, intro: i2, start: j2, star: k2 = false }) {
  let l2 = (0, c.useRef)(null), m = (0, c.useRef)(null), n = (0, c.useRef)(new s.cE()), o = (0, c.useMemo)(() => ({ uBodyHover: { value: new s.cE() }, uTint: { value: new s.Es(g2) } }), [g2]);
  return (0, h.f)(({ camera: b2, size: c2 }, d2) => {
    if (!l2.current || !m.current) return;
    let e2 = l2.current.uniforms.uBodyHover.value, { elapsed: g3 } = i2.current, h2 = s.rB.smootherstep(g3, j2, j2 + 1.05), k3 = 1 - Math.exp(-14 * d2), o2 = 0;
    if (a.current.active) {
      let d3 = m.current.getWorldPosition(n.current).project(b2), g4 = 2 * f * b2.zoom, h3 = (a.current.x - d3.x) * c2.width / g4, i3 = (a.current.y - d3.y) * c2.height / g4;
      (o2 = 1 - s.rB.smoothstep(Math.hypot(h3, i3), 0.35, 1)) > 0 && (e2.x = s.rB.lerp(e2.x, h3, k3), e2.y = s.rB.lerp(e2.y, i3, k3));
    }
    e2.z = s.rB.lerp(e2.z, o2 * h2, k3);
  }), (0, b.jsxs)("mesh", { ref: m, position: ay(d, e, 1.1), renderOrder: 111, children: [(0, b.jsx)("planeGeometry", { args: [2 * f, 2 * f] }), (0, b.jsx)("shaderMaterial", { ref: l2, uniforms: o, transparent: true, depthWrite: false, depthTest: false, blending: s.tq, vertexShader: `
        varying vec2 vPoint;
        void main() {
          vPoint = uv * 2.0 - 1.0;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `, fragmentShader: `
        varying vec2 vPoint;
        uniform vec3 uBodyHover;
        uniform vec3 uTint;
        void main() {
          ${k2 ? `
            vec2 p = abs(vPoint);
            float along = max(p.x, p.y);
            float across = min(p.x, p.y);
            float taper = 1.0 - smoothstep(0.0, 0.94, along);
            float width = max(0.012 + 0.05 * taper, fwidth(across) * 0.65);
            float ray = exp(-across / width) * taper;
            vec2 direction = vPoint / max(length(vPoint), 0.001);
            float facing = clamp(dot(direction, uBodyHover.xy) * 1.6, -1.0, 1.0);
            float light = ray * (0.40 + 0.23 * facing);
          ` : `
            vec2 offset = vPoint - uBodyHover.xy * 0.55;
            float light = 0.28 * exp(-7.0 * dot(offset, offset)) * (1.0 - smoothstep(0.7, 1.0, length(vPoint)));
          `}
          gl_FragColor = vec4(uTint, light * uBodyHover.z);
        }
      ` })] });
}
function aR({ guides: a, orbitAge: d, handles: e, hover: f, intro: g2, onReady: i2, onStarsRevealed: k2, warmColor: l2, coolColor: m, sunSurfaceRef: n }) {
  let o = (0, c.useRef)(null), p = (0, c.useRef)(null), q = (0, c.useRef)({ age: 1, meeting: new s.wq() }), r = (0, c.useRef)(null), t2 = (0, c.useRef)(0), u2 = (0, c.useRef)(false), v2 = (0, j.f)((a2) => Math.min(a2.size.width, 1358 * a2.size.height / 764)), w2 = (0, j.f)((a2) => a2.size.width / Math.max(1, a2.size.height)), x2 = (0, j.f)((a2) => a2.viewport.dpr), y2 = (0, c.useRef)(null), z2 = (0, c.useRef)({ sunWhiteHeat: 0.12, halo: 1, surface: 1 }), A2 = (0, c.useMemo)(() => {
    let a2 = 6281, b2 = () => (a2 = Math.imul(a2, 1664525) + 1013904223 >>> 0) / 4294967296, c2 = [], d2 = [], e2 = [], f2 = [], g3 = new s.Es(m), h2 = Math.max(1358, 764 * w2), i3 = Math.max(764, 1358 / w2), j2 = Math.min(1200, Math.ceil(180 * h2 * i3 / 1037512));
    for (let a3 = 0; a3 < j2; a3++) {
      let a4 = 679 + (b2() - 0.5) * h2, j3 = 382 + (b2() - 0.5) * i3;
      c2.push(...ay(a4, j3, -2)), d2.push(g3.r, g3.g, g3.b), e2.push(1.6 + 3.4 * b2()), f2.push(0.35 + 0.65 * b2());
    }
    c2.push(...ay(472, 530, 0.5)), d2.push(g3.r, g3.g, g3.b), e2.push(28), f2.push(3.8);
    let k3 = e2.length, n2 = new s.Es(l2);
    for (let a3 = 0; a3 < 1920; a3++) {
      let a4 = 2 * b2() * Math.PI, h3 = 1.6 + 4.8 * Math.sqrt(-2 * Math.log(1 - b2()));
      c2.push(h3 * Math.cos(a4), 0.62 * h3 * Math.sin(a4), -2 + b2());
      let i4 = 0.5 > b2() ? g3 : n2;
      d2.push(i4.r, i4.g, i4.b), e2.push(2 + 3 * b2()), f2.push(0.4 + 0.6 * b2());
    }
    return { restCount: k3, positions: new Float32Array(c2), colors: new Float32Array(d2), sizes: new Float32Array(e2), brightness: new Float32Array(f2) };
  }, [w2, m, l2]), B2 = (0, c.useMemo)(() => ({ uGlint: { value: 1 }, uSpread: { value: 0 }, uOrbitAge: { value: 1 }, uRestCount: { value: A2.restCount }, uGoldTail: { value: aO(aB) }, uBlueTail: { value: aO(aC) }, uBlueTip: { value: a.blue.tip }, uHover: { value: new s.cE() }, uAspect: { value: w2 }, uScale: { value: v2 / 1358 * x2 }, uMaxFlareSize: { value: 28 * x2 } }), [v2, x2, w2, a, A2]);
  return (0, h.f)((b2, c2) => {
    let h2 = 764 * v2 / 14802.2;
    for (let b3 of (d.current = (function(a2, b4, c3) {
      let { gold: d2, blue: e2 } = b4;
      if (a2.age >= 1) {
        aF(d2, c3), aF(e2, c3);
        let b5 = aG[0] + d2.tip.x, f3 = aG[1] + d2.tip.y, g4 = aH[0] + e2.tip.x, h3 = aH[1] + e2.tip.y, i3 = b5 - g4, j3 = f3 - h3, k3 = d2.tip.x - d2.previousTip.x, l4 = d2.tip.y - d2.previousTip.y, m3 = e2.tip.x - e2.previousTip.x, n2 = e2.tip.y - e2.previousTip.y, o2 = k3 - m3, p2 = l4 - n2, q2 = s.rB.clamp((i3 * o2 + j3 * p2) / Math.max(o2 * o2 + p2 * p2, 1e-9), 0, 1);
        if (Math.hypot(i3 - q2 * o2, j3 - q2 * p2) >= 0.52) return 1;
        for (let c4 of (a2.meeting.set((b5 + g4 - q2 * (k3 + m3)) / 2, (f3 + h3 - q2 * (l4 + n2)) / 2), a2.age = 0, [d2, e2])) c4.held || (c4.tipVelocity.multiplyScalar(0.18), c4.bendVelocity.multiplyScalar(0.18)), c4.held = false;
        return a2.age;
      }
      let f2 = s.rB.lerp(8.4, 15, s.rB.smootherstep(a2.age, 0.45, 0.72));
      a2.age = Math.min(1, a2.age + c3 / f2);
      let g3 = 1 - s.rB.smootherstep(a2.age, 0.55, 1);
      for (let d3 of ["gold", "blue"]) {
        let e3 = b4[d3], f3 = "gold" === d3 ? aG : aH;
        e3.target.set((a2.meeting.x - f3[0]) * g3, (a2.meeting.y - f3[1]) * g3), aF(e3, c3, false);
      }
      return a2.age;
    })(q.current, a, Math.min(c2, 0.05)), ["gold", "blue"])) {
      let c3 = a[b3];
      if (c3.tip.equals(c3.previousTip)) continue;
      let d2 = "gold" === b3 ? o.current : p.current;
      d2?.position.set(c3.tip.x, c3.tip.y, 0), e.current?.style.setProperty(`--${b3}-x`, `${c3.tip.x * h2}px`), e.current?.style.setProperty(`--${b3}-y`, `${-c3.tip.y * h2}px`);
    }
    r.current?.setDrawRange(0, d.current < 1 ? A2.sizes.length : A2.restCount), t2.current < 2 && 2 == ++t2.current && i2();
    let j2 = g2.current;
    j2.elapsed += 25 / 12 * Math.min(c2, 0.1);
    let l3 = j2.elapsed, m2 = s.rB.smootherstep(l3, 0.6, 1.65);
    if (z2.current.surface = m2, z2.current.halo = m2, j2.blueStarReveal = s.rB.smootherstep(l3 - 1.77, 0, 1.05), y2.current) {
      let a2 = y2.current.uniforms;
      a2.uOrbitAge.value = d.current, a2.uGlint.value = j2.blueStarReveal;
      let b3 = s.rB.clamp(window.scrollY / Math.max(window.innerHeight, 1), 0, 1);
      a2.uSpread.value = b3 * (2 - b3);
      let e2 = f.current, g3 = a2.uHover.value;
      g3.set(e2.x, e2.y, s.rB.damp(g3.z, +!!e2.active, 14, c2));
    }
    !u2.current && l3 >= 4.37 && (u2.current = true, k2());
  }, -1), (0, b.jsxs)(b.Fragment, { children: [(0, b.jsxs)("points", { frustumCulled: false, children: [(0, b.jsxs)("bufferGeometry", { ref: r, children: [(0, b.jsx)("bufferAttribute", { attach: "attributes-position", args: [A2.positions, 3] }), (0, b.jsx)("bufferAttribute", { attach: "attributes-color", args: [A2.colors, 3] }), (0, b.jsx)("bufferAttribute", { attach: "attributes-starSize", args: [A2.sizes, 1] }), (0, b.jsx)("bufferAttribute", { attach: "attributes-brightness", args: [A2.brightness, 1] })] }), (0, b.jsx)("shaderMaterial", { ref: y2, vertexShader: aP, fragmentShader: N, uniforms: B2, vertexColors: true, transparent: true, depthWrite: false, blending: s.tq, toneMapped: false })] }), (0, b.jsxs)("group", { ref: o, children: [(0, b.jsx)(aQ, { hover: f, x: 859, y: 251, radius: 0.86, color: l2, intro: g2, start: 0.6 }), (0, b.jsx)("group", { position: ay(859, 251, 0.6), children: (0, b.jsx)(aN, { radius: 26 * 10.9 / 764, color: l2, playing: false, bloomIntensity: 0.5, revealRef: z2, surfaceRef: n }) })] }), (0, b.jsx)("group", { ref: p, children: (0, b.jsx)(aQ, { hover: f, star: true, x: 472, y: 530, radius: 0.56, color: m, intro: g2, start: 1.77 }) })] });
}
let aT = { ...$, density: 1.2, spread: 0.3, intensity: 1.4 }, aU = { ...K, enabled: false }, aV = { ...M, profile: "starburst", secondaryScale: 0.55, maxStarburstRadius: 28, intensity: 0.4, secondary: 0.7, streakLength: 0.095 }, aW = { ...L, density: 3.4, size: 1.65, flowSpeed: 0.55, flowInward: false, scatter: 0.36, densityFalloff: 0.08, sizeFalloff: 0.12, twinkleSpeed: 0.45 };
// Undo the portrait canvas rotation before applying the desktop physics.
const portrait = matchMedia('(max-width: 760px) and (orientation: portrait)');
function scenePointer(event, element) {
  const rect = element.getBoundingClientRect();
  const x = event.clientX - rect.left, y = event.clientY - rect.top;
  return portrait.matches
    ? { x: y, y: rect.width - x, width: rect.height, height: rect.width }
    : { x, y, width: rect.width, height: rect.height };
}
function AstraSolHero({ intro: a }) {
  let [d, e] = (0, c.useState)(false), [f, g2] = (0, c.useState)(false), h2 = (0, c.useCallback)(() => e(true), []), i2 = (0, c.useRef)(null), j2 = (0, c.useMemo)(() => [i2], []), k2 = (0, c.useMemo)(() => ({ gold: aE(), blue: aE() }), []), l2 = (0, c.useRef)(1), m = (0, c.useRef)(null), n = (0, c.useRef)(null), o = (0, c.useRef)({ x: 0, y: 0, active: false }), p = (0, c.useMemo)(() => {
    let b2, c2;
    return { ...(b2 = [az, "#FFE5BD", "#E8AC62", "#FFF2D9", "#FFFAF0"], c2 = [aA, "#D7EDFF", "#639EC4", "#B8E0FA", "#F2FAFF"], { width: 1358, height: 764, worldHeight: 10.9, centerX: 679, centerY: 382, cameraCenterY: 0, scrollTravelSeconds: 12, flareAnchors: [{ x: 472, y: 530, color: aA, scale: 2.5 }], paths: [{ d: `${aD(aB)} C 682 103 800 166 859 251`, depth: 0.22, phase: 0.16, speed: 0.025, strong: true, colors: b2, fadeEnd: false }, { d: "M -96 430 C 91 202 311 90 530 110 C 688 115 806 178 859 251", depth: -0.16, phase: 0.72, speed: -0.018, strong: false, colors: b2, fadeEnd: false }, { d: `${aD(aC)} C 670 662 544 619 472 530`, depth: 0.24, phase: 0.38, speed: 0.021, strong: true, colors: c2, fadeEnd: false, endWidth: 0.22, followupDensity: 0.6 }, { d: "M 1454 340 C 1262 546 1042 678 823 654 C 664 650 538 607 472 530", depth: -0.18, phase: 0.58, speed: -0.016, strong: false, colors: c2, fadeEnd: false, endWidth: 0.22, followupDensity: 0.6 }] }), intro: a, guides: k2, orbitAge: l2 };
  }, [a, k2]);
  function q(a2, b2) {
    if (!a2.isPrimary || 0 !== a2.button || l2.current < 1 || m.current) return;
    let c2 = k2[b2], d2 = n.current?.getBoundingClientRect();
    if (!d2?.height) return;
    const point = scenePointer(a2, n.current.parentElement);
    let e2 = 10.9 / (portrait.matches ? d2.width : d2.height);
    m.current = { id: a2.pointerId, color: b2, x: point.x - c2.tip.x / e2, y: point.y + c2.tip.y / e2 }, c2.tipVelocity.multiplyScalar(0.18), c2.bendVelocity.multiplyScalar(0.18), c2.held = true, c2.target.copy(c2.tip), a2.currentTarget.setPointerCapture(a2.pointerId), o.current.active = false;
  }
  function r(a2) {
    if (a2.pointerId !== m.current?.id) return;
    let b2 = k2[m.current.color];
    b2.held && (b2.held = false, b2.target.set(0, 0)), m.current = null;
  }
  return (0, b.jsxs)("div", { className: aS.default.hero, "data-ready": d, "data-stars-revealed": f, onPointerMove: function(a2) {
    let b2 = scenePointer(a2, a2.currentTarget), c2 = m.current;
    if (!c2) {
      o.current = { x: b2.x / b2.width * 2 - 1, y: 1 - b2.y / b2.height * 2, active: "mouse" === a2.pointerType && !a2.buttons };
      return;
    }
    if (a2.pointerId !== c2.id || !k2[c2.color].held) return;
    let d2 = n.current?.getBoundingClientRect();
    if (!d2?.height) return;
    let e2 = 10.9 / (portrait.matches ? d2.width : d2.height), f2 = Math.min(b2.width, Math.max(0, b2.x)), g3 = Math.min(b2.height, Math.max(0, b2.y));
    k2[c2.color].target.set((f2 - c2.x) * e2, (c2.y - g3) * e2);
  }, onPointerUp: r, onPointerCancel: r, onLostPointerCapture: r, onPointerLeave: () => {
    o.current.active = false;
  }, children: [(0, b.jsx)(ac, { className: aS.default.field, ariaLabel: "Astra Sol: a golden star stream ending in a sun, opposite an icy blue star stream.", pathLayout: p, backgroundColor: "#03101A", animationPreset: "none", trailDispersion: 0.56, minimumParticleSize: 2, interactionMode: "hover-drift", showLabels: false, showCenterCluster: false, stars: aW, orbitalDust: aT, dirtyGlass: aU, lensFlare: aV, bloomIntensity: 0.4, sceneContent: (0, b.jsx)(aR, { intro: a, hover: o, guides: k2, orbitAge: l2, handles: n, onReady: h2, onStarsRevealed: () => g2(true), warmColor: az, coolColor: aA, sunSurfaceRef: i2 }), sceneOccluders: j2 }), (0, b.jsxs)("div", { className: aS.default.handles, ref: n, "data-ready": f, children: [(0, b.jsx)("span", { className: aS.default.sunHandle, onPointerDown: (a2) => q(a2, "gold") }), (0, b.jsx)("span", { className: aS.default.starHandle, onPointerDown: (a2) => q(a2, "blue") })] })] });
}
export {
  AstraSolHero
};
