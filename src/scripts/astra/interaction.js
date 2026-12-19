import { MathUtils, Vector2 } from 'three';

export function createInteraction(lights, meshes, uniforms, motion) {
  const events = new AbortController();
  const options = { signal: events.signal };
  const viewport = uniforms.uViewport.value;
  const orbit = uniforms.uOrbitAge;
  const meeting = new Vector2();
  const pointer = new Vector2();
  const last = new Vector2();
  const ages = uniforms.uAges.value;
  let hovering = false, stroke = 0, drag = null;

  const stars = lights.map((light, i) => {
    const handle = document.createElement('span');
    handle.className = 'astra-handle';
    handle.setAttribute('aria-hidden', 'true');
    document.body.append(handle);
    const star = {
      handle, light, origin: new Vector2(), scale: new Vector2(),
      target: new Vector2(), tip: new Vector2(), bend: new Vector2(),
      velocity: new Vector2(), trailVelocity: new Vector2(),
      previous: new Vector2(), point: new Vector2(),
      guide: meshes[i * 2].material.uniforms.uGuide.value,
    };
    meshes[i * 2 + 1].material.uniforms.uGuide.value = star.guide;
    handle.addEventListener('pointerdown', e => {
      if (drag || !e.isPrimary || e.button !== 0 || orbit.value < 1 || motion.matches) return;
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
      drag = { star, id: e.pointerId, offset: new Vector2(e.clientX, e.clientY).sub(star.tip) };
      star.velocity.multiplyScalar(.18);
      star.trailVelocity.multiplyScalar(.18);
      star.target.copy(star.tip);
      hovering = false;
    }, options);
    return star;
  });

  function release(e) {
    if (!drag || (e?.pointerId != null && e.pointerId !== drag.id)) return;
    const { star, id } = drag;
    drag = null;
    star.target.set(0, 0);
    if (star.handle.hasPointerCapture(id)) star.handle.releasePointerCapture(id);
  }
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) {
    window.addEventListener(name, release, options);
  }
  document.addEventListener('pointerleave', () => { hovering = false; }, options);
  window.addEventListener('pointermove', e => {
    if (motion.matches || orbit.value < 1) return;
    if (drag) {
      if (e.pointerId === drag.id) {
        drag.star.target.set(MathUtils.clamp(e.clientX, 0, viewport.x),
          MathUtils.clamp(e.clientY, 0, viewport.y)).sub(drag.offset);
      }
      return;
    }
    pointer.set(e.clientX, e.clientY);
    if (!hovering) last.copy(pointer);
    hovering = e.pointerType === 'mouse' && !e.buttons;
  }, options);

  function paint(s) {
    s.point.addVectors(s.origin, s.tip);
    s.guide.set(s.tip.x / s.scale.x, s.tip.y / s.scale.y,
      s.bend.x / s.scale.x, s.bend.y / s.scale.y);
    s.light.position.set(s.guide.x, s.guide.y, 0);
    s.handle.style.transform = `translate(${s.point.x}px, ${s.point.y}px) translate(-50%, -50%)`;
    s.handle.hidden = motion.matches || orbit.value < 1;
  }

  function reset() {
    release();
    hovering = false;
    ages.fill(2);
    orbit.value = 1;
    for (const s of stars) {
      for (const v of [s.target, s.tip, s.bend, s.velocity, s.trailVelocity]) v.set(0, 0);
      s.light.material.uniforms.hover.value = 0;
      paint(s);
    }
  }

  function resize(w, h, halfWidth) {
    viewport.set(w, h);
    const pixels = w / (2 * halfWidth);
    for (const s of stars) {
      const { scale, position } = s.light.parent;
      const end = s.light.geometry.attributes.position;
      s.scale.set(scale.x * pixels, -scale.y * pixels);
      s.origin.set(w / 2 + position.x * pixels + end.getX(0) * s.scale.x,
        h / 2 - position.y * pixels + end.getY(0) * s.scale.y);
    }
    reset();
  }

  // Integrate the tip and its trailing control point at up to 1/120s per step.
  function advance(s, dt) {
    const returning = orbit.value === 1 && drag?.star !== s;
    const steps = Math.max(1, Math.ceil(dt * 120));
    const h = dt / steps * (returning ? .18 : 1);
    for (let i = 0; i < steps; i++) {
      for (const axis of ['x', 'y']) {
        s.velocity[axis] += ((s.target[axis] - s.tip[axis]) * (returning ? 225 : 420) - 30 * s.velocity[axis]) * h;
        s.tip[axis] += h * s.velocity[axis];
        s.trailVelocity[axis] += (80 * (s.tip[axis] - s.bend[axis]) - 10 * s.trailVelocity[axis]) * h;
        s.bend[axis] += h * s.trailVelocity[axis];
      }
    }
  }

  const gap = new Vector2(), travel = new Vector2();
  function update(dt) {
    for (let i = 0; i < ages.length; i++) ages[i] += dt;
    if (hovering && !last.equals(pointer)) {
      const dx = MathUtils.clamp(pointer.x - last.x, -80, 80);
      const dy = MathUtils.clamp(pointer.y - last.y, -80, 80);
      uniforms.uStrokes.value[stroke].set(last.x, last.y, dx, dy);
      ages[stroke] = 0;
      stroke = (stroke + 1) % ages.length;
      last.copy(pointer);
    }
    if (orbit.value < 1) {
      const duration = MathUtils.lerp(8.4, 15, MathUtils.smootherstep(orbit.value, .45, .72));
      orbit.value = Math.min(1, orbit.value + dt / duration);
      const weight = 1 - MathUtils.smootherstep(orbit.value, .55, 1);
      for (const s of stars) s.target.subVectors(meeting, s.origin).multiplyScalar(weight);
    }
    for (const s of stars) {
      s.previous.copy(s.point);
      advance(s, dt);
      paint(s);
      const glow = s.light.material.uniforms.hover;
      const near = hovering ? 1 - MathUtils.smoothstep(pointer.distanceTo(s.point), 12, 72) : 0;
      glow.value = MathUtils.damp(glow.value, drag?.star === s ? 1 : near, 14, dt);
    }
    if (orbit.value < 1) return;
    // Test the whole swept segment so a quick swipe cannot skip the collision.
    const [a, b] = stars;
    gap.subVectors(a.previous, b.previous);
    travel.subVectors(a.point, b.point).sub(gap);
    const t = MathUtils.clamp(-gap.dot(travel) / Math.max(1e-9, travel.lengthSq()), 0, 1);
    if (gap.addScaledVector(travel, t).length() < .048 * Math.min(viewport.x, viewport.y)) {
      meeting.lerpVectors(a.previous, a.point, t).addScaledVector(gap, -.5);
      orbit.value = 0;
      release();
      hovering = false;
    }
  }

  return { resize, update, reset, dispose() {
    release();
    events.abort();
    for (const s of stars) s.handle.remove();
  } };
}
