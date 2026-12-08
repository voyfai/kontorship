// The HTML is always in its finished state. A short animation is added only as a beat enters.
const motion = matchMedia('(prefers-reduced-motion: no-preference) and (forced-colors: none)');

if (motion.matches && 'IntersectionObserver' in window) {
  const selector = '[data-brand-beat], [data-brand-arrival]';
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
    listeners.abort();
  }

  function settle(beat: HTMLElement) {
    beat.classList.remove('brand-arrived');
    active.delete(beat);
    disconnectWhenIdle();
  }

  function skipArrival(milliseconds = 700) {
    skipUntil = performance.now() + milliseconds;
    for (const beat of active) settle(beat);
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

  function consume(beat: HTMLElement) {
    observer.unobserve(beat);
    pending.delete(beat);
  }

  function showFocus(event: FocusEvent) {
    const focused = event.target;
    if (!(focused instanceof Element)) return;
    const beat = focused.closest<HTMLElement>(selector);
    if (!beat) return;
    consume(beat);
    settle(beat);
  }

  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || !(target instanceof HTMLElement) || !pending.has(target)) continue;
      consume(target);
      if (!motion.matches || performance.now() < skipUntil) continue;

      active.add(target);
      target.classList.add('brand-arrived');
      const animations = target.getAnimations({ subtree: true });
      void Promise.allSettled(animations.map(animation => animation.finished)).then(() => settle(target));
    }
    disconnectWhenIdle();
  }, { rootMargin: '0px 0px 12px 0px' });

  for (const beat of document.querySelectorAll<HTMLElement>(selector)) {
    // Visible and already-passed content stays settled on first paint and restored positions.
    if (beat.getClientRects().length && beat.getBoundingClientRect().top < innerHeight) continue;
    pending.add(beat);
    observer.observe(beat);
  }
  if (pending.size) {
    addEventListener('scroll', trackScroll, { passive: true, signal });
    addEventListener('hashchange', () => skipArrival(), { signal });
    addEventListener('pageshow', event => { if (event.persisted) skipArrival(); }, { signal });
    document.addEventListener('click', followLink, { signal });
    document.addEventListener('focusin', showFocus, { signal });
    motion.addEventListener('change', () => skipArrival(), { signal });
  }
}
