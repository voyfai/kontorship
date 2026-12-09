// The cover strip (Collins' case-study strip). Touch and trackpads scroll it natively, with
// mandatory snapping to the centre of each piece. A mouse drags it: past a 10 px threshold the strip
// follows the pointer with a little lag, a release carries on with the pointer's speed and settles
// on the nearest piece, and pulling past either end stretches the row a fifth of the distance and
// lets it spring back. A drag never opens a picture. Arrow keys step between the pictures.
// Values measured on wearecollins.com (.shots/collins-study/findings).
const strip = document.querySelector<HTMLElement>('[data-strip]');
const track = strip?.querySelector<HTMLElement>('[data-strip-track]');

if (strip && track) {
  const wide = matchMedia('(min-width: 761px)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const FRAME = 1000 / 60;
  const FOLLOW = 0.72; // share of the distance to the pointer covered in one 60 Hz frame
  const SETTLE = 0.12; // the same, settling on a piece after the release
  const BAND = 0.2;    // stretch past either end, as a share of the overshoot
  const THRESHOLD = 10;
  const FLOOR = 240;   // the two copies' real height at their smallest; CaseCover's inline script agrees

  // Keep the pieces as tall as the first screen allows (CaseCover's inline script does it first).
  let fitted = '';
  function fit() {
    const size = `${innerWidth}x${document.documentElement.clientHeight}`;
    if (size === fitted) return;
    fitted = size;
    if (!wide.matches) return strip!.style.removeProperty('--strip-h');
    let top = 0;
    for (let el: HTMLElement | null = track!; el; el = el.offsetParent as HTMLElement | null) top += el.offsetTop;
    const room = document.documentElement.clientHeight - top - 24;
    strip!.style.setProperty('--strip-h', `${Math.round(Math.max(FLOOR, Math.min(547, room)))}px`);
  }
  addEventListener('resize', fit);
  fit();
  // The first measure can be taken in the fallback faces; the deck's own face can add a line.
  const refit = () => { fitted = ''; fit(); };
  document.fonts?.ready.then(refit);
  addEventListener('load', refit);

  let pointerId: number | null = null;
  let moved = false;
  let startX = 0;
  let startScroll = 0;
  let lastX = 0;
  let lastT = 0;
  let velocity = 0; // px of scroll per 60 Hz frame
  let target = 0;
  let current = 0;
  let band = 0;
  let stop = 0;
  let raf = 0;
  let last = 0;
  let caught = false; // the press caught the strip while it was still settling

  const limit = () => strip.scrollWidth - strip.clientWidth;

  // The scroll position that centres a piece, clamped to the scroll range as the browser's own
  // centre snapping clamps it. The track's stretch is taken out of the measure.
  function centreOf(item: HTMLElement) {
    const box = item.getBoundingClientRect();
    const centre = strip!.getBoundingClientRect().left + strip!.clientWidth / 2;
    return Math.min(limit(), Math.max(0, strip!.scrollLeft + box.left + box.width / 2 - band - centre));
  }

  function nearestStop(position: number) {
    let best = 0;
    let distance = Infinity;
    for (const item of track!.children) {
      if (!(item instanceof HTMLElement) || !item.offsetWidth) continue;
      const at = centreOf(item);
      if (Math.abs(at - position) < distance) { distance = Math.abs(at - position); best = at; }
    }
    return Math.round(best);
  }

  function rest() {
    cancelAnimationFrame(raf);
    raf = 0;
    band = 0;
    track!.style.transform = '';
    strip!.style.scrollSnapType = '';
  }

  function step(now: number) {
    const frames = Math.min(64, now - last || FRAME) / FRAME;
    last = now;
    if (pointerId !== null) {
      current += (target - current) * (1 - Math.pow(1 - FOLLOW, frames));
    } else {
      const share = 1 - Math.pow(1 - SETTLE, frames);
      current += (stop - current) * share;
      band -= band * share;
    }
    strip!.scrollLeft = current;
    track!.style.transform = Math.abs(band) >= .5 ? `translateX(${band.toFixed(2)}px)` : '';
    if (pointerId === null && Math.abs(stop - current) < .5 && Math.abs(band) < .5) {
      strip!.scrollLeft = stop;
      return rest();
    }
    raf = requestAnimationFrame(step);
  }

  function run() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(step);
  }

  strip.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || !fine.matches || !wide.matches) return;
    // Caught while settling: hold it where it is, stretch and all, with snapping still off, so it
    // does not jump under the pointer.
    caught = raf !== 0;
    if (caught) { cancelAnimationFrame(raf); raf = 0; }
    else current = strip.scrollLeft;
    pointerId = event.pointerId;
    moved = false;
    startX = lastX = event.clientX;
    lastT = event.timeStamp;
    target = current;
    startScroll = current - band / BAND;
    velocity = 0;
  });

  strip.addEventListener('pointermove', event => {
    if (event.pointerId !== pointerId) return;
    // Released outside the strip before the drag began, unseen by the window: nothing to follow,
    // and a settle that press caught carries on (as release() does).
    if (!moved && !(event.buttons & 1)) {
      pointerId = null;
      if (caught) { caught = false; run(); }
      return;
    }
    if (!moved) {
      if (Math.abs(event.clientX - startX) < THRESHOLD) return;
      moved = true;
      startX = lastX = event.clientX;
      strip.setPointerCapture(event.pointerId);
      strip.classList.add('is-dragging');
      strip.style.scrollSnapType = 'none';
    }
    const raw = startScroll - (event.clientX - startX);
    const end = limit();
    target = Math.min(end, Math.max(0, raw));
    band = raw < 0 ? -raw * BAND : raw > end ? -(raw - end) * BAND : 0;
    const elapsed = Math.max(1, event.timeStamp - lastT);
    velocity = velocity * .4 + (-(event.clientX - lastX) / elapsed * FRAME) * .6;
    lastX = event.clientX;
    lastT = event.timeStamp;
    if (reduce.matches) {
      current = target;
      strip.scrollLeft = current;
      track.style.transform = band ? `translateX(${band.toFixed(2)}px)` : '';
    } else run();
  });

  function release(event: PointerEvent) {
    if (event.pointerId !== pointerId) return;
    pointerId = null;
    strip!.classList.remove('is-dragging');
    if (!moved) {
      // Let go without dragging: finish the settle that was caught, and open nothing.
      if (caught) { run(); setTimeout(() => { caught = false; }); }
      return;
    }
    caught = false;
    // A pointer held still before letting go has no speed left to carry.
    if (event.timeStamp - lastT > 80) velocity = 0;
    stop = nearestStop(target + (velocity * 2) / 0.28);
    // The click that ends a drag is swallowed below; any later click is a real one.
    setTimeout(() => { moved = false; });
    if (reduce.matches) {
      strip!.scrollLeft = current = stop;
      return rest();
    }
    run();
  }
  // On the window: a press caught mid-settle that leaves the strip before the drag begins has no
  // capture, and its release would otherwise never end here, leaving the strip stopped between
  // pieces with every click swallowed, keyboard ones included (pre-merge review, 2026-12-08).
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  strip.addEventListener('lostpointercapture', release);

  strip.addEventListener('click', event => {
    if (!moved && !caught) return;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  strip.addEventListener('dragstart', event => event.preventDefault());
  // A wheel or trackpad takes over from a settle in progress.
  strip.addEventListener('wheel', () => { if (raf && pointerId === null) rest(); }, { passive: true });

  // Keys: left and right step between the pictures, and a focused piece comes to the centre.
  const behavior = (): ScrollBehavior => (reduce.matches ? 'auto' : 'smooth');
  strip.addEventListener('keydown', event => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    const items = [...strip.querySelectorAll<HTMLElement>('button.strip-item')].filter(item => item.offsetWidth);
    const index = items.indexOf(document.activeElement as HTMLElement);
    const next = index < 0 ? undefined : items[index + (event.key === 'ArrowRight' ? 1 : -1)];
    if (!next) return;
    event.preventDefault();
    next.focus();
  });
  strip.addEventListener('focusin', event => {
    // Keyboard focus only: a click focuses the button too, and should only open it.
    const focused = event.target instanceof Element ? event.target : null;
    const item = focused?.matches(':focus-visible') ? focused.closest<HTMLElement>('.strip-item') : null;
    if (!item || !wide.matches || pointerId !== null) return;
    if (raf) rest();
    strip.scrollTo({ left: centreOf(item), behavior: behavior() });
  });
}
