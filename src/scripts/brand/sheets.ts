// Brand's sheets (Collins' case-study overlays), on native modal dialogs: the gallery with its zoom,
// and the story (the Name chapter's "Read the full story"). One sheet at a time.
// - A sheet rises from the foot in 0.45 s while the page behind steps back over 0.6 s (95 %, 10 px
//   down, rounded corners) under a navy veil. The gallery opens at the picture that was chosen; the
//   story opens at its top, with focus on its close button.
// - Each sheet has its own address on /brand/: ?view=gallery&item=n, and ?story=name. Back closes
//   it: opening pushes the address with a marked history entry, {brandSheet:'gallery', item} or
//   {brandSheet:'story', story:'name'}, and the close button, Escape and a click above the sheet go
//   back through it. A link straight to that address opens the sheet once the opening has ended,
//   with Brand itself one step back. An address that asks for both opens the story, and closing it
//   leaves /brand/ (Proof B rulings, 9 Dec 2026).
// - On touch the handle drags a sheet down; 200 px or a flick faster than 0.5 px/ms closes it.
// - A picture zooms from its place to the screen in a dialog of its own, so the sheet's scroll never
//   moves it; Escape or a click anywhere sends it back, and focus returns to the picture.
// - Reduced motion: the sheet and the zoom fade in 200 ms, with no movement.
// - Without JavaScript the story opens and closes through HTML invoker commands (commandfor and
//   command on its buttons). Here this script takes those clicks over, so the story gets its address
//   and its history entry like the gallery.
// The story parts stay dormant until a dialog[data-sheet="story"] is in the page.

// What a marked history entry holds: the sheet's key, its own fields, and `landing` on an arrival.
type SheetState = { brandSheet: string; landing?: true; [field: string]: unknown };
type Sheet = {
  key: string;                    // history.state.brandSheet
  params: string[];               // the address parameters this sheet owns
  dialog: HTMLDialogElement;
  panel: HTMLElement;
  handle: HTMLElement | null;
  closeTimer: number;
  motion: Animation | null;       // the rise or the fall while the script plays it (see move())
  read(query: URLSearchParams): SheetState | null; // what an address asks of this sheet
  entry(state: unknown): SheetState;               // the history entry, without `landing`
  write(url: URL, state: SheetState): void;
  arrive(state: SheetState): void;                 // where the sheet opens, and what takes focus
  shut(): void;                                    // anything of its own to put away on closing
};

const galleryDialog = document.querySelector<HTMLDialogElement>('dialog[data-sheet="gallery"]');
const zoom = document.querySelector<HTMLDialogElement>('dialog[data-zoom-dialog]');
const storyDialog = document.querySelector<HTMLDialogElement>('dialog[data-sheet="story"]');

const root = document.documentElement;
const body = document.body;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width: 760px)');
const SHEET_MS = 450;
const PAGE_MS = 600;
const ZOOM_OUT_MS = 480; // the zoom's expo curve is all but home by 60 % of its 0.8 s
const FADE_MS = 200;
// A click on the dialog's own box this soon after the opening is the second half of the double click
// or double tap that opened it, not a click above the sheet (see wire()).
const DOUBLE_MS = 500;

// In order of precedence: the story registers first, so when one address asks for both, it opens.
const sheets: Sheet[] = [];

let pageTimer = 0;
let openedAt = -Infinity; // performance.now() when the sheet last began to rise
// What opened the sheet. Safari does not focus a button on click, so the dialog's own focus
// return would land on the page; the sheet hands focus back itself.
let openedBy: HTMLElement | null = null;

const sheetOf = (state: unknown) => sheets.find(sheet => (state as SheetState | null)?.brandSheet === sheet.key) ?? null;
const marked = () => sheetOf(history.state) !== null;
const landing = () => marked() && history.state?.landing === true;

