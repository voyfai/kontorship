// The mast steps aside while the reader moves down the page and comes back on any upward scroll
// (Collins: more than 1 px down in a frame hides it, any move up shows it). Its ground fades in
// once the page leaves the top (brand-case.css). It never hides during the opening, while focus
// is inside it, while the phone contents menu is open, straight after a chapter link, or with
// reduced motion.
const folioMast = document.querySelector<HTMLElement>('.folio-mast');
if (folioMast) {
  const mast: HTMLElement = folioMast; // narrowed once, for the function declarations below
  const root = document.documentElement;
  const contents = mast.querySelector<HTMLDetailsElement>('.folio-contents');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let lastY = scrollY;
  let frame = 0;
  let jumping = false;
  let jumpTimer = 0;
  let loading = root.classList.contains('loading');
  let readerMoved = false; // a wheel, touch or key during the opening
  let openingMove = 0; // the way that reader last scrolled during the opening: 1 down, -1 up

  const show = () => mast.removeAttribute('data-hidden');

  // A chapter link moves the page down in one go; keep the mast until that scroll has settled.
  function holdForJump() {
    jumping = true;
    show();
    clearTimeout(jumpTimer);
    jumpTimer = window.setTimeout(() => { jumping = false; }, 1200);
  }

  function update() {
    frame = 0;
    const y = scrollY;
    const moved = y - lastY;
    lastY = y;
    if (moved && loading && readerMoved) openingMove = Math.sign(moved);
    mast.toggleAttribute('data-top', y <= 2);
    if (jumping) {
      clearTimeout(jumpTimer);
      jumpTimer = window.setTimeout(() => { jumping = false; }, 150);
      return show();
    }
    const held = y <= mast.offsetHeight || reduce.matches || root.classList.contains('loading')
      || mast.contains(document.activeElement) || !!contents?.open;
    if (held || moved < 0) return show();
    if (moved > 1) mast.setAttribute('data-hidden', '');
  }

  // A scroll the reader makes during the opening is held above. When the opening ends, take it as
  // their last move, as if it came after the landing: down past the mast hides it, so it does not
  // stay over the headline (the 2026-12-08 sweep). A reload's own return to the reader's place is
  // not a move, so the mast stays for a reader coming back part way down.
  const marks = ['wheel', 'touchmove', 'keydown'] as const;
  const noteReader = () => { if (loading) readerMoved = true; };
  for (const type of marks) addEventListener(type, noteReader, { passive: true, capture: true });
  new MutationObserver(() => {
    const now = root.classList.contains('loading');
    if (loading && !now && readerMoved) {
      if (scrollY !== lastY) openingMove = Math.sign(scrollY - lastY); // a scroll update has not seen yet
      lastY = scrollY;
      const held = scrollY <= mast.offsetHeight || reduce.matches || jumping
        || mast.contains(document.activeElement) || !!contents?.open;
      if (!held && openingMove > 0) mast.setAttribute('data-hidden', '');
    }
    if (!now) { readerMoved = false; openingMove = 0; }
    loading = now;
  }).observe(root, { attributes: true, attributeFilter: ['class'] });

  // Large text (a browser's minimum font size, say): when the chapter links no longer fit beside the
  // name on one line each, the mast takes the contents menu (brand-case.css, data-crowded). Only
  // above 1100 px: below it the menu is the rule anyway. Measured with the links shown, in one task,
  // and only when the mast's width or the fonts change, so the switch itself never re-runs it.
  const nav = mast.querySelector<HTMLElement>('nav');
  const name = mast.querySelector<HTMLElement>('.folio-name');
  const wide = matchMedia('(min-width: 1101px)');
  let fitWidth = -1;
  function fit(force = false) {
    if (!nav || !name || (!force && mast.clientWidth === fitWidth)) return;
    fitWidth = mast.clientWidth;
    mast.removeAttribute('data-crowded');
    if (!wide.matches) return;
    const style = getComputedStyle(mast);
    const room = mast.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const gap = parseFloat(getComputedStyle(nav).columnGap) || 32; // keep the name as clear of the links as they are of each other
    if (name.getBoundingClientRect().width + gap + nav.scrollWidth > room + 0.5) mast.setAttribute('data-crowded', '');
  }
  new ResizeObserver(() => fit()).observe(mast);
  document.fonts?.ready.then(() => fit(true));

  addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
  addEventListener('hashchange', holdForJump);
  document.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('a[href^="#"]')) holdForJump();
  });
  mast.addEventListener('focusin', show);
  contents?.addEventListener('toggle', show);
  addEventListener('pageshow', () => { lastY = scrollY; show(); update(); });
  update();
}
