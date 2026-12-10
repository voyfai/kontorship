// The colours reel (ColourReel.astro, brand-case.css section 5). The home page's lamp film plays once
// when half the window is in view, after `load` and after the opening has lifted, and holds its last,
// lit frame. It never repeats, so it has no Pause, like the home film (Proof B rulings, 9 Dec 2026:
// "the home precedent"). Reduced motion, forced colours, Save-Data and a connection slower than 4g
// get the lit still with the window at rest (data-reel-rest, set before the first paint by the
// component's inline script), as LightPair.astro does on the home page (DESIGN.md, the opening: "M0
// plays once in its place, muted and inline, starting exactly on the dusk still on screen, and holds
// on its last frame, which is the lit state. Reduced motion: the lit take appears with a 200 ms
// opacity change").
//
// prime, visible, light, openingLifts and the film's start and settle are LightPair's, ported here so
// LightPair stays the home page's alone. Two differences: the reel never hydrates a <noscript> (its
// noscript is the no-JavaScript lit still, which would cover the film), and the film waits for the
// window to be half in view instead of the idle callback.
//
// Decision 8: the owner chose the K11 still on 9 Dec 2026 and reversed it the next day (10 Dec 2026,
// after seeing it: "i liked more the old version with animations"), so this file is the reel as first
// built in Proof B, restored from the build transcripts. K11 stays in the cover strip and the gallery.
const reel = document.querySelector<HTMLElement>('[data-reel]');
const pic = reel?.querySelector<HTMLElement>('.pic');
const frame = reel?.querySelector<HTMLElement>('.reel-window');