// The page's own address with or without a sheet, keeping any other query the reader came with.
function addressFor(sheet?: Sheet, state?: SheetState) {
  const url = new URL(location.href);
  // ?story is dropped even while the story is dormant (no dialog yet), so an address asking for
  // both sheets does not keep it after the gallery closes.
  url.searchParams.delete('story');
  for (const each of sheets) for (const param of each.params) url.searchParams.delete(param);
  if (sheet && state) sheet.write(url, state);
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
// WebKit puts its saved place back only once the dialog has closed, a frame after the close (6166 to
// 6113 under the story, 10 Dec 2026), or once the page behind can scroll again, a few frames after
// stepForward unlocks it (story after a reload: 6487 to 6418, 42 ms after the unlock). The dialog
// closes on the fall's own finish, a frame or two after 0.45 s, so the hold lasts until 500 ms after
// Back and until the page has stood unlocked after the close for UNLOCKED_MS and three frames
// (afterClose, from closeSheet), whichever comes later. Not on the 500 ms alone: the close lands
// either side of it, and when it came just before (495 ms) the hold let go with the close one frame
// old: the first closing on a fresh page took the strip from 193 to 155 in 7 openings of 8, and 20
// WebKit closings in 320 moved the page (Safari fix round, 10 Dec 2026). Not longer: a page that has
// stepped forward is the reader's, and a wheel, touch or key ends the hold at once.
const UNLOCKED_MS = 200;
let place: number | null = null;
let stopHold: (() => void) | null = null;
let afterClose: (() => void) | null = null;
function keepPlace() {
  stopHold?.();
  if (place === null) return;
  const y = place;
  const hold = () => { if (Math.abs(scrollY - y) > 1) scrollTo(scrollX, y); };
  let waited = false;                                  // 500 ms since Back
  let closing: 'open' | 'closed' | 'settled' = 'open'; // three frames since the dialog closed
  const stop = () => {
    if (stopHold === stop) stopHold = afterClose = null;
    removeEventListener('scroll', hold);
    for (const type of ['wheel', 'touchstart', 'keydown'] as const) removeEventListener(type, stop, true);
  };
  // A sheet that went some other way (the browser closed it, or the page is going) never calls
  // afterClose: once nothing is open, the 500 ms end it.
  const end = () => {
    if (stopHold !== stop || !waited) return;
    if (closing === 'settled' || (closing === 'open' && !sheets.some(sheet => sheet.dialog.open))) stop();
  };
  stopHold = stop;
  // Settled once the page is unlocked (stepForward) and has stood unlocked for UNLOCKED_MS and three
  // frames: WebKit can also put its place back when the page can scroll again, 42 ms after the unlock
  // in the trace, 125 ms after the close (story after a reload, 6487 to 6418 in 3 of 16 runs).
  afterClose = () => {
    afterClose = null;
    closing = 'closed';
    let frames = 0;
    let since = 0;
    const count = (now: number) => {
      if (stopHold !== stop) return;
      if (body.dataset.pageBack) frames = since = 0;
      else if (!since) since = now;
      if (!since || ++frames < 3 || now - since < UNLOCKED_MS) return void requestAnimationFrame(count);
      closing = 'settled';
      end();
    };
    requestAnimationFrame(count);
  };
  addEventListener('scroll', hold);
  for (const type of ['wheel', 'touchstart', 'keydown'] as const) addEventListener(type, stop, { capture: true, passive: true });
  setTimeout(() => {
    waited = true;
    end();
  }, 500);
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

// The rise and the fall, played by the script. brand-case.css still says what they are (the panel's
// transition: translate in 0.45 s on the sheet's curve, or opacity in 200 ms with reduced motion),
// but a CSS transition there ends badly in WebKit: on the frame its composited run is taken down,
// the panel reports and lays out at its first step again, then stands at its end from the next
// frame. On the rise that was 856 px down on a phone (the 10 Dec battery: tops ...21, 20, 876, 20,
// in about one opening in three, both sheets, every width); on the fall the dialog closed on a
// 450 ms timer, so whenever the transition was taken down a frame before it, the whole sheet stood
// back up for one frame (round 3 review: ...806.7, 807.4, 807.9, 384.6, then closed). A `top`
// transition, which is not composited, or a Web Animation that holds its end, never did it. So the
// sheet turns its own transition off and plays the same change as a Web Animation that holds its last
// frame, from wherever the panel stands (a sheet reopened while closing goes back up from there, and
// one let go from a drag falls from there). It waits at its first step until the next frame and
// starts on it: left to start by itself, WebKit dated it from the frame before the click, so after a
// slow first frame of the gallery the sheet first showed 52 px up the screen.
// - The rise is let go two frames after it has finished, and the transition comes back for the drag:
//   the open state already stands at the value the animation held, so nothing moves.
// - The fall ends the sheet: `then` closes the dialog from the animation's own finish, so the last
//   frame drawn open is the fall's end, held below the screen, never its first step.
// Without Web Animations the CSS transition plays as before, and the dialog closes on the timer.
function move(sheet: Sheet, open: boolean, then?: () => void) {
  const { dialog, panel } = sheet;
  holdMotion(sheet);
  const style = getComputedStyle(panel);
  const property = style.transitionProperty;
  const duration = parseFloat(style.transitionDuration) * 1000;
  const set = () => {
    if (open) dialog.dataset.state = 'open';
    else delete dialog.dataset.state;
    panel.style.translate = ''; // a drag's last place, once read as the start
  };
  clearTimeout(sheet.closeTimer);
  if (typeof panel.animate !== 'function' || !/^(translate|opacity)$/.test(property) || !duration) {
    void panel.offsetWidth;
    set();
    if (then) sheet.closeTimer = window.setTimeout(then, reduce.matches ? FADE_MS : SHEET_MS);
    return;
  }
  const from = style.getPropertyValue(property);
  const easing = style.transitionTimingFunction;
  panel.style.transition = 'none';
  set();
  const to = getComputedStyle(panel).getPropertyValue(property);
  const animation = panel.animate([{ [property]: from }, { [property]: to }], { duration, easing, fill: 'forwards' });
  animation.pause();
  sheet.motion = animation;
  requestAnimationFrame(() => {
    if (sheet.motion === animation) animation.startTime = document.timeline.currentTime;
  });
  animation.finished.then(() => {
    if (sheet.motion !== animation) return;
    if (then) return then();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (sheet.motion === animation) holdMotion(sheet);
    }));
  }, () => {});
  // A tab that draws no frames never starts the fall: close it all the same, well after its end.
  if (then) sheet.closeTimer = window.setTimeout(then, duration + 1000);
}
// Ends the script's rise or fall where the panel stands now, and gives the panel its transition back,
// so a closing, a drag or another rise starts from that place. A finished one already stands at the
// value it held, so it is let go with the transition still off: the rise's held `0px 0%` and the
// sheet's `0px` are the same place, and handing over through the inline style started a 0.45 s
// transition between them.
function holdMotion(sheet: Sheet) {
  const { panel, motion: animation } = sheet;
  if (!animation) return;
  sheet.motion = null;
  const property = (animation.effect as KeyframeEffect).getKeyframes()[0];
  const name = 'translate' in property ? 'translate' : 'opacity';
  if (animation.playState !== 'finished') panel.style.setProperty(name, getComputedStyle(panel).getPropertyValue(name));
  animation.cancel();
  void panel.offsetWidth;
  panel.style.transition = '';
  panel.style.removeProperty(name);
}

