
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
