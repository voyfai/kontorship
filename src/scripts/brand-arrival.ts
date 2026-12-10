// The HTML is always in its finished state. A short animation is added only as a beat enters.
// The chapters' beats ([data-brand-beat], brand.css) are the live page's movements, back in every
// chapter in place of the card tip-up (owner, 10 Dec 2026: "i liked more the old version with
// animations"): headings rise 10 px, the examples settle in reading order and their captions after
// them. The trading-post settle shares their line; the conference aperture (armed, below) and the
// print pieces keep the 12 px observer they always had. Every skip below covers both: a hash or a
// link, a fast scroll, focus inside a beat or on a row that holds beats, a return from the
// back-forward cache and a change of motion preference all leave them finished.
const motion = matchMedia('(prefers-reduced-motion: no-preference) and (forced-colors: none)');

if (motion.matches && 'IntersectionObserver' in window) {
  // The trading posts are watched on the beats' line too. On the 12 px line a reading-speed scroll drew
  // them in register for one frame, then stepped them 4 px out to settle back (Chromium at 1440,
  // moves-back probe, 10 Dec 2026): the owner's "settle once" with a twitch first. The settle itself
  // is unchanged.
  const beats = '[data-brand-beat], [data-brand-arrival="posts"]';
  const selector = '[data-brand-beat], [data-brand-arrival]';
  // Where a beat starts: once its top is within 8 % of a screen below the fold, so it has begun
  // before any of it is drawn. The live page watched beats on the 12 px line, which a reading-speed
  // scroll of 24 px a frame can cross in one step: the beat is then drawn finished for a frame and
  // put back at .24 ink 10 px low on the next, a blink (6 of the live page's 23 beats at 1440 in
  // Chromium, moves-back probe, 10 Dec 2026; the card tip-up showed the same on a -8 % line, 60 px of
  // cards for three frames, both engines, 9 Dec probes), against the owner's "settle once"
  // (design-review, Founder's brand page). With +8 % nothing of a beat is in view before it starts
  // (72 px at 900 px tall, against the fast-scroll skip's 34 px a frame). The card rows used this
  // margin; it moved to the beats with the tip-up's removal (DESIGN.md records it).
  const BEAT_MARGIN = '0px 0px 8% 0px';
  // The conference aperture starts closed (a 16 % inset at .72), and that state has to stand before
  // the photograph is first drawn. Put on only as the 12 px observer saw it arrive, it came a frame
  // late: on a slow scroll the first frame with the photograph in view showed it open at full ink,
  // the next one closed, and only then did it open (QA motion pass, 9 Dec 2026, both engines). So
  // while it waits within a screen below the window it is armed (data-arrival-armed, brand-case.css
  // section 10): closed, out of sight. Its arrival takes the arm off in the same task that starts the
  // animation, whose backwards fill holds the closed state through the 120 ms wait. Every skip
  // disarms it at once, before the jump is painted, and it is armed again only from below the window
  // once the skip has passed; one that comes into view unarmed has been seen open, and stays open
  // (a reload that puts it back in view, too). The arm closes the picture inside, never the observed
  // frame: Chromium clips an observer's target by its own clip-path, and an armed frame arrived 16 %
  // of its height late there (sheets-motion review, 9 Dec 2026).
  const ARMED = '[data-brand-arrival="photo"]';
  let rearmTimer = 0;
  const pending = new Set<HTMLElement>();
  const active = new Set<HTMLElement>();
  const listeners = new AbortController();
  const { signal } = listeners;
  let skipUntil = location.hash ? performance.now() + 700 : 0;
  let lastTime = performance.now();
  let lastY = scrollY;

  function disconnectWhenIdle() {
    if (pending.size || active.size) return;
    observer.disconnect();
    beatObserver.disconnect();
    armObserver.disconnect();
    clearTimeout(rearmTimer);
    listeners.abort();
  }

  function settle(beat: HTMLElement) {
    beat.classList.remove('brand-arrived');
    active.delete(beat);
    disconnectWhenIdle();
  }

  const disarm = (beat: HTMLElement) => { delete beat.dataset.arrivalArmed; };
  // Arm what still waits below the window, once no skip is running.
  function arm(entries: IntersectionObserverEntry[]) {
    if (performance.now() < skipUntil) return;
    for (const { target, isIntersecting, boundingClientRect } of entries) {
      if (isIntersecting && target instanceof HTMLElement && pending.has(target) && boundingClientRect.top >= innerHeight)
        target.dataset.arrivalArmed = '';
    }
  }
  // Observing again reports where each one stands now.
  function rearmAfter(milliseconds: number) {
    clearTimeout(rearmTimer);
    rearmTimer = window.setTimeout(() => {
      for (const beat of pending) if (beat.matches(ARMED)) { armObserver.unobserve(beat); armObserver.observe(beat); }
    }, milliseconds);
  }

  function skipArrival(milliseconds = 700) {
    skipUntil = performance.now() + milliseconds;
    for (const beat of active) settle(beat);
    for (const beat of pending) disarm(beat);
    rearmAfter(milliseconds);
  }

  function trackScroll() {
    const now = performance.now();
    const elapsed = Math.min(60, Math.max(12, now - lastTime));
    if (Math.abs(scrollY - lastY) > innerHeight * elapsed / 420) skipArrival(160);
    lastTime = now;
    lastY = scrollY;
  }

  function followLink(event: MouseEvent) {
    if (event.target instanceof Element && event.target.closest('a[href^="#"]')) skipArrival();
  }

  const watcherOf = (beat: Element) => (beat.matches(beats) ? beatObserver : observer);

  function consume(beat: HTMLElement) {
    watcherOf(beat).unobserve(beat);
    armObserver.unobserve(beat);
    disarm(beat);
    pending.delete(beat);
  }

  // Focus finishes whatever holds it, every beat round it, and every beat inside it: the Logo row's
  // sideways scroller on phones is itself a keyboard stop, with its two cards' beats inside.
  function showFocus(event: FocusEvent) {
    const focused = event.target;
    if (!(focused instanceof Element)) return;
    const held = [...focused.querySelectorAll<HTMLElement>(selector)];
    for (let beat = focused.closest<HTMLElement>(selector); beat; beat = beat.parentElement?.closest<HTMLElement>(selector) ?? null) held.push(beat);
    for (const beat of held) {
      if (!pending.has(beat) && !active.has(beat)) continue;
      consume(beat);
      settle(beat);
    }
  }

  function arrive(entries: IntersectionObserverEntry[]) {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || !(target instanceof HTMLElement) || !pending.has(target)) continue;
      const armed = 'arrivalArmed' in target.dataset;
      consume(target);
      if (!motion.matches || performance.now() < skipUntil || (target.matches(ARMED) && !armed)) continue;

      active.add(target);
      target.classList.add('brand-arrived');
      const animations = target.getAnimations({ subtree: true });
      void Promise.allSettled(animations.map(animation => animation.finished)).then(() => settle(target));
    }
    disconnectWhenIdle();
  }
  const observer = new IntersectionObserver(arrive, { rootMargin: '0px 0px 12px 0px' });
  const beatObserver = new IntersectionObserver(arrive, { rootMargin: BEAT_MARGIN });
  const armObserver = new IntersectionObserver(arm, { rootMargin: '0px 0px 100% 0px' });

  for (const beat of document.querySelectorAll<HTMLElement>(selector)) {
    // Visible and already-passed content stays settled on first paint and restored positions.
    if (beat.getClientRects().length && beat.getBoundingClientRect().top < innerHeight) continue;
    pending.add(beat);
    watcherOf(beat).observe(beat);
    if (beat.matches(ARMED)) armObserver.observe(beat);
  }
  // A link from outside skips the first 700 ms: arm after it.
  if (skipUntil) rearmAfter(skipUntil - performance.now());
  if (pending.size) {
    addEventListener('scroll', trackScroll, { passive: true, signal });
    addEventListener('hashchange', () => skipArrival(), { signal });
    addEventListener('pageshow', event => { if (event.persisted) skipArrival(); }, { signal });
    document.addEventListener('click', followLink, { signal });
    document.addEventListener('focusin', showFocus, { signal });
    motion.addEventListener('change', () => skipArrival(), { signal });
  }
}