// One sheet at a time: another one that is open (or still closing) goes at once, with no movement,
// and the page stays stepped back for the one that opens.
function dropSheet(sheet: Sheet) {
  if (!sheet.dialog.open) return;
  clearTimeout(sheet.closeTimer);
  holdMotion(sheet);
  sheet.shut();
  delete sheet.dialog.dataset.state;
  sheet.panel.style.translate = '';
  sheet.dialog.close();
}

function openSheet(sheet: Sheet, state: SheetState, push: boolean) {
  stopHold?.(); // a sheet opened again: the page is stepped back where it stands
  for (const other of sheets) if (other !== sheet) dropSheet(other);
  clearTimeout(sheet.closeTimer);
  if (push) history.pushState(state, '', addressFor(sheet, state));
  if (sheet.dialog.dataset.state !== 'open') openedAt = performance.now();
  if (!sheet.dialog.open) {
    sheet.panel.style.translate = '';
    // The dialog gives focus back to what had it when it opened, and WebKit scrolls the page to show
    // it a frame after the close, though the dialog should not scroll the page for it: a strip picture
    // took the page from 191 to 153 (10 Dec 2026), whenever the dialog closed after Back's 500 ms
    // hold on the place (keepPlace) had let go, as it can now that it closes on the fall's finish. So nothing has focus as the dialog opens, and the sheet
    // gives focus back itself, without scrolling (returnFocus).
    const had = document.activeElement;
    if (had instanceof HTMLElement && had !== body) {
      openedBy ??= had;
      had.blur();
    }
    sheet.dialog.showModal();
  }
  stepBack();
  sheet.arrive(state);
  if (sheet.dialog.dataset.state !== 'open') move(sheet, true);
}

