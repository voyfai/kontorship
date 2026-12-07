// The waterline and the four deck lamps are registered to the two photographic masters.
// Everything above the waterline stays in the original picture.
const shore = {
  desktop: { width: 3840, height: 1707, left: 1780, right: 2890, water: 1169, lamps: [2038, 2277, 2448, 2606] },
  phone:   { width: 1440, height: 2560, left: 215,  right: 1215, water: 1896, lamps: [365, 669, 827, 982] },
};
const depth = 152;
const duration = 4150;
const smooth = (value: number) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};

function paintSwell(
  canvas: HTMLCanvasElement, lit: HTMLImageElement, dusk: HTMLImageElement,
  frame: typeof shore.desktop, displayWidth: number,
) {
  const span = frame.right - frame.left;
  const width = Math.min(1024, Math.max(1, Math.round(displayWidth * Math.min(devicePixelRatio, 2))));
  const scale = width / span;
  const height = Math.max(1, Math.round(depth * scale));
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;

  const sample = (image: HTMLImageElement) => {
    // Draw the entire selected resource into its projected rectangle. naturalWidth
    // is density-corrected for srcset and cannot index encoded pixels on Retina.
    const sy = height / depth;
    ctx.drawImage(image, -frame.left * scale, -(frame.water + 2) * sy, frame.width * scale, frame.height * sy);
    return ctx.getImageData(0, 0, width, height).data;
  };
  const unlit = sample(dusk);
  const water = sample(lit);
  const reflections = new Float32Array(width * height);
  const facets = new Float32Array(width * height);
  const reach = Math.max(1, Math.round(3.2 * scale));
  for (let y = 0; y < height; y++) {
    const above = Math.max(0, y - reach) * width;
    const below = Math.min(height - 1, y + reach) * width;
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const surround = (water[4 * (above + x) + 1] + water[4 * (below + x) + 1]) / 2;
      facets[i] = smooth((water[4 * i + 1] - surround + 2.5) / 9);
    }
  }
  for (let x = 0; x < width; x++) {
    const nativeX = frame.left + (x + .5) / scale;
    const distance = Math.min(...frame.lamps.map(lamp => Math.abs(lamp - nativeX)));
    if (distance > 29) continue;
    const aperture = smooth((29 - distance) / 14);
    for (let y = 0; y < height; y++) {
      const offset = y * width + x;
      const i = 4 * offset;
      // Isolate actual lamplight from the registered dusk exposure, including the breaks
      // between the reflected crests. The small threshold rejects codec differences.
      reflections[offset] = aperture * Math.max(0, water[i] - unlit[i] - 2);
    }
  }
  const output = ctx.createImageData(width, height);
  const strength = new Float32Array(width);
  const lift = new Float32Array(width);
  const stretch = new Float32Array(width);
  const rowFade = Float32Array.from({ length: height }, (_, y) =>
    smooth(y / (7 * scale)) * smooth((height - y - 1) / (52 * scale)));
  const sin = new Float32Array(height);
  const cos = new Float32Array(height);
  const phaseX = Float32Array.from({ length: width }, (_, x) =>
    -.0028 * x / scale + .66 * Math.sin(x / scale * .018 + .4) + .32 * Math.sin(x / scale * .033));
  const sinX = phaseX.map(Math.sin);
  const cosX = phaseX.map(Math.cos);

  return (progress: number) => {
    const front = -.23 + 1.48 * progress;
    const arrival = smooth(progress / .13) * smooth((1 - progress) / .16);
    for (let x = 0; x < width; x++) {
      const along = x / width;
      const phase = (along - front) / .265;
      const crest = Math.exp(-2 * phase * phase);
      strength[x] = arrival * crest * smooth(along / .085) * smooth((1 - along) / .10);
      lift[x] = scale * strength[x] * (3.4 - 3.2 * phase);
      stretch[x] = 1 / (1 + .68 * strength[x]);
    }
    for (let y = 0; y < height; y++) {
      const angle = y / scale * .156 + .94 * Math.sin(y / scale * .048 + .2) - progress * 5.3;
      sin[y] = Math.sin(angle);
      cos[y] = Math.cos(angle);
    }
    const pixels = output.data;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const index = y * width + x;
        const i = 4 * index;
        const opacity = strength[x] * rowFade[y];
        pixels[i + 3] = 255 * Math.min(1, 2.45 * opacity);
        if (pixels[i + 3] === 0) continue;
        const slope = sin[y] * cosX[x] + cos[y] * sinX[x];
        const sy = Math.max(0, Math.min(height - 1, y + lift[x] * rowFade[y] * slope));
        const y0 = Math.floor(sy);
        const next = Math.min(y0 + 1, height - 1);
        const mix = sy - y0;
        const a = 4 * (y0 * width + x);
        const b = 4 * (next * width + x);
        const reflectedY = sy * stretch[x];
        const r0 = Math.floor(reflectedY);
        const r1 = Math.min(height - 1, r0 + 1);
        const stretched = reflections[r0 * width + x] * (1 - reflectedY + r0)
          + reflections[r1 * width + x] * (reflectedY - r0);
        const facet = facets[index];
        const glow = opacity * ((1.68 + .40 * slope) * (.79 + .21 * facet) * stretched - .19 * reflections[index]);
        const level = water[i + 1];
        const shift = water[a + 1] + (water[b + 1] - water[a + 1]) * mix - level;
        const light = (.48 + .18 * facet) * shift + (1.0 + 2.1 * facet) * slope * opacity;
        // Paint illumination only. Hard-light keeps the underlying photograph's full
        // resolution and grain, even where the canvas has fewer pixels than the display.
        // Neutral gray preserves the pixel; the two gains express a change in exposure.
        const brighten = 127.5 / Math.max(1, 255 - level);
        const darken = 127.5 / Math.max(1, level);
        const r = light + glow, g = light + .70 * glow, bValue = light + .42 * glow;
        pixels[i]     = 127.5 + r * (r < 0 ? darken : brighten);
        pixels[i + 1] = 127.5 + g * (g < 0 ? darken : brighten);
        pixels[i + 2] = 127.5 + bValue * (bValue < 0 ? darken : brighten);
      }
    }
    ctx.putImageData(output, 0, 0);
  };
}