if (reel && pic && frame) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const forced = matchMedia('(forced-colors: active)');
  const phone = matchMedia('(max-width: 760px)');
  const connection = (navigator as Navigator & {
    connection?: EventTarget & { saveData?: boolean; effectiveType?: string };
  }).connection;
  // LightPair's allowHarbourMotion: no Save-Data and an effective type of 4g (or none reported).
  const allowFilm = () => !reduce.matches && !forced.matches && !connection?.saveData
    && (!connection?.effectiveType || connection.effectiveType === '4g');

  let primed: Promise<void> | undefined;
  // Swap the lit take's real sources in and resolve once it is loaded and decoded.
  const prime = () => primed ??= (async () => {
    const img = pic.querySelector<HTMLImageElement>('img.lit');
    if (!img) return;
    pic.querySelectorAll<HTMLSourceElement>('source[data-srcset]').forEach((source) => {
      source.srcset = source.dataset.srcset!;
      delete source.dataset.srcset;
    });
    if (img.dataset.srcset) img.srcset = img.dataset.srcset;
    if (img.dataset.src) img.src = img.dataset.src;
    await img.decode().catch(() => {});
  })();

  // The crossfade happens once, and only where someone can see it.
  const visible = () =>
    document.visibilityState === 'visible'
      ? Promise.resolve()
      : new Promise<void>((done) => document.addEventListener('visibilitychange', function on() {
          if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', on); done(); }
        }));
  const light = () => prime().then(visible).then(() => requestAnimationFrame(() => pic.classList.add('is-lit')));

  // The film starts once the opening's paper has lifted (loader-out, or loading gone).
  const openingLifts = () => {
    const root = document.documentElement;
    const covered = () => root.classList.contains('loading') && !root.classList.contains('loader-out');
    if (!covered()) return Promise.resolve();
    return new Promise<void>((done) => {
      const observer = new MutationObserver(() => {
        if (covered()) return;
        observer.disconnect();
        done();
      });
      observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    });
  };
  const afterLoad = () => document.readyState === 'complete'
    ? Promise.resolve()
    : new Promise<void>((done) => addEventListener('load', () => done(), { once: true }));

  const playFilm = async () => {
    const video = pic.querySelector<HTMLVideoElement>('video.film');
    if (!video || !allowFilm()) return light();
    const phoneFrame = phone.matches;
    const { phoneWebm, phoneMp4, desktopWebm, desktopMp4 } = video.dataset;
    const webm = phoneFrame ? phoneWebm : desktopWebm;
    const mp4 = phoneFrame ? phoneMp4 : desktopMp4;
    const candidates = [
      video.canPlayType('video/webm; codecs="av01.0.12M.08"') && webm,
      video.canPlayType('video/mp4') && mp4,
    ].filter((src): src is string => !!src);
    if (!candidates.length) return light();

    let finishTimer: number | undefined;
    let settling = false;
    const hideFilm = (soft = false) => {
      pic.classList.remove('is-film');
      const off = () => {
        video.hidden = true;
        if (!video.ended) {
          video.removeAttribute('src');
          video.load();
        }
      };
      // The lit still is painted under the film's last frame; the film leaves over it in 480 ms on
      // the light curve (base.css), so a shade of difference settles instead of cutting.
      if (soft && !reduce.matches) window.setTimeout(off, 480 + 40);
      else off();
    };
    const networkChanged = () => { if (!allowFilm()) void settle(); };
    const settle = async () => {
      if (settling) return;
      settling = true;
      clearTimeout(finishTimer);
      video.removeEventListener('error', settle);
      video.removeEventListener('ended', settle);
      phone.removeEventListener('change', settle);
      reduce.removeEventListener('change', settle);
      forced.removeEventListener('change', settle);
      connection?.removeEventListener?.('change', networkChanged);
      video.pause();
      if (!pic.classList.contains('is-film')) {
        hideFilm();
        return light();
      }
      // The reader has seen the film: hold its frame until the lit still can replace it in one paint.
      await prime();
      const lit = pic.querySelector<HTMLImageElement>('img.lit');
      await lit?.decode().catch(() => {});
      if (lit && lit.complete && lit.naturalWidth > 1) {
        pic.classList.add('is-lit', 'film-ended');
        hideFilm(true);
      } else if (phone.matches !== phoneFrame || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
        hideFilm();
      } else {
        // A missing still leaves the film's held frame on screen until the crop changes.
        phone.addEventListener('change', () => hideFilm(), { once: true });
      }
    };

    video.muted = true;
    video.hidden = false;
    let playing = false;
    for (const src of candidates) {
      if (!allowFilm() || phoneFrame !== phone.matches) break;
      video.src = src;
      let timer: number | undefined;
      try {
        await Promise.race([
          video.play(),
          new Promise<never>((_, reject) => {
            timer = window.setTimeout(() => reject(new Error('Reel film did not start')), 2000);
          }),
        ]);
        playing = true;
        break;
      } catch (error) {
        video.pause();
        // A second codec cannot help when autoplay itself is blocked.
        if (error instanceof DOMException && error.name === 'NotAllowedError') break;
      } finally {
        clearTimeout(timer);
      }
    }
    if (!playing || !allowFilm() || phoneFrame !== phone.matches) return settle();
    pic.classList.add('is-film');
    void prime();
    video.addEventListener('error', settle, { once: true });
    video.addEventListener('ended', settle, { once: true });
    finishTimer = window.setTimeout(settle, 9000);
    phone.addEventListener('change', settle, { once: true });
    reduce.addEventListener('change', settle, { once: true });
    forced.addEventListener('change', settle, { once: true });
    connection?.addEventListener?.('change', networkChanged);
  };

  let started = false;
  const start = async () => {
    if (started) return;
    started = true;
    await afterLoad();
    await openingLifts();
    await visible();
    if (!allowFilm()) return void light();
    await playFilm();
  };
  // Without the film the lit still is the whole picture, so it lights as soon as it is near.
  const stillOnly = () => { if (!started && !allowFilm()) { started = true; void light(); } };

  // Reduced motion and forced colours at rest: fetch and light the still now, not a screen ahead, so
  // a link straight to the chapter lands on the lit harbour and never sees it arrive (contract
  // review, 9 Dec 2026: the window is "decided before the first paint so nothing moves"). Save-Data
  // and slow connections keep the screen-ahead fetch below, so a reader who never comes this far
  // does not pay for the picture; with no transition at rest (brand-case.css) it simply appears
  // once it has loaded.
  if (reel.hasAttribute('data-reel-rest') && (reduce.matches || forced.matches)) { started = true; void light(); }

  if (!('IntersectionObserver' in window)) void light();
  else {
    // Fetch the lit still a screen ahead: the film's handoff, or the still itself.
    new IntersectionObserver(([entry], observer) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void prime().then(stillOnly);
    }, { rootMargin: '100% 0px' }).observe(reel);
    new IntersectionObserver(([entry], observer) => {
      if (entry.intersectionRatio >= .5) { observer.disconnect(); void start(); }
      // Passed in one jump (a chapter link below, a reload further down): the lamps are already lit.
      else if (entry.boundingClientRect.bottom < 0) { observer.disconnect(); started = true; void light(); }
    }, { threshold: [0, .5] }).observe(frame);
  }
  // A preference or connection that changes before the film starts: the still, with no film. The
  // window's rest is left to the CSS media queries here, never to data-reel-rest, so the travel room
  // is not taken away under the reader (a layout shift).
  for (const setting of [reduce, forced, connection]) setting?.addEventListener('change', stillOnly);
}