function closeSheet(sheet: Sheet, now = false) {
  const { dialog, panel } = sheet;
  if (!dialog.open) return;
  // Already falling (a second Back, say): that fall goes on, unless the page is going now.
  const falling = !dialog.dataset.state;
  if (falling && !now) return;
  const done = () => {
    // Reopened while it fell (openSheet), or already put away.
    if (dialog.dataset.state || !dialog.open) return;
    clearTimeout(sheet.closeTimer);
    sheet.shut();
    dialog.close();
    afterClose?.();
    // Let the held end go only once the dialog is out of the page, so no frame draws without it.
    holdMotion(sheet);
    returnFocus(sheet);
  };
  sheet.shut();
  stepForward(now);
  if (!now) return move(sheet, false, done);
  holdMotion(sheet);
  delete dialog.dataset.state;
  panel.style.translate = '';
  done();
}

// Focus back to what opened the sheet, without scrolling: the dialog has nothing of its own to give
// it back to (openSheet), and Safari would give it to the page itself.
function returnFocus(sheet: Sheet) {
  const back = openedBy;
  openedBy = null;
  setTimeout(() => {
    const at = document.activeElement;
    // Safari can leave focus on a picture inside the closed sheet for a moment.
    if (back?.isConnected && !sheet.dialog.open && (!at || at === body || sheet.dialog.contains(at))) back.focus({ preventScroll: true });
  });
}