export function harbourSwell(el: HTMLElement, allowed: () => boolean) {
  if (!allowed() || !('IntersectionObserver' in window)) return;
  const lit = el.querySelector<HTMLImageElement>('img.lit');
  const dusk = el.querySelector<HTMLImageElement>('img.dusk');
  if (!lit || !dusk || ![lit, dusk].every(image => image.complete && image.naturalWidth > 1)) return;

  const frame = matchMedia('(max-width: 760px)').matches ? shore.phone : shore.desktop;
  const image = lit.getBoundingClientRect();
  const holder = el.getBoundingClientRect();
  const scale = Math.max(image.width / frame.width, image.height / frame.height);
  const width = (frame.right - frame.left) * scale;
  const canvas = document.createElement('canvas');
  canvas.className = 'harbour-water';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'absolute', pointerEvents: 'none', mixBlendMode: 'hard-light', opacity: '0',
    left: `${image.left - holder.left + (image.width - frame.width * scale) / 2 + frame.left * scale}px`,
    top: `${image.top - holder.top + (image.height - frame.height * scale) / 2 + (frame.water + 2) * scale}px`,
    width: `${width}px`, height: `${depth * scale}px`,
  });
  el.append(canvas);
  let running = false;
  let raf = 0;
  const events = new AbortController();
  const stop = () => {
    cancelAnimationFrame(raf);
    observer.disconnect();
    events.abort();
    canvas.remove();
  };
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) { if (running) stop(); return; }
    // At 320 px the water sometimes starts just inside the first fold.
    // Save the passage until a reader can actually see the reflections.
    if (running || entry.intersectionRatio < .55) return;
    if (!allowed() || document.hidden) { stop(); return; }
    let paint;
    try { paint = paintSwell(canvas, lit, dusk, frame, width); } catch { stop(); return; }
    if (!paint) { stop(); return; }
    const draw = paint;
    running = true;
    const start = performance.now();
    let last = -Infinity;
    const tick = (now: number) => {
      const time = (now - start) / duration;
      if (time >= 1 || !allowed() || document.hidden) { stop(); return; }
      if (now - last >= 1000 / 30 - 2) {
        draw(Math.max(0, time));
        canvas.style.opacity = '1';
        last = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }, { threshold: [0, .55] });
  observer.observe(canvas);
  const options = { signal: events.signal };
  addEventListener('resize', () => {
    const box = el.getBoundingClientRect();
    if (Math.abs(box.width - holder.width) > 1 || Math.abs(box.height - holder.height) > 1) stop();
  }, options);
  addEventListener('pagehide', stop, options);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); }, options);
}
