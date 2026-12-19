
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