// The cover rises 112 px with the opening's paper (brand-case.css, "The entrance") for a reader who
// lands on it. A reader who lands further down, by a chapter link from outside or a reload, has the
// cover above them, and on phones its last lines still slid and faded in under the mast 150 ms after
// /brand/#identity (72 px at 0.77 ink, 25 px low, in Chromium and WebKit; contract review, 9 Dec
// 2026), against the owner's "Show the finished state immediately on direct links". So when the
// paper lifts, a cover whose headline rests above the window is marked at rest on body and stands
// in place. The decision runs in the class change's own microtask, before the style change that
// starts the rise, so nothing moves first. A reader who leaves the cover while it is still rising
// (a mast link in the first two seconds, a fast scroll) gets the same: marking it cuts the rise
// short at its end.
{
  const root = document.documentElement;
  const title = document.getElementById('cover-title');
  // The longest rise: the Bergen paragraph's 210 ms wait and its 1.8 s glide (brand-case.css).
  const RISE_MS = 2010;
  const opening = () => root.classList.contains('loading') && !root.classList.contains('loader-out');
  const decide = () => {
    if (!title || 'coverRest' in document.body.dataset) return true;
    // The headline waits 112 px low while the opening covers it, so it rests 112 px higher.
    if (title.getBoundingClientRect().bottom - (opening() ? 112 : 0) >= 0) return false;
    document.body.dataset.coverRest = '';
    return true;
  };
  const whileRising = () => {
    if (decide()) return;
    const stop = new AbortController();
    addEventListener('scroll', () => { if (decide()) stop.abort(); }, { passive: true, signal: stop.signal });
    setTimeout(() => stop.abort(), RISE_MS);
  };
  // The cover waits under the paper at full ink, so it is drawn (and counted as the page's largest
  // paint) from the first frame (brand-case.css, "The entrance"). As the paper lifts it goes back to
  // opacity 0, still 112 px low, for one style change: data-cover-rise is put on, the style is read,
  // and it comes off again, all in the class change's own microtask, before any frame. The rise and
  // its fade then start from where they always did, on the same transitions. Only the opening's own
  // edges count: the root's class changes for other reasons too (nr-i, Base.astro), a page that
  // opened without the paper stays still, and a page brought back from the back-forward cache plays
  // the opening again and rises again.
  if (title) {
    const body = document.body.dataset;
    let covered = opening();
    new MutationObserver(() => {
      if (covered === opening()) return;
      covered = !covered;
      if (covered) return;
      body.coverRise = '';
      void getComputedStyle(title).opacity;
      delete body.coverRise;
    }).observe(root, { attributes: true, attributeFilter: ['class'] });
  }
  if (title && opening()) {
    const watch = new MutationObserver(() => {
      if (opening()) return;
      watch.disconnect();
      whileRising();
    });
    watch.observe(root, { attributes: true, attributeFilter: ['class'] });
  } else whileRising();
}

// Scroll anchoring waits for the page's own controls (brand-case.css, "A reload comes back where the
// reader was"). Every module script, and so every control it shows, has run before load; the two
// frames let the page lay out with them before anything can hold the reader.
{
  const anchor = () => requestAnimationFrame(() => requestAnimationFrame(() => { document.body.dataset.anchoring = ''; }));
  if (document.readyState === 'complete') anchor();
  else addEventListener('load', anchor, { once: true });
}