// Every way of closing a sheet goes through here. One step back at a time: Chrome can fire
// cancel and then close the dialog anyway, and both paths come here before popstate arrives.
let goingBack = false;
function stepBackInHistory() {
  if (goingBack) return;
  goingBack = true;
  history.back();
}
function requestClose(sheet: Sheet) {
  if (sheetOf(history.state) === sheet && !landing()) stepBackInHistory();
  else {
    closeSheet(sheet);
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

// What every sheet does for itself: closing from its button, Escape and the strip above it, the
// browser closing it, and the touch handle.
function wire(sheet: Sheet) {
  const { dialog, panel, handle } = sheet;
  // The browser can close the sheet itself: Chrome skips the cancel event on a second Escape with
  // no click or key in between, and closes the dialog at once. Then the sheet still says it is open
  // (closeSheet clears that first): put the page and the address back. The close event comes a
  // task later, so a sheet opened again in between is left alone.
  dialog.addEventListener('close', () => {
    if (!dialog.dataset.state || dialog.open) return;
    clearTimeout(sheet.closeTimer);
    holdMotion(sheet);
    delete dialog.dataset.state;
    panel.style.translate = '';
    sheet.shut();
    stepForward(false);
    returnFocus(sheet);
    if (sheetOf(history.state) === sheet && !landing()) stepBackInHistory();
    else if (!goingBack) history.replaceState(null, '', addressFor());
  });
  // A close button can also be an invoker (command="close") for pages read without JavaScript;
  // here the click is ours, so the sheet closes with its movement and its history step.
  dialog.querySelector('[data-sheet-close]')?.addEventListener('click', event => {
    event.preventDefault();
    requestClose(sheet);
  });
  // A click on the dialog's own box, above the panel, closes the sheet. Not the second click of a
  // double click or double tap on a strip photo or the story pill: it lands on that box over the
  // panel still rising from the foot, and the sheet opened and closed at once, the veil and the page
  // behind blinking (round 3 review, 10 Dec 2026: 12 of 12 in WebKit, 8 of 8 in Chromium).
  dialog.addEventListener('click', event => {
    if (event.target === dialog && performance.now() - openedAt >= DOUBLE_MS) requestClose(sheet);
  });
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    requestClose(sheet);
  });
  // The dialog never scrolls: showModal() focuses the close button while the panel still waits
  // below the screen, and a browser that scrolled the dialog to show it broke the rise (QA motion
  // pass, 9 Dec 2026; brand-case.css, Sheets, where overflow: clip is the fix). This only serves an
  // engine without clip (Safari before 16): the scroll event comes before the frame is drawn, in
  // Chromium and WebKit alike (9 Dec probe with the dialog forced back to hidden), so the scroll is
  // undone unseen. A single reset after showModal() was not enough: WebKit scrolls later.
  dialog.addEventListener('scroll', () => { if (dialog.scrollTop) dialog.scrollTop = 0; });

  // Touch: the handle drags the sheet down.
  handle?.addEventListener('pointerdown', start => {
    // Not while it falls: that fall is already the sheet's end.
    if (start.pointerType === 'mouse' || !dialog.open || !dialog.dataset.state) return;
    handle.setPointerCapture(start.pointerId);
    holdMotion(sheet);
    let distance = 0;
    let speed = 0;
    let lastY = start.clientY;
    let lastT = start.timeStamp;
    panel.style.transition = 'none';
    const drag = (event: PointerEvent) => {
      distance = Math.max(0, event.clientY - start.clientY);
      speed = (event.clientY - lastY) / Math.max(1, event.timeStamp - lastT);
      lastY = event.clientY;
      lastT = event.timeStamp;
      panel.style.translate = `0 ${distance}px`;
    };
    const end = () => {
      handle.removeEventListener('pointermove', drag);
      handle.removeEventListener('pointerup', end);
      handle.removeEventListener('pointercancel', end);
      panel.style.transition = '';
      if (distance >= 200 || speed >= .5) requestClose(sheet);
      else panel.style.translate = '';
    };
    handle.addEventListener('pointermove', drag);
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  });
}

// ---- The story (?story=name) ----
if (storyDialog) {
  const STORY = 'name';
  const panel = storyDialog.querySelector<HTMLElement>('[data-sheet-panel]')!;
  const story: Sheet = {
    key: 'story',
    params: ['story'],
    dialog: storyDialog,
    panel,
    handle: storyDialog.querySelector<HTMLElement>('[data-sheet-handle]'),
    closeTimer: 0,
    motion: null,
    read: query => (query.get('story') === STORY ? story.entry(null) : null),
    entry: () => ({ brandSheet: 'story', story: STORY }),
    write: url => url.searchParams.set('story', STORY),
    // Two sentences and a source: it opens at its top, and the close button takes focus (Collins).
    arrive() {
      panel.scrollTop = 0;
      storyDialog.querySelector<HTMLElement>('[data-sheet-close]')?.focus({ preventScroll: true });
    },
    shut() {},
  };
  sheets.push(story);
  // The pill is an invoker too (commandfor, command="show-modal"), for pages read without
  // JavaScript. Cancelling the click stops the browser's own opening, so the story opens here with
  // its address.
  const open = (from: HTMLElement | null) => {
    openedBy = from;
    openSheet(story, story.entry(null), true);
  };
  for (const button of document.querySelectorAll<HTMLElement>('[data-story-open]')) {
    button.addEventListener('click', event => {
      event.preventDefault();
      open(button);
    });
  }
  // Any other invoker pointed at the story comes through the same paths.
  storyDialog.addEventListener('command', event => {
    const { command, source } = event as Event & { command?: string; source?: Element | null };
    if (command === 'show-modal') {
      event.preventDefault();
      if (!storyDialog.open) open(source instanceof HTMLElement ? source : null);
    } else if (command === 'close' || command === 'request-close') {
      event.preventDefault();
      requestClose(story);
    }
  });
}

