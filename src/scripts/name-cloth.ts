import type { Cloth } from './cloth';

// Lab builds only (the shipped bundle is built with this false, and its lab code is dropped).
// The lab build (.shots/v2-cloth) sets this true for its measuring hooks; the site never ships them.
const __LAB__ = false;

const stage = document.querySelector<HTMLElement>('.cloth [data-stage]');

// Proof only, not ported: the deeper sag (round 2's ?v=2: the middle 20 px above the paper, 12 px of
// draw-in) is now the default, and ?v=2 shows the same; ?v=1 keeps round 2's shallow setting (14 px,
// 6 px) for comparison; ?still shows the fallback.
const query = new URLSearchParams(location.search);
const variant = query.get('v');
const TUNE = variant === '1' ? { belly: 14, drawIn: 6.55 } : undefined;

// cubic-bezier(x1, y1, x2, y2) as a function of x: the house ease and the light's curve (tokens.css).
const bezier = (x1: number, y1: number, x2: number, y2: number) => {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const f = ((ax * t + bx) * t + cx) * t - x;
      const d = (3 * ax * t + 2 * bx) * t + cx;
      if (Math.abs(f) < 1e-5 || !d) break;
      t -= f / d;
    }
    return ((ay * t + by) * t + cy) * t;
  };
};
const EASE = bezier(0.14, 0.875, 0.33, 0.915); // --ease
const LIFT_MS = 480; // --d3: a post lifting
const PRINT_MS = 72; // Let the first movement of the wool lead the new impression.
const ARRIVE_MS = 2400; // --d-light
const SCROLL_SETTLE_MS = 180;
const WINDOW_MS = 250; // pointer samples further apart than this are not a stroke

