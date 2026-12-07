#!/usr/bin/env node
// The opening's rules (owner, 2026-12-07: "always show the loader it is part of the experience";
// Brand "should show the loader as well"), checked on a build served at --url. Each line is one check;
// exit 1 if any fails. SKIP lines name what this browser could not be made to do; they do not fail.
//   node scripts/check-opening.mjs [--url http://127.0.0.1:4771/] [--engines chromium,webkit,firefox] [--out <dir for screenshots>]
// Run it on the plain build (no password page): the gate writes pages in place and would hide the head.
//
// The opening plays on every visit to / and /brand/: a typed address, a reload, back and forward
// (a back-forward-cache restore included), a link from the site's own pages, a chapter link. It stays
// out with reduced motion and forced colours, and if its own script never runs the head's timer
// releases the page after six seconds. /legal/ and the 404 have none. Nothing is stored.
import { chromium, webkit, firefox } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > -1 ? process.argv[i + 1] : d; };
const base = arg('url', 'http://127.0.0.1:4771/');
const engines = arg('engines', 'chromium,webkit,firefox').split(',').map((s) => s.trim()).filter(Boolean);
const out = arg('out', '');
if (out) fs.mkdirSync(out, { recursive: true });
const PAGES = ['/', '/brand/'];
const WORD = '#nav .brand .wordmark, .folio-name > a > .wordmark'; // the same as Loader.astro
const LAND_TOLERANCE = 1; // px, on each of x, y, w, h
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const url = (p) => new URL(p, base).href;
let failed = 0;
const say = (ok, name, detail) => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`); };
const skip = (name, why) => console.log(`SKIP  ${name}  (${why})`);
const shot = async (page, name) => { if (out) await page.screenshot({ path: path.join(out, `${name}.png`) }).catch(() => {}); };

// Installed before any page script, in every document: a log of the root's class, the opening's element,
// pageshow events and the k's landing. t is ms since this document's navigation began, wall is Date.now().
const probe = (WORD) => {
  if (window.__kLog) return;
  const log = (window.__kLog = []);
  const at = () => ({ t: Math.round(performance.now()), wall: Date.now() });
  let cls = null;
  const onClass = () => {
    const c = document.documentElement ? document.documentElement.className : null;
    if (c === null || c === cls) return;
    cls = c;
    log.push({ e: 'class', cls: c, ...at() });
  };
  new MutationObserver(onClass).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true });
  addEventListener('pageshow', (ev) => log.push({ e: 'pageshow', persisted: ev.persisted, ...at() }));
  let shown = false, leaving = false, frames = 0;
  const tick = () => {
    const root = document.documentElement;
    if (root && frames++ === 0) {
      const v = getComputedStyle(root, '::before');
      log.push({ e: 'frame1', loading: root.classList.contains('loading'), veil: v.content !== 'none' && v.position === 'fixed' ? Number(v.opacity) : 0, ...at() });
    }
    const el = document.getElementById('loader');
    if (!!el !== shown) { shown = !!el; log.push({ e: shown ? 'loader' : 'loader-gone', ...at() }); }
    const l = !!el && el.classList.contains('is-leaving');
    if (l && !leaving) log.push({ e: 'leaving', ...at() });
    leaving = l;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  // The k's flight is the animation on .loader__k that moves it. When it finishes (before the page's
  // own handler hides the k), measure where it stands against the wordmark's own k.
  const animate = Element.prototype.animate;
  Element.prototype.animate = function (frames_, opts) {
    const a = animate.call(this, frames_, opts);
    try {
      if (this.classList && this.classList.contains('loader__k') && Array.isArray(frames_) && frames_.some((f) => f.transform && f.transform !== 'none')) {
        a.finished.then(() => {
          const el = document.getElementById('loader'), word = document.querySelector(WORD);
          if (!el || !word) return;
          const k = this.getBoundingClientRect(), n = word.getBoundingClientRect(), d = el.dataset;
          const r = (v) => +v.toFixed(2);
          log.push({
            e: 'landed',
            miss: [k.left - (n.left + n.width * d.kx), k.top - (n.top + n.height * d.ky), k.width - n.width * d.kw, k.height - n.height * d.kh].map(r),
            k: [k.left, k.top, k.width, k.height].map(r),
            ...at(),
          });
        }, () => {});
      }
    } catch (e) {}
    return a;
  };
};

// What the reader can see of the opening and of the page right now.
const look = (page) => page.evaluate((WORD) => {
  const root = document.documentElement;
  const el = document.getElementById('loader');
  const veil = getComputedStyle(root, '::before');
  const word = document.querySelector(WORD);
  const anims = [...document.querySelectorAll('.hero [data-enter]')].flatMap((e) => e.getAnimations());
  return {
    t: Math.round(performance.now()),
    loading: root.classList.contains('loading'),
    classes: root.className,
    loaderShown: !!el && getComputedStyle(el).display !== 'none',
    loaderInDom: !!el,
    veil: veil.content !== 'none' && veil.position === 'fixed' ? Number(veil.opacity) : 0,
    wordClip: word ? getComputedStyle(word).clipPath : null,
    held: anims.filter((x) => x.playState === 'paused').length,
    unfinished: anims.filter((x) => x.playState !== 'finished').length,
    parts: document.querySelectorAll('.hero [data-enter]').length,
    active: document.activeElement ? `${document.activeElement.tagName.toLowerCase()}${document.activeElement.id ? '#' + document.activeElement.id : ''}` : null,
    scrollY: Math.round(scrollY),
    path: location.pathname + location.hash,
  };
}, WORD);
const clear = (s) => !s.loading && !s.loaderShown && s.veil === 0 && s.wordClip === 'none';
// The root's class once the opening has gone: 'js' and nothing else of the opening's. 'nr-i' is the
// italic font's flag (Base.astro, set at once on a page without the name chapter, such as Brand) and
// has nothing to do with the opening, so it is left out of the comparison; the full class is printed.
const onlyJs = (c) => c.split(/\s+/).filter((x) => x && x !== 'nr-i').join(' ') === 'js';
const logOf = (page) => page.evaluate(() => window.__kLog || []);
// The opening in this document since a wall-clock time: did 'loading' go on, when did it come off,
// did the k fly or give way, where did it land, and the pageshow seen.
const story = async (page, since = 0) => {
  const log = (await logOf(page)).filter((x) => x.wall >= since);
  const has = (c) => /\bloading\b/.test(c);
  let on = null, off = null, skipped = false;
  for (const x of log) {
    if (x.e !== 'class') continue;
    if (has(x.cls) && on === null) on = x.t;
    if (on !== null && !has(x.cls) && off === null) off = x.t;
    if (/\bloader-skip\b/.test(x.cls)) skipped = true;
  }
  const landed = log.find((x) => x.e === 'landed');
  const shows = log.filter((x) => x.e === 'pageshow');
  return { played: on !== null, on, off, flew: log.some((x) => x.e === 'leaving'), skipped, landed: landed?.miss ?? null, persisted: shows.length ? shows[shows.length - 1].persisted : null, frame1: log.find((x) => x.e === 'frame1') ?? null };
};
const waitPlayed = (page, since, ms = 5000) => page.waitForFunction((since) => (window.__kLog || []).some((x) => x.e === 'class' && x.wall >= since && /\bloading\b/.test(x.cls)), since, { timeout: ms }).then(() => true).catch(() => false);
const waitEnd = (page, ms = 8000) => page.waitForFunction(() => !document.documentElement.classList.contains('loading'), null, { timeout: ms, polling: 'raf' }).then(() => true).catch(() => false);
const ended = (s) => (s.off === null ? 'never released' : `released at ${s.off} ms${s.off >= 5900 ? ' (by the head safety timer)' : ''}`);
const how = (s) => (s.flew ? (s.skipped ? 'the k flew, then skip' : 'the k flew') : s.skipped ? 'gave way' : 'neither flew nor gave way');

const launchers = { chromium, webkit, firefox };
for (const engine of engines) {
  let browser;
  try { browser = await launchers[engine].launch({ headless: true }); } catch (e) { say(false, `${engine}: launch`, e.message.split('\n')[0]); continue; }
  const open = async (opts = {}, b = browser) => {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
    await ctx.addInitScript(probe, WORD);
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (x) => errors.push(String(x)));
    return { ctx, page, errors };
  };
  const run = async (name, fn) => { try { await fn(); } catch (e) { say(false, `${engine} ${name}: run`, e.message.split('\n')[0]); } };
  const E = engine;

  for (const P of PAGES) {
    // 1. Arrival by a typed address; 9. nothing stored; 2. reload; 3. from the site's own pages.
    await run(`${P} arrival`, async () => {
      const { ctx, page, errors } = await open();
      await page.goto(url(P), { waitUntil: 'commit' });
      await page.waitForFunction(() => document.getElementById('loader'), null, { timeout: 5000 }).catch(() => {});
      const during = await look(page);
      await shot(page, `${E}-${P === '/' ? 'home' : 'brand'}-arrival-during`);
      const f1 = (await story(page)).frame1;
      say(during.loading && during.loaderShown && during.veil === 1 && !!f1?.loading && (P !== '/' || during.held > 0),
        `${E} ${P} arrival: html.loading from the first frame, #loader shown, the paper veil covers${P === '/' ? ', the hero entrance waits' : ''}`,
        `first frame at ${f1?.t} ms loading ${f1?.loading}; at ${during.t} ms veil ${during.veil}, loader shown ${during.loaderShown}${P === '/' ? `, ${during.held} of ${during.parts} hero parts held` : ''}`);
      await waitEnd(page);
      await sleep(50);
      const after = await look(page);
      const s = await story(page);
      say(clear(after) && !after.loaderInDom && onlyJs(after.classes),
        `${E} ${P} arrival: it ends by itself, #loader removed, html class 'js' only, wordmark clip-path none`,
        `${ended(s)}, ${how(s)}, html class "${after.classes}", wordmark clip ${after.wordClip}, loader in DOM ${after.loaderInDom}, veil ${after.veil}`);
      if (P === '/') {
        await sleep(1400);
        const settled = await look(page);
        say(settled.unfinished === 0 && settled.held === 0, `${E} / arrival: the hero entrance then plays out`, `${settled.unfinished} of ${settled.parts} parts' animations unfinished`);
      }
      await shot(page, `${E}-${P === '/' ? 'home' : 'brand'}-arrival-after`);
      say(errors.length === 0, `${E} ${P} arrival: no console or page errors`, errors.join(' | ').slice(0, 300));

      const stored = await page.evaluate(() => ({ session: sessionStorage.length, local: localStorage.length, cookie: document.cookie.length }));
      const jar = await ctx.cookies();
      say(stored.session === 0 && stored.local === 0 && stored.cookie === 0 && jar.length === 0, `${E} ${P}: nothing stored after a visit`,
        `sessionStorage ${stored.session}, localStorage ${stored.local}, document.cookie ${stored.cookie} chars, context cookies ${jar.length}`);

      // 2. Reload in the same tab.
      let t0 = Date.now();
      await page.reload({ waitUntil: 'commit' });
      const re = await waitPlayed(page, t0);
      const reShown = await page.waitForFunction(() => document.getElementById('loader'), null, { timeout: 5000 }).then(() => true).catch(() => false);
      await waitEnd(page);
      await sleep(50);
      let a = await look(page), s2 = await story(page, t0);
      say(re && reShown && clear(a) && !a.loaderInDom && onlyJs(a.classes), `${E} ${P} reload in the same tab: plays again`, `played ${re}, loader shown ${reShown}, ${ended(s2)}, ${how(s2)}, html class "${a.classes}"`);

      // 3. From the site's own pages.
      await page.goto(url('/legal/'), { waitUntil: 'load' });
      t0 = Date.now();
      let via;
      if (P === '/') {
        await page.locator('a[href="/"]').first().click();
        via = 'clicked a[href="/"] on /legal/';
      } else {
        await page.goto(url('/'), { waitUntil: 'load' });
        await waitEnd(page);
        t0 = Date.now();
        const link = page.locator('a[href="/brand/"], a[href="/brand"]').first();
        if (await link.count()) { await link.click(); via = 'clicked a link to /brand/ on /'; }
        else { await page.goto(url(P), { waitUntil: 'commit', referer: url('/') }); via = 'no link to /brand/ on /: navigated with a same-origin referer'; }
      }
      const inside = await waitPlayed(page, t0);
      await waitEnd(page);
      await sleep(50);
      a = await look(page);
      s2 = await story(page, t0);
      const ref = await page.evaluate(() => document.referrer);
      say(inside && a.path === P && clear(a) && onlyJs(a.classes), `${E} ${P} from the site's own pages: plays`, `${via}, referrer "${ref}", played ${inside}, ${ended(s2)}, ${how(s2)}, now at ${a.path}, html class "${a.classes}"`);
      await ctx.close();
    });

    // 4. Back and forward. The default contexts first; Chromium, whose Playwright build turns the
    // back-forward cache off, is also run with it on below.
    const backForward = async (tag, b) => {
      const { ctx, page } = await open({}, b);
      await page.goto(url('/legal/'), { waitUntil: 'load' });
      await page.goto(url(P), { waitUntil: 'load' });
      await waitEnd(page);
      await sleep(300);
      await page.goBack({ waitUntil: 'commit' });
      await page.waitForLoadState('load').catch(() => {});
      await sleep(300);
      for (const dir of ['forward', 'back']) {
        if (dir === 'back') {
          await page.goto(url('/legal/'), { waitUntil: 'load' });
          await sleep(300);
        }
        const t0 = Date.now();
        if (dir === 'forward') await page.goForward({ waitUntil: 'commit', timeout: 10000 });
        else await page.goBack({ waitUntil: 'commit', timeout: 10000 });
        const played = await waitPlayed(page, t0);
        await waitEnd(page);
        await sleep(50);
        const a = await look(page), s = await story(page, t0);
        say(played && a.path === P && clear(a) && !a.loaderInDom && onlyJs(a.classes), `${E}${tag} ${P} ${dir === 'forward' ? 'forward (goForward)' : 'back (goBack)'}: plays`,
          `event.persisted ${s.persisted}${s.persisted ? ' (back-forward cache restore)' : ''}, played ${played}, ${ended(s)}, ${how(s)}, at ${a.path}, html class "${a.classes}"`);
      }
      await ctx.close();
    };
    await run(`${P} back/forward`, () => backForward('', browser));

    // 4b. The back-forward-cache path itself, in every engine: a pageshow with persisted true, dispatched
    // by hand after the opening has ended (a headless engine may never restore from the cache itself).
    await run(`${P} pageshow persisted (synthetic)`, async () => {
      const { ctx, page, errors } = await open();
      await page.goto(url(P), { waitUntil: 'load' });
      await waitEnd(page);
      await sleep(300);
      const t0 = Date.now();
      await page.evaluate(() => {
        const ev = typeof PageTransitionEvent === 'function' ? new PageTransitionEvent('pageshow', { persisted: true }) : Object.assign(new Event('pageshow'), {});
        if (!ev.persisted) Object.defineProperty(ev, 'persisted', { value: true });
        dispatchEvent(ev);
      });
      const played = await waitPlayed(page, t0, 2000);
      const shown = await page.waitForFunction(() => document.getElementById('loader'), null, { timeout: 2000 }).then(() => true).catch(() => false);
      await waitEnd(page);
      await sleep(50);
      const a = await look(page), s = await story(page, t0);
      say(played && shown && clear(a) && !a.loaderInDom && onlyJs(a.classes) && errors.length === 0, `${E} ${P} pageshow with persisted true (dispatched by hand): plays again and ends clean`,
        `played ${played}, loader shown ${shown}, ${s.off === null ? 'never released' : `released ${s.off - (s.on ?? 0)} ms after it began`}, ${how(s)}${s.landed ? `, k off by ${s.landed.join(', ')} px` : ''}, html class "${a.classes}", ${errors.length} errors`);
      await ctx.close();
    });
  }

  if (engine === 'chromium') {
    let bf;
    try { bf = await chromium.launch({ headless: true, ignoreDefaultArgs: ['--disable-back-forward-cache'] }); } catch (e) { say(false, 'chromium (bfcache on): launch', e.message.split('\n')[0]); }
    if (bf) {
      for (const P of PAGES) {
        await run(`${P} back/forward (bfcache on)`, async () => {
          const { ctx, page } = await open({}, bf);
          await page.goto(url('/legal/'), { waitUntil: 'load' });
          await page.goto(url(P), { waitUntil: 'load' });
          await waitEnd(page);
          await sleep(300);
          await page.goto(url('/legal/'), { waitUntil: 'load' });
          await sleep(300);
          const t0 = Date.now();
          await page.goBack({ waitUntil: 'commit', timeout: 10000 });
          const played = await waitPlayed(page, t0);
          await waitEnd(page);
          await sleep(50);
          const a = await look(page), s = await story(page, t0);
          say(played && a.path === P && clear(a) && !a.loaderInDom && onlyJs(a.classes), `chromium (bfcache on) ${P} back (goBack): plays`,
            `event.persisted ${s.persisted}${s.persisted ? ' (back-forward cache restore)' : ''}, played ${played}, ${ended(s)}, ${how(s)}, html class "${a.classes}"`);
          await ctx.close();
        });
      }
      await bf.close();
    }
  }

  // 5. A chapter link.
  await run('/#joining', async () => {
    const { ctx, page } = await open();
    const t0 = Date.now();
    await page.goto(url('/#joining'), { waitUntil: 'commit' });
    const played = await waitPlayed(page, t0);
    await waitEnd(page);
    await page.waitForLoadState('load').catch(() => {});
    await sleep(600);
    const a = await look(page), s = await story(page, t0);
    // Where the jump should leave the chapter: its top at the root's scroll-padding-top plus its own
    // scroll-margin-top (the section's margin is negative by design, so its heading, not its top edge,
    // meets the nav).
    const at = await page.evaluate(() => {
      const j = document.getElementById('joining');
      if (!j) return null;
      const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0, margin = parseFloat(getComputedStyle(j).scrollMarginTop) || 0;
      return { top: Math.round(j.getBoundingClientRect().top), expected: Math.round(pad + margin), h2: Math.round(j.querySelector('h2')?.getBoundingClientRect().top ?? NaN) };
    });
    await shot(page, `${E}-home-joining-after`);
    const there = !!at && Math.abs(at.top - at.expected) <= 2;
    say(played && clear(a) && a.scrollY > 1000 && there, `${E} /#joining: plays, and after it ends the page is at the chapter`,
      `played ${played}, ${ended(s)}, ${how(s)}, scrollY ${a.scrollY}, #joining top ${at?.top} px (scroll-padding + scroll-margin puts it at ${at?.expected}), its h2 at ${at?.h2} px, html class "${a.classes}"`);
    await ctx.close();
  });

  // 6. Reload part way down the home page.
  await run('reload part way down', async () => {
    const { ctx, page } = await open();
    await page.goto(url('/'), { waitUntil: 'load' });
    await waitEnd(page);
    await page.evaluate(() => scrollTo(0, 2000));
    await sleep(400);
    const t0 = Date.now();
    await page.reload({ waitUntil: 'commit' });
    const played = await waitPlayed(page, t0);
    const startY = await page.evaluate(() => Math.round(scrollY)).catch(() => null);
    const done = await waitEnd(page, 9000);
    await sleep(100);
    const a = await look(page), s = await story(page, t0);
    await shot(page, `${E}-home-reload-down-after`);
    say(played && done && s.off !== null && s.off < 5900 && clear(a) && !a.loaderInDom && onlyJs(a.classes), `${E} / reload at ~2000 px: not stuck, html class back to 'js'`,
      `played ${played}, scrollY ${startY} as it began and ${a.scrollY} after, ${ended(s)}, ${how(s)}, html class "${a.classes}"`);
    await ctx.close();
  });

  // 7. Any key, click, wheel or touch ends it.
  for (const P of PAGES) {
    for (const [name, act, opts] of [
      ['wheel', (p) => p.mouse.wheel(0, 300), {}],
      ['key (Tab)', (p) => p.keyboard.press('Tab'), {}],
      ['click (pointerdown)', (p) => p.mouse.click(700, 500), {}],
      ['touch', (p) => p.touchscreen.tap(195, 420), { viewport: { width: 390, height: 844 }, hasTouch: true, ...(engine === 'firefox' ? {} : { isMobile: true }) }],
    ]) {
      await run(`${P} ${name}`, async () => {
        const { ctx, page } = await open(opts);
        await page.goto(url(P), { waitUntil: 'commit' });
        await page.waitForFunction(() => document.getElementById('loader'), null, { timeout: 5000 }).catch(() => {});
        await sleep(450);
        const before = await look(page);
        if (!before.loading) { say(false, `${E} ${P} ${name} ends it`, `the opening had already ended at ${before.t} ms`); await ctx.close(); return; }
        await act(page);
        const t0 = Date.now();
        await waitEnd(page, 3000);
        const took = Date.now() - t0;
        const s = await look(page);
        await sleep(P === '/' ? 1500 : 300);
        const settled = await look(page);
        const extra = name.startsWith('key') ? `, focus on ${settled.active}` : name === 'wheel' ? `, scrollY ${settled.scrollY}` : '';
        say(clear(s) && !s.loaderInDom && took < 400 && settled.path === P && (P !== '/' || settled.unfinished === 0), `${E} ${P} ${name} at ${before.t} ms ends it within 400 ms`,
          `page clear ${took} ms later, html class "${s.classes}", veil ${s.veil}, wordmark clip ${s.wordClip}${P === '/' ? `, hero ${settled.unfinished} unfinished` : ''}, still at ${settled.path}${extra}`);
        await ctx.close();
      });
    }
  }

  // 8. No opening with reduced motion or forced colours; without its script the head timer releases.
  for (const P of PAGES) {
    for (const [name, opts, query] of [
      ['reduced motion', { reducedMotion: 'reduce' }, '(prefers-reduced-motion: reduce)'],
      ['forced-colors: active', { forcedColors: 'active' }, '(forced-colors: active)'],
    ]) {
      await run(`${P} ${name}`, async () => {
        let o;
        try { o = await open(opts); } catch (e) { skip(`${E} ${P} ${name}`, `context refused the option: ${e.message.split('\n')[0]}`); return; }
        const { ctx, page } = o;
        await page.goto(url(P), { waitUntil: 'load' });
        await sleep(300);
        const matches = await page.evaluate((q) => matchMedia(q).matches, query);
        const a = await look(page), s = await story(page);
        const inPage = await page.evaluate(() => !!document.getElementById('loader'));
        if (!matches) skip(`${E} ${P} ${name}: no opening`, `the emulation did not take: matchMedia('${query}') is false; played ${s.played}`);
        else say(!s.played && !inPage && clear(a), `${E} ${P} ${name}: no opening`, `'loading' ever set ${s.played}, #loader in page ${inPage}, html class "${a.classes}", wordmark clip ${a.wordClip}`);
        await ctx.close();
      });
    }
    await run(`${P} script removed`, async () => {
      const { ctx, page } = await open();
      let removed = 0;
      await page.route((u) => new URL(u).pathname === P, async (route) => {
        const res = await route.fetch();
        const html = (await res.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, (m) => (/loader-template/.test(m) ? (removed++, '') : m));
        await route.fulfill({ response: res, body: html });
      });
      await page.goto(url(P), { waitUntil: 'load' });
      await page.waitForFunction(() => performance.now() > 4800, null, { timeout: 8000, polling: 100 });
      const held = await look(page);
      await page.waitForFunction(() => !document.documentElement.classList.contains('loading'), null, { timeout: 4000 }).catch(() => {});
      await sleep(700); // the veil's fade
      const freed = await look(page), s = await story(page);
      say(removed === 1 && held.loading && held.veil === 1 && s.off !== null && s.off <= 6500 && freed.veil === 0 && freed.wordClip === 'none' && !freed.loading,
        `${E} ${P} the opening's script removed: covered, then released by 6.5 s`,
        `${removed} script removed, at ${held.t} ms loading ${held.loading} veil ${held.veil}; ${ended(s)}; after: veil ${freed.veil}, wordmark clip ${freed.wordClip}, html class "${freed.classes}"`);
      await ctx.close();
    });
  }

  // 10. /legal/ and the 404 have no opening.
  await run('no opening pages', async () => {
    const { ctx, page } = await open();
    for (const p of ['/legal/', '/404.html', '/no-such-page']) {
      const res = await page.goto(url(p), { waitUntil: 'load' });
      await sleep(400);
      const s = await story(page), a = await look(page);
      const parts = await page.evaluate(() => ({ loader: !!document.getElementById('loader'), template: !!document.getElementById('loader-template'), fn: typeof window.__kOpening, title: document.title }));
      say(!s.played && !parts.loader && !parts.template && parts.fn === 'undefined' && clear(a), `${E} ${p}: no opening`,
        `status ${res?.status()}, "${parts.title}", 'loading' ever set ${s.played}, #loader ${parts.loader}, template ${parts.template}, __kOpening ${parts.fn}`);
    }
    await ctx.close();
  });

  // 11. The k lands on the wordmark's own k.
  for (const P of PAGES) {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      await run(`${P} landing ${w}x${h}`, async () => {
        const { ctx, page, errors } = await open({ viewport: { width: w, height: h } });
        await page.goto(url(P), { waitUntil: 'commit' });
        await waitPlayed(page, 0);
        await waitEnd(page);
        await sleep(100);
        const s = await story(page), a = await look(page);
        const sideways = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        const ok = s.landed && s.landed.every((v) => Math.abs(v) <= LAND_TOLERANCE);
        say(!!ok && clear(a) && errors.length === 0, `${E} ${P} ${w}x${h}: the k lands on the wordmark's k`,
          s.landed ? `off by ${s.landed.join(', ')} px (x, y, w, h), ${ended(s)}, sideways scroll ${sideways}, ${errors.length} errors` : `no landing measured: ${how(s)}, ${ended(s)}`);
        await ctx.close();
      });
    }
  }

  await browser.close();
}

console.log(failed ? `${failed} check(s) failed` : 'all opening checks pass');
process.exit(failed ? 1 : 0);
