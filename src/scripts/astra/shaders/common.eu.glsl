
  ${X}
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