// ---- The gallery (?view=gallery&item=n) and its zoom ----
if (galleryDialog && zoom) {
  const STATE = 'gallery';
  const panel = galleryDialog.querySelector<HTMLElement>('[data-sheet-panel]')!;
  const figure = zoom.querySelector<HTMLElement>('[data-zoom-figure]')!;
  const zoomImage = figure.querySelector('img')!;
  let zoomTimer = 0;
  let zoomCell: HTMLElement | null = null;

  const cells = () => [...galleryDialog.querySelectorAll<HTMLElement>('[data-gallery-item]')];
  const cellFor = (item: number) => cells().find(cell => Number(cell.dataset.galleryItem) === item) ?? cells()[0];
  const itemFrom = (value: unknown) => {
    const item = Math.round(Number(value));
    return item >= 1 && item <= cells().length ? item : 1;
  };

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
    if (!picture || zoom!.open || galleryDialog!.dataset.state !== 'open') return;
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

  const gallery: Sheet = {
    key: STATE,
    params: ['view', 'item'],
    dialog: galleryDialog,
    panel,
    handle: galleryDialog.querySelector<HTMLElement>('[data-sheet-handle]'),
    closeTimer: 0,
    motion: null,
    read: query => (query.get('view') === STATE ? gallery.entry({ item: query.get('item') }) : null),
    // Exactly {brandSheet:'gallery', item} (check-brand's arrivals read this shape).
    entry: state => ({ brandSheet: STATE, item: itemFrom((state as { item?: unknown } | null)?.item) }),
    write(url, state) {
      url.searchParams.set('view', STATE);
      url.searchParams.set('item', String(state.item));
    },
    // Open at the chosen picture, its top just under the close button's row.
    arrive(state) {
      const cell = cellFor(state.item as number);
      panel.scrollTop += cell.getBoundingClientRect().top - panel.getBoundingClientRect().top - (phone.matches ? 72 : 86);
      cell.focus({ preventScroll: true });
    },
    shut: () => closeZoom(true),
  };
  sheets.push(gallery);

  for (const button of document.querySelectorAll<HTMLElement>('[data-gallery-open]')) {
    button.addEventListener('click', () => {
      openedBy = button;
      openSheet(gallery, gallery.entry({ item: button.dataset.galleryOpen }), true);
    });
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
    for (const picture of galleryDialog.querySelectorAll('img')) picture.loading = 'eager';
    for (const type of ['pointerover', 'focusin', 'touchstart']) strip?.removeEventListener(type, prefetch);
  };
  for (const type of ['pointerover', 'focusin', 'touchstart']) strip?.addEventListener(type, prefetch, { passive: true });
  zoom.addEventListener('click', () => closeZoom());
  zoom.addEventListener('cancel', event => {
    event.preventDefault();
    closeZoom();
  });
  addEventListener('resize', () => {
    if (!zoom.open || !zoomBox || !zoomCell) return;
    zoomBox = fitted(zoomBox.width / zoomBox.height);
    Object.assign(figure.style, { left: `${zoomBox.left}px`, top: `${zoomBox.top}px`, width: `${zoomBox.width}px`, height: `${zoomBox.height}px` });
  });
}

