
  ${eu}
  ${es}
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
  uniform vec2 uViewport;
  uniform vec4 uStrokes[16];
  uniform float uAges[16];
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
    vec4 world = modelMatrix * vec4(animatedPosition, 1.0);
    world.xy = whirlPosition(world.xy, fract(twinklePhase), 1.0 - layer);
    vec4 viewPosition = viewMatrix * world;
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
    // A short screen-space wake follows the pointer, then springs back.
    vec2 pixel = (ndc * vec2(.5, -.5) + .5) * uViewport;
    vec2 wake = vec2(0.);
    for (int i = 0; i < 16; ++i) {
      float age = uAges[i];
      if (age >= 1.) continue;
      vec4 stroke = uStrokes[i];
      vec2 delta = pixel - stroke.xy;
      delta -= stroke.zw * clamp(dot(delta, stroke.zw) / max(dot(stroke.zw, stroke.zw), .01), 0., 1.);
      float falloff = 1. - smoothstep(0., min(uViewport.x, uViewport.y) * .16, length(delta));
      wake += stroke.zw * falloff * sin(age * 7.) * exp(-4. * age);
    }
    clipPosition.xy += clipPosition.w * vec2(2., -2.) * wake / uViewport / sqrt(max(.5, starScale));
    gl_Position = clipPosition;
  }
