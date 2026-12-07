// Only specimens move. Text and the resting artwork are already in the HTML.
if ('IntersectionObserver' in window) {
  const pending = new Set(document.querySelectorAll<HTMLElement>('[data-brand-arrival]'));
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (forced-colors: none)');
  let skipUntil = location.hash ? performance.now() + 700 : 0;
  let lastTime = performance.now();
  let lastY = scrollY;

  function trackScroll() {
    const now = performance.now();
    // Let jumps and fast scrolling land on the fully registered specimen.
    const elapsed = Math.min(60, Math.max(12, now - lastTime));
    if (Math.abs(scrollY - lastY) > innerHeight * elapsed / 600) {
      skipUntil = now + 180;
    }
    lastTime = now;
    lastY = scrollY;
  }

  function skipArrival() {
    skipUntil = performance.now() + 700;
  }

  function followLink(event: MouseEvent) {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
    if (link?.hash) skipArrival();
  }

  function stopTracking() {
    observer.disconnect();
    removeEventListener('scroll', trackScroll);
    removeEventListener('hashchange', skipArrival);
    document.removeEventListener('click', followLink);
  }

  const observer = new IntersectionObserver(entries => {
    for (const { target, intersectionRatio } of entries) {
      if (intersectionRatio < .1 || !(target instanceof HTMLElement)) continue;
      observer.unobserve(target);
      pending.delete(target);
      if (motion.matches && performance.now() >= skipUntil) {
        target.classList.add('brand-arrived');
        const animations = target.getAnimations({ subtree: true });
        void Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
          target.classList.remove('brand-arrived');
        });
      }
    }
    if (!pending.size) stopTracking();
  }, { threshold: .1 });

  // First paint and a restored scroll position should be readable immediately.
  for (const specimen of pending) {
    const { top, bottom } = specimen.getBoundingClientRect();
    if (bottom > 0 && top < innerHeight) pending.delete(specimen);
    else observer.observe(specimen);
  }
  if (pending.size) {
    addEventListener('scroll', trackScroll, { passive: true });
    addEventListener('hashchange', skipArrival);
    document.addEventListener('click', followLink);
  }
}
