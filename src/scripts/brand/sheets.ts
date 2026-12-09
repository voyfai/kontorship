// The gallery sheet and its zoom (Collins' case-study overlays), on native modal dialogs.
// - The sheet rises from the foot in 0.45 s while the page behind steps back over 0.6 s (95 %,
//   10 px down, rounded corners) under a navy veil. It opens at the picture that was chosen.
// - Back closes it: opening pushes ?view=gallery&item=n with a marked history entry, and the close
//   button, Escape and a click above the sheet go back through it. A link straight to that address
//   opens the sheet once the opening has ended, with Brand itself one step back.
// - On touch the handle drags the sheet down; 200 px or a flick faster than 0.5 px/ms closes it.
// - A picture zooms from its place to the screen in a dialog of its own, so the sheet's scroll never
//   moves it; Escape or a click anywhere sends it back, and focus returns to the picture.
// - Reduced motion: the sheet and the zoom fade in 200 ms, with no movement.
const sheet = document.querySelector<HTMLDialogElement>('dialog[data-sheet="gallery"]');
const zoom = document.querySelector<HTMLDialogElement>('dialog[data-zoom-dialog]');

if (sheet && zoom) {
  const root = document.documentElement;
  const body = document.body;
  const panel = sheet.querySelector<HTMLElement>('[data-sheet-panel]')!;
  const handle = sheet.querySelector<HTMLElement>('[data-sheet-handle]');
  const figure = zoom.querySelector<HTMLElement>('[data-zoom-figure]')!;
  const zoomImage = figure.querySelector('img')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width: 760px)');
  const SHEET_MS = 450;
  const PAGE_MS = 600;
  const ZOOM_OUT_MS = 480; // the zoom's expo curve is all but home by 60 % of its 0.8 s
  const FADE_MS = 200;
  const STATE = 'gallery';

  let closeTimer = 0;
  let pageTimer = 0;
  let zoomTimer = 0;
  let zoomCell: HTMLElement | null = null;
  // What opened the sheet. Safari does not focus a button on click, so the dialog's own focus
  // return would land on the page; the sheet hands focus back itself.
  let opener: HTMLElement | null = null;

  const cells = () => [...sheet.querySelectorAll<HTMLElement>('[data-gallery-item]')];
  const cellFor = (item: number) => cells().find(cell => Number(cell.dataset.galleryItem) === item) ?? cells()[0];
  const itemFrom = (value: unknown) => {
    const item = Math.round(Number(value));
    return item >= 1 && item <= cells().length ? item : 1;
  };
  const marked = () => history.state?.brandSheet === STATE;
  const landing = () => marked() && history.state?.landing === true;

  // The page's own address with or without the sheet, keeping any other query (?corners=square).
  function addressFor(item?: number) {
    const url = new URL(location.href);
    url.searchParams.delete('view');
    url.searchParams.delete('item');
    if (item) {
      url.searchParams.set('view', STATE);
      url.searchParams.set('item', String(item));
    }
    return url.pathname + url.search + url.hash;
  }

  // The page behind: measured where it stands, then stepped back (brand-case.css, body[data-page-back]).
  // Measured once per opening: while it is still closing ('ready') the page has stayed locked, so the
  // first measure holds, and a sheet reopened in that moment steps the page back again.
  function stepBack() {
    clearTimeout(pageTimer);
    if (!body.dataset.pageBack) {
      place = scrollY;
      const box = body.getBoundingClientRect();
      body.style.setProperty('--sheet-top', `${-box.top}px`);
      body.style.setProperty('--sheet-bottom', `${Math.max(0, box.bottom - innerHeight)}px`);
      body.style.setProperty('--sheet-origin', `${-box.top + innerHeight / 2}px`);
      // Safari before 18.2 ignores scrollbar-gutter: keep a classic scrollbar's width by hand.
      const bar = innerWidth - root.clientWidth;
      if (bar > 0 && !CSS.supports('scrollbar-gutter', 'stable')) root.style.paddingInlineEnd = `${bar}px`;
      body.dataset.pageBack = 'ready';
      void body.offsetWidth;
    }
    body.dataset.pageBack = 'open';
  }
  // The reader's place behind the sheet. A step back in history has Chrome put back the place it
  // saved for that entry while the page is still stepped back (scaled), and after a reload with the
  // sheet open that left the page 25-28 px off once it closed (the 2026-12-08 sweep). So for a
  // moment after Back the page keeps the place it had when the sheet opened. The correction runs in
  // the scroll event, before the frame is painted, and gives way to the reader's own scrolling.
  // Only one hold at a time, and every later step in history ends it, so a quick second Back gets
  // the place the browser restores for it (pre-merge review, 2026-12-08).
  let place: number | null = null;
  let stopHold: (() => void) | null = null;
  function keepPlace() {
    stopHold?.();
    if (place === null) return;
    const y = place;
    const hold = () => { if (Math.abs(scrollY - y) > 1) scrollTo(scrollX, y); };
    const stop = () => {
      if (stopHold === stop) stopHold = null;
      removeEventListener('scroll', hold);
      for (const type of ['wheel', 'touchstart', 'keydown'] as const) removeEventListener(type, stop, true);
    };
    stopHold = stop;
    addEventListener('scroll', hold);
    for (const type of ['wheel', 'touchstart', 'keydown'] as const) addEventListener(type, stop, { capture: true, passive: true });
    setTimeout(stop, 500);
    hold();
  }
  function stepForward(now: boolean) {
    if (!body.dataset.pageBack) return;
    body.dataset.pageBack = 'ready';
    clearTimeout(pageTimer);
    const done = () => {
      delete body.dataset.pageBack;
      for (const name of ['--sheet-top', '--sheet-bottom', '--sheet-origin']) body.style.removeProperty(name);
      root.style.removeProperty('padding-inline-end');
    };
    if (now) done();
    else pageTimer = window.setTimeout(done, reduce.matches ? FADE_MS : PAGE_MS);
  }

  function openSheet(item: number, push: boolean) {
    clearTimeout(closeTimer);
    if (push) history.pushState({ brandSheet: STATE, item }, '', addressFor(item));
    if (!sheet!.open) {
      panel.style.translate = '';
      sheet!.showModal();
    }
    stepBack();
    // Open at the chosen picture, its top just under the close button's row.
    const cell = cellFor(item);
    panel.scrollTop += cell.getBoundingClientRect().top - panel.getBoundingClientRect().top - (phone.matches ? 72 : 86);
    cell.focus({ preventScroll: true });
    void panel.offsetWidth;
    sheet!.dataset.state = 'open';
  }

  function closeSheet(now = false) {
    if (!sheet!.open) return;
    closeZoom(true);
    delete sheet!.dataset.state;
    panel.style.translate = '';
    stepForward(now);
    clearTimeout(closeTimer);
    const done = () => {
      if (sheet!.dataset.state) return;
      closeZoom(true);
      sheet!.close();
      returnFocus();
    };
    if (now) done();
    else closeTimer = window.setTimeout(done, reduce.matches ? FADE_MS : SHEET_MS);
  }

  // After the dialog's own focus return, which Safari makes to the page itself.
  function returnFocus() {
    const back = opener;
    opener = null;
    setTimeout(() => {
      const at = document.activeElement;
      // Safari can leave focus on a picture inside the closed sheet for a moment.
      if (back?.isConnected && !sheet!.open && (!at || at === body || sheet!.contains(at))) back.focus({ preventScroll: true });
    });
  }

  // The browser can close the sheet itself: Chrome skips the cancel event on a second Escape with
  // no click or key in between, and closes the dialog at once. Then the sheet still says it is open
  // (closeSheet clears that first): put the page and the address back. The close event comes a
  // task later, so a sheet opened again in between is left alone.
  sheet.addEventListener('close', () => {
    if (!sheet.dataset.state || sheet.open) return;
    clearTimeout(closeTimer);
    delete sheet.dataset.state;
    panel.style.translate = '';
    if (zoom.open) zoom.close();
    stepForward(false);
    returnFocus();
    if (marked() && !landing()) stepBackInHistory();
    else if (!goingBack) history.replaceState(null, '', addressFor());
  });

  // Every way of closing the sheet goes through here. One step back at a time: Chrome can fire
  // cancel and then close the dialog anyway, and both paths come here before popstate arrives.
  let goingBack = false;
  function stepBackInHistory() {
    if (goingBack) return;
    goingBack = true;
    history.back();
  }
  function requestClose() {
    if (marked() && !landing()) stepBackInHistory();
    else {
      closeSheet();
      history.replaceState(null, '', addressFor());
    }
  }

  function whenOpeningEnds(then: () => void) {
    if (!root.classList.contains('loading')) return then();
    const watch = new MutationObserver(() => {
      if (root.classList.contains('loading')) return;
      watch.disconnect();
      then();
    });
    watch.observe(root, { attributes: true, attributeFilter: ['class'] });
  }

  for (const button of document.querySelectorAll<HTMLElement>('[data-gallery-open]')) {
    button.addEventListener('click', () => {
      opener = button;
      openSheet(itemFrom(button.dataset.galleryOpen), true);
    });
  }
  sheet.querySelector('[data-sheet-close]')?.addEventListener('click', requestClose);
  sheet.addEventListener('click', event => { if (event.target === sheet) requestClose(); });
  sheet.addEventListener('cancel', event => {
    event.preventDefault();
    requestClose();
  });
  addEventListener('popstate', () => {
    goingBack = false;
    stopHold?.();
    if (marked()) openSheet(itemFrom(history.state.item), false);
    else {
      // Hold the place only for the Back that closes an open sheet, not one that comes while it is
      // already closing.
      if (sheet.open && sheet.dataset.state === 'open') keepPlace();
      closeSheet();
    }
  });
  addEventListener('pagehide', () => closeSheet(true));
  // Open once the opening ends, if the address still asks for the sheet by then (Back can be
  // pressed during the opening without ending it).
  const openWhenReady = () => whenOpeningEnds(() => { if (marked()) openSheet(itemFrom(history.state.item), false); });
  addEventListener('pageshow', event => { if (event.persisted && marked()) openWhenReady(); });

  // A link straight to the sheet. Chrome's Back button skips entries a page adds before the reader
  // has done anything, so the arrival entry carries the sheet at first ('landing', closed in place),
  // and on the reader's first click or key it becomes Brand with the sheet one step on, so Back
  // closes the sheet and stays on Brand. Escape is not a user activation, so it waits for another.
  // A reload, or a return without the back-forward cache, to a sheet the reader opened on this page
  // keeps its entry as it is: the Brand entry before it is still there, so Back closes the sheet.
  // Taking it for an arrival again left a dead Back step behind (pre-merge review, 2026-12-08).
  const query = new URLSearchParams(location.search);
  const reopened = marked() && !landing();
  if (query.get('view') === STATE && reopened) openWhenReady();
  else if (query.get('view') === STATE) {
    const item = itemFrom(query.get('item'));
    history.replaceState({ brandSheet: STATE, item, landing: true }, '', addressFor(item));
    const settle = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key === 'Escape') return;
      for (const type of ['pointerdown', 'keydown']) removeEventListener(type, settle, true);
      if (!landing()) return;
      const open = itemFrom(history.state.item);
      history.replaceState(null, '', addressFor());
      history.pushState({ brandSheet: STATE, item: open }, '', addressFor(open));
    };
    for (const type of ['pointerdown', 'keydown']) addEventListener(type, settle, true);
    openWhenReady();
  }

  // Touch: the handle drags the sheet down.
  handle?.addEventListener('pointerdown', start => {
    if (start.pointerType === 'mouse' || !sheet.open) return;
    handle.setPointerCapture(start.pointerId);
    let distance = 0;
    let speed = 0;
    let lastY = start.clientY;
    let lastT = start.timeStamp;
    panel.style.transition = 'none';
    const move = (event: PointerEvent) => {
      distance = Math.max(0, event.clientY - start.clientY);
      speed = (event.clientY - lastY) / Math.max(1, event.timeStamp - lastT);
      lastY = event.clientY;
      lastT = event.timeStamp;
      panel.style.translate = `0 ${distance}px`;
    };
    const end = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', end);
      handle.removeEventListener('pointercancel', end);
      panel.style.transition = '';
      if (distance >= 200 || speed >= .5) requestClose();
      else panel.style.translate = '';
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  });

  // ---- Zoom ----
  type Box = { left: number; top: number; width: number; height: number };
  // The picture fitted to the screen less 48 px on every side, then 3 % larger (Collins), which
  // leaves a margin of about 36 px around a picture as wide as the screen.
  function fitted(ratio: number): Box {
    const width = Math.min(innerWidth - 96, (innerHeight - 96) * ratio) * 1.03;
    const height = width / ratio;
    return { left: (innerWidth - width) / 2, top: (innerHeight - height) / 2, width, height };
  }
  const from = (cell: Element, box: Box) => {
    const at = cell.getBoundingClientRect();
    return `translate(${at.left - box.left}px, ${at.top - box.top}px) scale(${at.width / box.width}, ${at.height / box.height})`;
  };
  let zoomBox: Box | null = null;

  function openZoom(cell: HTMLElement) {
    const picture = cell.querySelector('img');
    // Not while the sheet is going: a zoom opened then would be left over the page.
    if (!picture || zoom!.open || sheet!.dataset.state !== 'open') return;
    clearTimeout(zoomTimer);
    zoomCell = cell;
    const ratio = Number(cell.style.getPropertyValue('--ratio')) || picture.naturalWidth / picture.naturalHeight;
    zoomBox = fitted(ratio);
    zoomImage.src = picture.currentSrc || picture.src;
    zoomImage.alt = picture.alt;
    // The zoom is named after its picture, not after the gallery beneath it.
    if (picture.alt) zoom!.setAttribute('aria-label', picture.alt);
    Object.assign(figure.style, {
      left: `${zoomBox.left}px`, top: `${zoomBox.top}px`, width: `${zoomBox.width}px`, height: `${zoomBox.height}px`,
      transition: 'none', transform: reduce.matches ? 'none' : from(cell, zoomBox), opacity: reduce.matches ? '0' : '1',
    });
    zoom!.showModal();
    void figure.offsetWidth;
    Object.assign(figure.style, { transition: '', transform: 'none', opacity: '1' });
    zoom!.dataset.state = 'open';
  }

  function closeZoom(now = false) {
    if (!zoom!.open || (!zoom!.dataset.state && !now)) return;
    delete zoom!.dataset.state;
    clearTimeout(zoomTimer);
    const done = () => zoom!.close();
    if (now || !zoomCell || !zoomBox) return done();
    if (reduce.matches) figure.style.opacity = '0';
    else figure.style.transform = from(zoomCell, zoomBox);
    zoomTimer = window.setTimeout(done, reduce.matches ? FADE_MS : ZOOM_OUT_MS);
  }

  for (const cell of cells()) cell.addEventListener('click', () => openZoom(cell));
  zoom.addEventListener('close', () => {
    clearTimeout(zoomTimer);
    delete zoom.dataset.state;
  });
  // Fetch the gallery's pictures as soon as a reader shows interest in the strip, so the sheet
  // does not open on empty frames.
  const strip = document.querySelector('[data-strip]');
  const prefetch = () => {
    for (const picture of sheet.querySelectorAll('img')) picture.loading = 'eager';
    for (const type of ['pointerover', 'focusin', 'touchstart']) strip?.removeEventListener(type, prefetch);
  };
  for (const type of ['pointerover', 'focusin', 'touchstart']) strip?.addEventListener(type, prefetch, { passive: true });
  zoom.addEventListener('click', () => closeZoom());
  zoom.addEventListener('cancel', event => {
    event.preventDefault();
    closeZoom();
  });
  addEventListener('resize', () => {
    if (!zoom!.open || !zoomBox || !zoomCell) return;
    zoomBox = fitted(zoomBox.width / zoomBox.height);
    Object.assign(figure.style, { left: `${zoomBox.left}px`, top: `${zoomBox.top}px`, width: `${zoomBox.width}px`, height: `${zoomBox.height}px` });
  });
}
