// The collision cloud continues the same random sequence after the last star.
export function ambientStars(aspect, emit) {
  let seed = 6281;
  const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  const width = Math.max(1358, 764 * aspect);
  const height = Math.max(764, 1358 / aspect);
  const count = Math.min(1200, Math.ceil(180 * width * height / 1037512));
  for (let i = 0; i < count; i++) {
    emit((random() - 0.5) * width, (random() - 0.5) * height, 1.6 + 3.4 * random(), 0.35 + 0.65 * random());
  }
  return random;
}

// Tone-mapped samples from the isolated WebGL sky, in steps of 0.04 emission.
const palette = [
  [0,3,8], [11,31,45], [25,52,73], [37,70,94], [51,89,115], [62,103,131],
  [74,117,145], [84,128,156], [92,136,164], [102,146,173], [109,153,179],
  [116,159,185], [124,166,190], [130,171,195], [136,176,199], [142,181,202],
  [146,184,205], [150,187,208], [157,192,211], [159,194,213], [163,197,215],
  [166,199,217], [170,202,219], [174,205,221], [177,207,222], [180,209,223],
];

export function showSky(canvas, onDraw) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const observer = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) {
      observer.disconnect();
      canvas.remove();
      return;
    }
    const dpr = Math.min(1.5, Math.max(1, devicePixelRatio));
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    const scale = Math.min(w / 1358, h / 764);
    ambientStars(w / h, (x, y, size, brightness) => {
      const radius = Math.max(1, size * scale * dpr) / 2;
      const cx = (0.5 + x * scale / w) * canvas.width;
      const cy = (0.5 + y * scale / h) * canvas.height;
      // Match the point shader's smoothstep and falloff at pixel centers.
      for (let j = Math.floor(cy - radius); j < cy + radius; j++) {
        for (let i = Math.floor(cx - radius); i < cx + radius; i++) {
          const distance = Math.hypot(i + 0.5 - cx, j + 0.5 - cy) / radius;
          if (distance >= 1) continue;
          const t = Math.max(0, (distance - 0.08) / 0.92);
          const light = brightness * (1 - t * t * (3 - 2 * t)) ** 2.2;
          if (light < 0.001) continue;
          const level = light * (palette.length - 1);
          const k = Math.floor(level);
          const rgb = palette[k].map((v, c) => Math.round(v + (palette[k + 1][c] - v) * (level - k)));
          ctx.fillStyle = `rgb(${rgb})`;
          ctx.fillRect(i, j, 1, 1);
        }
      }
    });
    onDraw?.(canvas, w, h);
  });
  observer.observe(canvas);
}