if (stage) {
  const items = Array.from(stage.querySelectorAll<HTMLElement>('[data-post-at]'));
  const radios = items.map(item => item.querySelector<HTMLInputElement>('[data-post]')!);
  const points = items.map(item => item.querySelector<HTMLElement>('.post__pt')!);
  const prints = Array.from(stage.querySelectorAll<HTMLElement>('[data-print]'));
  const lift = new Float32Array(4);
  const tween = Array.from({ length: 4 }, () => ({ from: 0, to: 0, at: 0 }));
  let active = -1;
  let hovered = -1;
  let motionTime = 0;
  let wake = () => {};
  let updateInk: (pulledAt?: number) => void = showCity;

  function showCity() {
    stage!.dataset.city = radios[active].value;
    items.forEach((item, index) => item.classList.toggle('is-on', index === active));
  }

  function select(index: number, pull = true) {
    if (index < 0) return;
    const changesFace = active !== index;
    if (!changesFace && (!pull || tween[index].to === 1)) return;
    active = index;
    const now = motionTime;
    for (let i = 0; i < items.length; i++) {
      const target = pull && i === index ? 1 : 0;
      if (tween[i].to !== target) tween[i] = { from: lift[i], to: target, at: now };
    }
    if (changesFace) updateInk(pull ? now : undefined);
    wake();
  }
  const checked = () => radios.findIndex(radio => radio.checked);
  select(checked(), false);
  radios.forEach((radio, i) => {
    // Scrolling can move an eyelet underneath a stationary pointer.
    radio.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch' || hovered === i || (!event.movementX && !event.movementY)) return;
      hovered = i;
      select(i);
    });
    radio.addEventListener('pointerleave', event => {
      if (event.pointerType === 'touch' || hovered !== i) return;
      hovered = -1;
      select(checked());
    });
    radio.addEventListener('change', () => select(checked()));
    radio.addEventListener('click', () => select(i));
    radio.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); radio.click(); }
    });
  });

  // Rasterise the very same letterforms, colophon and rule that the still prints as SVG. The
  // material samples this single-channel impression in cloth coordinates, through every fold.
  let printCache = new WeakMap<SVGSVGElement, HTMLCanvasElement>();
  function makeImpression() {
    const svg = Array.from(prints[active].querySelectorAll('svg')).find(face => getComputedStyle(face).display !== 'none');
    if (!svg) return;
    const box = svg.viewBox.baseVal;
    const scale = Math.min(3, Math.max(2, stage!.clientWidth * (devicePixelRatio || 1) / box.width));
    const w = Math.ceil(box.width * scale), h = Math.ceil(box.height * scale);
    const existing = printCache.get(svg);
    if (existing?.width === w && existing.height === h) return existing;
    const inkMatrix = document.createElement('canvas');
    inkMatrix.width = w; inkMatrix.height = h;
    const ink = inkMatrix.getContext('2d');
    if (!ink) return;
    ink.scale(inkMatrix.width / box.width, inkMatrix.height / box.height);
    ink.fillStyle = '#000';
    function draw(element: Element) {
      if (!(element instanceof SVGGraphicsElement)) return;
      ink!.save();
      const t = element.transform.baseVal.consolidate()?.matrix;
      if (t) ink!.transform(t.a, t.b, t.c, t.d, t.e, t.f);
      ink!.globalAlpha *= Number(element.getAttribute('opacity') ?? 1);
      if (element instanceof SVGPathElement) {
        ink!.fill(new Path2D(element.getAttribute('d') ?? ''));
      } else if (element instanceof SVGTextElement) {
        const style = element.getAttribute('font-style') || 'normal';
        const family = element.getAttribute('font-family');
        ink!.font = `${style} ${element.getAttribute('font-size')}px "${family}"`;
        ink!.textAlign = element.getAttribute('text-anchor') === 'end' ? 'right' : 'left';
        ink!.letterSpacing = `${element.getAttribute('letter-spacing') || 0}px`;
        ink!.fillText(element.textContent ?? '', Number(element.getAttribute('x')), Number(element.getAttribute('y')));
      } else {
        for (const child of element.children) draw(child);
      }
      ink!.restore();
    }
    for (const element of svg.children) draw(element);
    printCache.set(svg, inkMatrix);
    return inkMatrix;
  }

  const easeLifts = (now: number) => {
    let moving = false;
    for (let i = 0; i < 4; i++) {
      const t = tween[i];
      const k = Math.min(1, (now - t.at) / LIFT_MS);
      lift[i] = t.from + (t.to - t.from) * EASE(k);
      if (k < 1) moving = true;
    }
    return moving;
  };

  // ---- The live cloth: only when motion is welcome ----
  const still = stage.hasAttribute('data-printed-only') || !('IntersectionObserver' in window)
    || matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches
    || query.has('still');
  if (!still) {
    let cloth: Cloth | null = null;
    let state: 'none' | 'preparing' | 'slack' | 'arriving' | 'held' = 'none';
    let visible = false, ratio = 0, raf = 0, last = 0;
    let revision = 0, drawTimer = 0, firstDraw = true;
    let scrolling = false, lampProgress = 0;
    let readyToDraw: (() => void) | undefined;
    const drawAfterScroll = () => {
      clearTimeout(drawTimer);
      drawTimer = window.setTimeout(() => {
        scrolling = false;
        readyToDraw?.();
        loop();
      }, SCROLL_SETTLE_MS);
    };
    const onScroll = () => {
      // The compositor can carry the last printed frame while the page is moving.
      scrolling = true;
      cancelAnimationFrame(raf);
      raf = 0;
      drawAfterScroll();
    };
    let pendingInk: { matrix: HTMLCanvasElement; at: number } | undefined;
    updateInk = (pulledAt) => {
      if (!cloth) { showCity(); return; }
      const matrix = makeImpression();
      if (!matrix) return;
      if (pulledAt !== undefined && stage.classList.contains('is-live') && stage.classList.contains('has-impression')) {
        pendingInk = { matrix, at: pulledAt + PRINT_MS };
        return;
      }
      pendingInk = undefined;
      cloth.imprint(matrix);
      stage.classList.add('has-impression');
      showCity();
    };
    document.fonts.ready.then(() => { printCache = new WeakMap(); updateInk(); });
    const lampEase = bezier(.45,0,.25,1);
    const stationPts = new Float32Array(8), pts = new Float32Array(8);
    const phone = () => matchMedia('(max-width: 760px)').matches;

    // The posts' points on screen at their stations, stage px (transforms cleared first).
    const measure = () => {
      for (const el of [...items, ...points]) el.style.transform = '';
      const r = stage.getBoundingClientRect();
      points.forEach((point, i) => {
        const p = point.getBoundingClientRect();
        stationPts[i * 2] = p.left + p.width / 2 - r.left;
        stationPts[i * 2 + 1] = p.top + p.height / 2 - r.top;
      });
      return r;
    };
    const layout = () => {
      const r = measure();
      cloth!.stage({
        width: r.width,
        height: r.height,
        bleed: Math.round(Math.max(32, 64 * Math.abs(stationPts[2] - stationPts[0]) / 576)),
        posts: stationPts,
        dpr: Math.min(window.devicePixelRatio || 1, phone() ? 1.5 : 2),
      });
      updateInk();
    };
    // The DOM posts follow the cloth's posts. Drawn in and out (the arrival), the whole post moves, name
    // and point. A pull moves the point only (with its cloth corner): the name stays on its station, on
    // the column-7 edge it shares with the history label. The spread-only position is read with the
    // lifts at zero first; the last call restores them, so the solver's pins stay as they were.
    const spreadPts = new Float32Array(8), liftKeep = new Float32Array(4);
    const move = (el: HTMLElement, dx: number, dy: number) => {
      el.style.transform = Math.abs(dx) + Math.abs(dy) < 0.01 ? '' : `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`;
    };
    const place = () => {
      liftKeep.set(cloth!.lift);
      cloth!.lift.fill(0);
      cloth!.points(spreadPts);
      cloth!.lift.set(liftKeep);
      cloth!.points(pts);
      items.forEach((li, i) => {
        const x = i * 2, y = x + 1;
        move(li, spreadPts[x] - stationPts[x], spreadPts[y] - stationPts[y]);
        move(points[i], pts[x] - spreadPts[x], pts[y] - spreadPts[y]);
      });
    };
    const showStill = () => {
      stage.classList.remove('is-live', 'has-impression');
      showCity();
      for (const el of [...items, ...points]) el.style.transform = '';
    };

    // Lay the cloth in small batches so no frame is held up.
    const prepare = (mode: 'held' | 'slack') => {
      const current = cloth;
      if (!current) return;
      const id = ++revision;
      state = 'preparing';
      readyToDraw = undefined;
      layout();
      current.lay(mode);
      const active = () => cloth === current && state === 'preparing' && id === revision;
      const present = () => {
        if (!active()) return;
        // The first draw uploads the maps. Keep the still during a fast pass or a jump past the stage.
        // It waits for the scroll to settle, then draws anywhere within the 1.5 screens the cloth is
        // created at.
        if (firstDraw) {
          const box = stage.getBoundingClientRect();
          const margin = 1.5 * innerHeight;
          if (box.bottom < -margin || box.top > innerHeight + margin) return;
        }
        // A jump or resize presents the finished held cloth. Off screen it prepares for its arrival.
        if (mode === 'slack' && visible) { prepare('held'); return; }
        state = mode;
        current.lift.set(lift);
        current.lamp = lampEase(lampProgress);
        current.draw();
        firstDraw = false;
        readyToDraw = undefined;
        place();
        stage.classList.add('is-live');
        if (state === 'slack' && ratio >= 0.3) arrive();
        loop();
      };
      const batch = () => {
        if (!active()) return;
        if (!current.prepare(24)) { requestAnimationFrame(batch); return; }
        if (firstDraw || scrolling) {
          readyToDraw = present;
          drawAfterScroll();
        } else present();
      };
      requestAnimationFrame(batch);
    };
    const arrive = () => {
      state = 'arriving';
      loop();
    };

    const tick = (now: number) => {
      raf = 0;
      if (!cloth || !visible || document.hidden || (state !== 'held' && state !== 'arriving' && state !== 'slack')) return;
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
      last = now;
      const elapsed = dt * 1000;
      motionTime += elapsed;
      if (state === 'arriving') {
        cloth.arrival = Math.min(1, cloth.arrival + elapsed / ARRIVE_MS);
        if (cloth.arrival === 1) state = 'held';
      }
      easeLifts(motionTime);
      cloth.lift.set(lift);
      cloth.breathe = state === 'held'; // the draught only once the cloth is held
      if (ratio >= .3 || lampProgress > 0) lampProgress = Math.min(1, lampProgress + elapsed / ARRIVE_MS);
      const lamp = lampEase(lampProgress);
      if (pendingInk && motionTime >= pendingInk.at) {
        cloth.imprint(pendingInk.matrix);
        pendingInk = undefined;
        showCity();
      }
      const altered = Math.abs(cloth.lamp - lamp) > .00001;
      cloth.lamp = lamp;
      if (!cloth.frame(dt) && altered) cloth.draw();
      place();
      raf = requestAnimationFrame(tick);
    };
    const loop = () => {
      if (!cloth || raf || scrolling || !visible || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    wake = () => {
      scrolling = false;
      loop();
    };

    const create = async () => {
      if (cloth || state !== 'none') return;
      state = 'preparing';
      let mod: typeof import('./cloth');
      try {
        mod = await import('./cloth');
      } catch {
        state = 'none';
        return;
      }
      const made = mod.createCloth({
        cells: phone() ? 28 : 40,
        maps: phone() ? 1024 : 2048,
        preserve: true,
        tune: TUNE,
        onLost: () => {
          // The context is gone: back to the still, posts on their stations.
          clearTimeout(drawTimer);
          readyToDraw = undefined;
          removeEventListener('scroll', onScroll);
          cancelAnimationFrame(raf);
          raf = 0;
          cloth?.canvas.remove();
          cloth = null;
          state = 'none';
          showStill();
        },
      });
      // No WebGL 2 or no half-float targets: the still stays.
      if (!made) { state = 'none'; return; }
      cloth = made;
      if (__LAB__) (window as unknown as { __cloth: unknown }).__cloth = { cloth: made, get state() { return state; } };
      cloth.canvas.className = 'cloth__gl';
      stage.prepend(cloth.canvas);
      addEventListener('scroll', onScroll, { passive: true });
      prepare(visible ? 'held' : 'slack');
    };

    // Fetch and lay the cloth when the section is within 1.5 screens.
    const near = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { near.disconnect(); create(); }
    }, { rootMargin: '150% 0px' });
    near.observe(stage);

    // Draw only in view; arrive once 30 % of the stage is in view.
    const seen = new IntersectionObserver((es) => {
      for (const e of es) {
        visible = e.isIntersecting;
        ratio = e.intersectionRatio;
      }
      if (state === 'slack' && ratio >= 0.3) arrive();
      if (visible) loop();
    }, { threshold: [0, 0.3] });
    seen.observe(stage);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) loop(); });

    // Pointer as air: its velocity, in stage px per second, from samples up to 250 ms apart (so a stroke
    // is never dropped on a slow frame). Vertical scrolling is never captured (touch-action: pan-y in the
    // stage's CSS), so a touch drag across is the same draught.
    let px = 0, py = 0, pt = 0, pressing = -1;
    const at = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    stage.addEventListener('pointermove', (e) => {
      if (!cloth || (state !== 'held' && state !== 'arriving')) return;
      const [x, y] = at(e);
      const now = e.timeStamp;
      if (pt && now - pt < WINDOW_MS) {
        const s = 1000 / Math.max(8, now - pt);
        cloth.air(x, y, (x - px) * s, (y - py) * s);
      }
      if (pressing === e.pointerId) cloth.press(x, y, true);
      wake();
      px = x; py = y; pt = now;
    }, { passive: true });
    // A press on the cloth (not on a post), with a mouse or a pen, sinks one soft dent; letting go lets it
    // rise. On touch a press is not a gesture: the drag is the draught.
    stage.addEventListener('pointerdown', (e) => {
      if (!cloth || state !== 'held' || e.button > 0 || e.pointerType === 'touch') return;
      if (e.target instanceof Element && e.target.closest('.post__btn')) return;
      const [x, y] = at(e);
      pressing = e.pointerId;
      cloth.press(x, y, true);
      wake();
    });
    const release = (e: PointerEvent) => {
      if (pressing !== e.pointerId || !cloth) return;
      pressing = -1;
      const [x, y] = at(e);
      cloth.press(x, y, false);
      wake();
    };
    for (const type of ['pointerup', 'pointercancel', 'pointerleave'] as const) stage.addEventListener(type, release);

    // A new size: lay the cloth again, held, over the still.
    let width = 0, resizing = 0;
    new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width);
      if (!width) { width = w; return; }
      if (w === width) return;
      width = w;
      clearTimeout(resizing);
      resizing = window.setTimeout(() => {
        if (!cloth || state === 'none') return;
        cancelAnimationFrame(raf);
        raf = 0;
        showStill();
        prepare('held');
      }, 150);
    }).observe(stage);
  }
}