// ---- History, shared by the sheets ----
if (sheets.length) {
  for (const sheet of sheets) wire(sheet);

  addEventListener('popstate', () => {
    goingBack = false;
    stopHold?.();
    const sheet = sheetOf(history.state);
    if (sheet) openSheet(sheet, sheet.entry(history.state), false);
    else for (const open of sheets) {
      if (!open.dialog.open) continue;
      // Hold the place only for the Back that closes an open sheet, not one that comes while it is
      // already closing.
      if (open.dialog.dataset.state === 'open') keepPlace();
      closeSheet(open);
    }
  });
  // The reader's place under an open sheet, kept across a reload. WebKit brought a page reloaded with
  // a sheet open back at the top (1440: 193 and 6166 came back as 0; 390: 443 as 0), and Back then
  // closed the sheet over the top of Brand; a plain reload, or Chromium, kept the place (round 3
  // review, 10 Dec 2026). The page behind an open sheet is locked (html overflow: hidden), which is
  // presumably what WebKit records for the entry. So the place goes into the tab's session storage
  // as the page is hidden, and the sheet's return below scrolls to it before stepping the page back,
  // so the page stands there again and Back keeps it (keepPlace). Read once per load, then dropped.
  const PLACE = 'brand-sheet-place';
  let saved: { href: string; y: number } | null = null;
  try {
    saved = JSON.parse(sessionStorage.getItem(PLACE) || 'null');
    sessionStorage.removeItem(PLACE);
  } catch { saved = null; }
  addEventListener('pagehide', () => {
    if (sheets.some(sheet => sheet.dialog.open)) {
      try { sessionStorage.setItem(PLACE, JSON.stringify({ href: location.href, y: place ?? scrollY })); } catch { /* storage off */ }
    }
    for (const sheet of sheets) closeSheet(sheet, true);
  });
  // Open once the opening ends, if the address still asks for a sheet by then (Back can be
  // pressed during the opening without ending it). A reload or a return to a sheet the reader had
  // open first puts the page back where it stood under it.
  const openWhenReady = (returning = false) => whenOpeningEnds(() => {
    const sheet = sheetOf(history.state);
    const back = returning && saved?.href === location.href && Number.isFinite(saved.y) ? saved.y : null;
    saved = null;
    if (!sheet) return;
    if (back !== null && Math.abs(scrollY - back) > 1) scrollTo(scrollX, back);
    openSheet(sheet, sheet.entry(history.state), false);
  });
  addEventListener('pageshow', event => { if (event.persisted && marked()) openWhenReady(); });

  // A link straight to a sheet. Chrome's Back button skips entries a page adds before the reader
  // has done anything, so the arrival entry carries the sheet at first ('landing', closed in place),
  // and on the reader's first click or key it becomes Brand with the sheet one step on, so Back
  // closes the sheet and stays on Brand. Escape is not a user activation, so it waits for another.
  // Before that first click or key there is no step to take back inside Brand: Back leaves Brand,
  // sheet and all, for the page the link came from, in Chromium and WebKit alike, for both sheets
  // (`?view=gallery&item=` and `?story=name`; name fix round, 9 Dec 2026). That is the known limit
  // of this recipe, and deliberate: an entry pushed without a gesture is one the browsers skip, so
  // Back would leave Brand all the same, only less predictably.
  // A reload, or a return without the back-forward cache, to a sheet the reader opened on this page
  // keeps its entry as it is: the Brand entry before it is still there, so Back closes the sheet.
  // Taking it for an arrival again left a dead Back step behind (pre-merge review, 2026-12-08).
  const query = new URLSearchParams(location.search);
  const asked = sheets.find(sheet => sheet.read(query));
  const reopened = marked() && !landing();
  if (asked && reopened) openWhenReady(true);
  else if (asked) {
    const state = asked.read(query)!;
    history.replaceState({ ...state, landing: true }, '', addressFor(asked, state));
    const settle = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key === 'Escape') return;
      for (const type of ['pointerdown', 'keydown']) removeEventListener(type, settle, true);
      if (!landing()) return;
      const sheet = sheetOf(history.state)!;
      const open = sheet.entry(history.state);
      history.replaceState(null, '', addressFor());
      history.pushState(open, '', addressFor(sheet, open));
    };
    for (const type of ['pointerdown', 'keydown']) addEventListener(type, settle, true);
    openWhenReady();
  }
}
