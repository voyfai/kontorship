// How Brand's pieces arrive as the reader scrolls (Proof B rulings, 9 Dec 2026: the entrance, once
// and mast assertions live here, beside check-brand.mjs). Run against a served production build:
// node scripts/check-brand-arrival.mjs http://127.0.0.1:4792/brand/ .shots/brand-posts
// About five minutes in both engines. ONLY and ENGINES run a part on its own (see the foot).
//
// What it holds: each chapter's movements, beat by beat, in reading order and never drawn at rest
// before they move (the live page's, back on 10 Dec 2026 in place of the card tip-up); the Logo
// chapter finished after every kind of jump; the receipt lamp; the trading posts and the conference
// aperture; Brand's G8 after every kind of jump to every chapter; the once rule across all the Proof
// B arrivals together; the mast's links and its current link; the finished page with
// reduced motion, forced colours and no JavaScript, at 1440 and 320; and the Colours reel's lit still
// standing at rest 150 ms after a link to Colours (reduced motion, forced colours, a 3g connection).
//
// The owner's rule for every arrival (design-review, Founder's brand page): "Lead with the chapter
// title, bring in its example and leave the caption time to be read. ... Show the finished state
// immediately on direct links, fast scrolls, keyboard focus and with reduced motion." DESIGN.md's
// build gate adds: nothing in view may still be hidden 150 ms after a jump.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { chromium, webkit } from 'playwright';

const url = process.argv[2] || 'http://127.0.0.1:4400/brand/';
const out = resolve(process.argv[3] || '.shots/brand-posts');
await mkdir(out, { recursive: true });
const report = [];

async function open(browser, { width = 1440, height = 900, hash = '', init, ...options } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 500, ...options });
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url + hash);
  await page.waitForFunction(() => !document.documentElement.classList.contains('loading'), null, { timeout: 10000 });
  return { context, page, errors };
}

// ---- The chapters' movements (owner, 10 Dec 2026: "i liked more the old version with animations")
// The live page's beats are back in every Proof B chapter in place of the card tip-up: a heading rises
// 10 px (folio-heading, 1,120 ms) with its lead one stagger behind (folio-note, 480 ms), an example
// settles 10 px (folio-proof, 1,120 ms), a caption 5 px (folio-note), and the second of a
// side-by-side pair waits one stagger (120 ms) on desktop. The arrow between the loose initial and
// the k-square draws (draw-impression, 480 ms, a stagger into card 1's settle), and the receipt's
// lamp lights 480 ms into the receipt's settle, over 480 ms. Retired with the tip-up by the same
// decision: the tip's names, delays and durations (card-tip 800 ms and card-show 250 ms, 150 ms then
// 70 ms a card, the lamp at 630 ms), its perspective (1500px) and its turn about the card's foot.
// Kept from the tip checks, re-pointed to the beats: nothing is seen finished in view and then put
// back to move (the 9 Dec blink, now with an 8 % line for every beat), each chapter moves once, and a
// link, a mast link, a fast scroll and keyboard focus leave it finished 150 ms later.

// Every beat in a chapter as the reader sees it, with the Logo arrow and the heads' own children.
const PARTS = '[data-brand-beat], [data-brand-beat="intro"] > *, .impression-arrow';
const chapterState = (page, chapter) => page.locator(chapter).evaluate((section, parts) => ({
  arrived: section.querySelectorAll('.brand-arrived').length,
  pieces: [...section.querySelectorAll(parts)].map(el => {
    const style = getComputedStyle(el);
    return { opacity: style.opacity, translate: style.translate, clip: style.clipPath, animations: el.getAnimations().length };
  }),
}), PARTS);
const standing = state => !state.arrived && state.pieces.every(piece =>
  piece.opacity === '1' && piece.translate === 'none' && piece.clip === 'none' && piece.animations === 0);

// The beats' own keyframes, by name; anything else a beat's subtree plays (the cloth, a control's
// transition) is not a beat.
const BEATS = ['folio-heading', 'folio-proof', 'folio-note', 'draw-impression', 'receipt-lamp'];

// Read down a chapter at `speed` px a frame from `below` px under the window until every beat in it
// has arrived (or `frames` frames). Per beat, in document order: when it arrived and started, its
// keyframes as name@delay/duration (a child's in brackets), its rest box, and whether it was ever
// drawn in view at rest before it arrived and was then put back to move (a blink).
const readChapter = (page, chapter, { speed = 24, below = 300, frames = 400 } = {}) => page.evaluate(([chapter, speed, below, frames, names]) => new Promise(done => {
  const section = document.querySelector(chapter);
  const beats = [...section.querySelectorAll('[data-brand-beat]')];
  // The jump there is a fast scroll to the arrival script, which then skips for 160 ms: start reading
  // 400 ms later, as a reader who has stopped there would.
  scrollTo(0, beats[0].getBoundingClientRect().top + scrollY - innerHeight - below);
  const rest = beats.map(beat => { const r = beat.getBoundingClientRect(); return { top: r.top + scrollY, left: r.left }; });
  const seen = beats.map(() => ({ atRest: false, blink: false, arrived: null }));
  const atRest = beat => !beat.classList.contains('brand-arrived') && !beat.getAnimations({ subtree: true }).some(a => names.includes(a.animationName));
  const watch = new MutationObserver(records => { for (const { target } of records) {
    const i = beats.indexOf(target);
    if (i < 0 || !target.classList.contains('brand-arrived') || seen[i].arrived) continue;
    const animations = target.getAnimations({ subtree: true }).filter(a => names.includes(a.animationName));
    const own = animations.find(a => a.effect.target === target) ?? animations[0];
    seen[i].arrived = { at: performance.now(), start: performance.now() + (own ? own.effect.getTiming().delay : 0),
      top: Math.round(target.getBoundingClientRect().top - innerHeight),
      keyframes: animations.map(a => `${a.animationName}@${Math.round(a.effect.getTiming().delay)}/${a.effect.getTiming().duration}`
        + (a.effect.target === target ? '' : a.effect.pseudoElement ? `(${a.effect.pseudoElement})` : `(${a.effect.target.tagName.toLowerCase()})`)) };
  } });
  watch.observe(section, { subtree: true, attributes: true, attributeFilter: ['class'] });
  let frame = 0;
  const step = () => {
    // Scroll first, then read, so the reading is what this frame draws: the observer's report of the
    // step only comes in a task after it is drawn (the meeting check's rule). Read the other way, the
    // live page's 12 px line showed no blink; read this way, 6 of its 23 beats and the trading posts
    // were drawn finished for a frame first at 1440 (moves-back probe, 10 Dec 2026).
    if (frame) scrollBy(0, speed);
    beats.forEach((beat, i) => {
      const r = beat.getBoundingClientRect();
      if (!(r.height > 0 && r.top < innerHeight && r.bottom > 0 && r.right > 0 && r.left < innerWidth)) return;
      if (!seen[i].arrived && atRest(beat)) seen[i].atRest = true;
      else if (seen[i].arrived && seen[i].atRest) seen[i].blink = true;
    });
    if (seen.every(s => s.arrived) || ++frame >= frames) {
      watch.disconnect();
      return done(beats.map((beat, i) => ({ beat: beat.dataset.brandBeat + (beat.hasAttribute('data-brand-follow') ? '+follow' : '')
        + ':' + ((beat.className?.baseVal ?? beat.className) || beat.tagName.toLowerCase()).split(' ')[0], ...rest[i], ...seen[i] })));
    }
    requestAnimationFrame(step);
  };
  setTimeout(() => requestAnimationFrame(step), 400);
}), [chapter, speed, below, frames, BEATS]);

// What each Proof B chapter plays at 1440, beat by beat in document order (8833059's beats on today's
// layout; brand.css, the beats). Phones (760 px and below) drop the follow stagger: there the pairs
// stack and each beat comes in as it is reached.
const MOVES = {
  '#identity': [
    ['intro', ['folio-heading@0/1120(h2)', 'folio-note@120/480(p)']],
    ['proof', ['folio-proof@0/1120', 'draw-impression@120/480(svg)']],
    ['proof+follow', ['folio-proof@120/1120']]],
  '#colours': [
    ['intro', ['folio-heading@0/1120(h2)', 'folio-note@120/480(p)']],
    ['proof', ['folio-proof@0/1120', 'receipt-lamp@480/480(::before)']],
    ['note', ['folio-note@0/480']],
    ['proof+follow', ['folio-proof@120/1120']],
    ['note+follow', ['folio-note@120/480']]],
  '#typefaces': [
    ['intro', ['folio-heading@0/1120(h2)', 'folio-note@120/480(p)']],
    ['proof', ['folio-proof@0/1120']],
    ['note', ['folio-note@0/480']],
    ['proof+follow', ['folio-proof@120/1120']],
    ['note+follow', ['folio-note@120/480']]],
  '#marks': [
    ['intro', ['folio-heading@0/1120(h2)', 'folio-note@120/480(p)']],
    ['proof+follow', ['folio-proof@120/1120']]],
  '#membership': [
    ['heading', ['folio-heading@0/1120']],
    ['proof', ['folio-proof@0/1120']],
    ['proof+follow', ['folio-proof@120/1120']]],
  '#history': [
    ['heading', ['folio-heading@0/1120']],
    ['note', ['folio-note@0/480']],
    ['proof+follow', ['folio-proof@120/1120']]],
  '#member-meeting': [
    ['intro', ['folio-heading@0/1120(h2)', 'folio-note@120/480(p)']],
    ['note', ['folio-note@0/480']]],
};
// Each caption's own example, by beat index: the caption starts no earlier than it.
const CAPTIONS = { '#colours': [[2, 1], [4, 3]], '#typefaces': [[2, 1], [4, 3]] };

// Every Proof B chapter, read down at 24 px a frame (under the arrival script's fast-scroll skip of a
// screen per 420 ms) at 1440 and on a 390 px phone, and on a slow trackpad at 5 at 1440, in each
// engine. The
// owner's order (design-review, Founder's brand page): "Lead with the chapter title, bring in its
// example and leave the caption time to be read" and "settle once", checked on the first frame each
// beat is in view: nothing is drawn at rest and then put back to move in.
async function checkChapterMoves(browser, engine) {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    for (const [chapter, expected] of Object.entries(MOVES)) {
      for (const speed of width > 760 ? [24, 5] : [24]) {
        const { context, page, errors } = await open(browser, { width, height });
        await page.waitForTimeout(300);
        const who = `${engine} ${width} ${chapter} at ${speed} px a frame`;
        const beats = await readChapter(page, chapter, { speed, frames: speed === 24 ? 400 : 1200 });
        assert.deepEqual(beats.map(b => b.beat.split(':')[0]), expected.map(([beat]) => beat), `${who}: the chapter's beats`);
        for (const [i, b] of beats.entries()) {
          assert.ok(b.arrived, `${who}: ${b.beat} settles at reading speed`);
          assert.equal(b.blink, false, `${who}: ${b.beat} was drawn at rest in view, then put back to move`);
          // The beat starts before any of it is drawn: its line is 8 % of a screen below the window.
          assert.ok(b.arrived.top > 0, `${who}: ${b.beat} starts in view (${b.arrived.top} px)`);
          // On phones a follow beat has no stagger; an intro's lead keeps its own.
          const follows = expected[i][0].endsWith('+follow') && width <= 760;
          const keyframes = follows ? expected[i][1].map(k => k.replace(/^folio-(proof|note)@120\//, 'folio-$1@0/')) : expected[i][1];
          assert.deepEqual(b.arrived.keyframes, keyframes, `${who}: ${b.beat}'s movement`);
        }
        // The title leads: no example or caption starts before the chapter's heading.
        const heading = beats[0].arrived.start;
        assert.ok(beats.every(b => b.arrived.start >= heading - 1), `${who}: the heading leads (${beats.map(b => Math.round(b.arrived.start - heading))})`);
        for (const [caption, example] of CAPTIONS[chapter] ?? [])
          assert.ok(beats[caption].arrived.start >= beats[example].arrived.start - 1, `${who}: ${beats[caption].beat} starts before its example`);
        // Once: back above the chapter and down through it again, and nothing in it plays.
        if (speed === 24) {
          await page.waitForTimeout(1400);
          assert.ok(standing(await chapterState(page, chapter)), `${who}: the chapter rests finished once it has settled`);
          const again = await readChapter(page, chapter, { speed: 24, below: 600, frames: 160 });
          assert.ok(again.every(b => !b.arrived), `${who}: a beat settled a second time (${again.filter(b => b.arrived).map(b => b.beat)})`);
        }
        assert.deepEqual(errors, [], `${who}: page errors`);
        report.push({ engine, width, chapter, speed, moves: beats.map(b => `${b.beat} ${b.arrived.keyframes.join(' ')}`) });
        await context.close();
      }
    }
  }
}

// The Logo chapter finished at once: a link to the chapter from outside (on a desktop and on a touch
// phone, where the row is the sideways scroller), a chapter link in the mast, a fast scroll, and focus
// entering the row from the keyboard (on a 390 px phone, where the row scrolls and is a stop: focus
// on the row finishes the beats inside it, brand-arrival.ts). Then reduced motion and forced colours,
// where nothing starts. Re-pointed from checkLogoTip's jumps and modes, values unchanged.
async function checkLogoFinished(browser, engine) {
  const chapter = '#identity', row = '#identity .card-row';
  const jumps = {
    'a link to #identity': async () => open(browser, { hash: '#identity' }),
    'a link to #identity on a 390 px phone': async () => open(browser, { width: 390, height: 844, hash: '#identity' }),
    'the mast\'s chapter link': async () => {
      const opened = await open(browser);
      await opened.page.waitForTimeout(300);
      await opened.page.locator('.folio-mast nav a[href="#identity"]').click();
      return opened;
    },
    'a fast scroll': async () => {
      const opened = await open(browser);
      await opened.page.evaluate(selector => scrollTo(0, document.querySelector(selector).getBoundingClientRect().top + scrollY - innerHeight - 400), row);
      await opened.page.waitForTimeout(400);
      await opened.page.evaluate(() => new Promise(done => { let frame = 0; const step = () => { scrollBy(0, 120); if (++frame >= 6) return done(); requestAnimationFrame(step); }; requestAnimationFrame(step); }));
      return opened;
    },
    'keyboard focus': async () => {
      const opened = await open(browser, { width: 390, height: 844 });
      await opened.page.waitForTimeout(300);
      await opened.page.evaluate(() => { const lead = document.querySelector('#identity .lead'); lead.tabIndex = -1; lead.focus(); });
      await opened.page.keyboard.press('Tab');
      assert.ok(await opened.page.locator(row).evaluate(element => element === document.activeElement), `${engine}: Tab from the lead reaches the Logo row`);
      return opened;
    },
  };
  for (const [how, go] of Object.entries(jumps)) {
    const { context, page } = await go();
    await page.waitForTimeout(150);
    const state = await chapterState(page, chapter);
    assert.ok(standing(state), `${engine}: the Logo chapter is not finished 150 ms after ${how}: ${JSON.stringify(state)}`);
    await page.waitForTimeout(1100);
    assert.ok(standing(await chapterState(page, chapter)), `${engine}: the Logo chapter moved after ${how}`);
    report.push({ engine, arrival: `Logo chapter after ${how}`, finished: true });
    await context.close();
  }
  for (const [mode, options] of [['reduced motion', { reducedMotion: 'reduce' }], ['forced colours', { forcedColors: 'active' }]]) {
    if (mode === 'forced colours' && engine === 'webkit') continue;
    const { context, page } = await open(browser, options);
    await page.waitForTimeout(300);
    const beats = await readChapter(page, chapter, { speed: 24, below: 200, frames: 80 });
    assert.ok(beats.every(b => !b.arrived), `${engine}: the Logo chapter moved with ${mode}`);
    assert.ok(standing(await chapterState(page, chapter)), `${engine}: the Logo chapter is finished with ${mode}`);
    report.push({ engine, arrival: `Logo chapter with ${mode}`, finished: true });
    await context.close();
  }
}

// The receipt lamp at rest: amber once the Colours beats have settled, and amber with reduced motion,
// where nothing in the chapter plays. Re-pointed from checkColoursTip, values unchanged.
async function checkColoursLamp(browser, engine) {
  {
    const { context, page, errors } = await open(browser);
    await page.waitForTimeout(300);
    await readChapter(page, '#colours');
    await page.waitForTimeout(1400);
    assert.equal(await page.locator('#colours .brand-arrived').count(), 0);
    assert.equal(await page.locator('.receipt-history li:last-child').evaluate(li => getComputedStyle(li, '::before').backgroundColor), 'rgb(236, 159, 24)');
    assert.deepEqual(errors, [], `${engine} Colours lamp: page errors`);
    report.push({ engine, arrival: 'Colours lamp after the settle', lamp: 480 });
    await context.close();
  }
  {
    const { context, page } = await open(browser, { reducedMotion: 'reduce' });
    await page.locator('#colours .colour-row').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    const state = await page.locator('#colours .colour-row').evaluate(element => ({ arrived: element.querySelectorAll('.brand-arrived').length, animations: element.getAnimations({ subtree: true }).length,
      lamp: getComputedStyle(element.querySelector('.receipt-history li:last-child'), '::before').backgroundColor }));
    assert.deepEqual(state, { arrived: 0, animations: 0, lamp: 'rgb(236, 159, 24)' }, `${engine}: the Colours row with reduced motion`);
    report.push({ engine, arrival: 'Colours row with reduced motion', finished: true });
    await context.close();
  }
}

// The trading-post settle the owner named (design-review: "Let the enlarged trading-post marks ...
// settle once"), unchanged by the movements' return: the four contours step 4 px into register over
// 480 ms when the drawing arrives at reading speed, and show finished at once on a direct link to
// #marks and with reduced motion. Type and Marks are no longer static (owner, 10 Dec 2026: "i liked
// more the old version with animations"), so what else plays there while the posts settle may only
// be the chapters' beats (checkChapterMoves times them); "nothing else moves" was decision 1's.
async function checkPostsSettle(browser, engine) {
  const posts = '#marks [data-brand-arrival="posts"]';
  {
    const { context, page, errors } = await open(browser);
    await page.evaluate(selector => scrollTo(0, document.querySelector(selector).getBoundingClientRect().top + scrollY - innerHeight - 300), posts);
    await page.waitForTimeout(400);
    const seen = await page.evaluate(selector => new Promise(done => {
      const drawing = document.querySelector(selector);
      const still = document.querySelectorAll(':is(#typefaces, #marks) :not(.post-registration path)');
      const beats = ['folio-heading', 'folio-proof', 'folio-note'];
      let frame = 0;
      const step = () => {
        const settle = [...drawing.querySelectorAll('.post-registration path')].flatMap(path => path.getAnimations()).map(animation => ({
          name: animation.animationName, duration: animation.effect.getTiming().duration }));
        if (settle.length) return done({ settle, others: [...still].filter(element => element.getAnimations().some(a => !beats.includes(a.animationName))).length });
        if (++frame >= 120) return done(null);
        scrollBy(0, 24); requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }), posts);
    assert.ok(seen, `${engine}: the trading posts settle at reading speed`);
    assert.deepEqual(seen.settle.map(animation => [animation.name, animation.duration]), Array(4).fill(['register-post', 480]));
    assert.equal(seen.others, 0, `${engine}: nothing but the posts and the beats moves in Type or Marks`);
    assert.deepEqual(errors, [], `${engine} posts settle: page errors`);
    report.push({ engine, arrival: 'trading posts settle at reading speed', duration: 480 });
    await context.close();
  }
  for (const options of [{ hash: '#marks' }, { reducedMotion: 'reduce' }]) {
    const { context, page } = await open(browser, options);
    if (!options.hash) await page.locator(posts).scrollIntoViewIfNeeded();
    await page.waitForTimeout(150);
    const playing = await page.locator(posts).evaluate(element => element.getAnimations({ subtree: true }).length);
    assert.equal(playing, 0, `${engine}: the trading posts are finished ${options.hash ? 'on a link to #marks' : 'with reduced motion'}`);
    report.push({ engine, arrival: options.hash ? 'trading posts on #marks' : 'trading posts with reduced motion', finished: true });
    await context.close();
  }
}

// The conference aperture the owner named (design-review: "Let the enlarged trading-post marks,
// conference aperture and print pieces settle once"). The meeting's heading, lead and caption beats
// are back (owner, 10 Dec 2026: "i liked more the old version with animations"; checkChapterMoves),
// so beside the aperture only those may play. At reading speed the frame opens from a 16 % inset at the top over
// 1,120 ms, 120 ms after the photograph arrives, and its inset keeps the card radius all the way
// (brand-case.css section 10: without `round` the top corners were square while it opened, then
// snapped round). It plays once, and is open at once on a link to #member-meeting and with reduced
// motion. Read on from the Name chapter, the mast still names Name. Retired by decision 10 (owner,
// 9 Dec 2026: Brand keeps its 16 px corners): the same pass under ?corners=square, with no round.
async function checkMeetingAperture(browser, engine) {
  const visual = '#member-meeting .meeting-visual';
  // Two passes, each from about 300 px below the window. The observer reports a crossing of its line
  // 12 px below the window only after the frame that crossed it is drawn, so the photograph is drawn
  // in view before its arrival whenever one scroll step takes it from beyond that line into the
  // window: then only the arm keeps it closed (QA motion pass, 9 Dec 2026). From 300 px at 24 px a
  // frame it stepped from exactly 12 px below to 12 px inside, onto the line, so both engines started
  // the aperture first and the pass held with the arm taken off; from 308 px the step is from 20 px
  // below to 4 px inside. Then a slow trackpad, 5 px a frame (round 3, 10 Dec 2026).
  for (const [speed, below] of [[24, 308], [5, 300]]) {
    const { context, page, errors } = await open(browser);
    await page.evaluate(([selector, below]) => scrollTo(0, document.querySelector(selector).getBoundingClientRect().top + scrollY - innerHeight - below), [visual, below]);
    await page.waitForTimeout(400);
    // Read every frame from there, through the aperture's start, until it has opened for 300 ms with
    // the photograph in view.
    const seen = await page.evaluate(([selector, speed]) => new Promise(done => {
      const frame = document.querySelector(selector);
      const photo = frame.querySelector('.meeting-photo');
      const still = document.querySelectorAll('#member-meeting *');
      const beats = ['folio-heading', 'folio-note'];
      let step = 0;
      const frames = [];
      let found = null;
      // What the reader sees on a frame: the arm closes the picture, the keyframes close the frame.
      const drawn = () => {
        const shut = el => { const s = getComputedStyle(el); return s.clipPath !== 'none' || +s.opacity < 1 ? [s.clipPath, s.opacity] : null; };
        return shut(frame) ?? shut(photo) ?? ['none', '1'];
      };
      // Each frame scrolls first and is read after, so the reading is what this frame draws: the
      // observer's report of the step only comes in a task after it is drawn.
      const read = now => {
        if (step) scrollBy(0, speed);
        const [aperture] = frame.getAnimations();
        const timing = aperture?.effect.getTiming();
        const [clip, opacity] = drawn();
        frames.push({ now, inView: frame.getBoundingClientRect().top < innerHeight, started: !!aperture,
          opening: !!aperture && aperture.currentTime >= timing.delay, clip, opacity });
        if (aperture && !found) {
          found = { name: aperture.animationName, delay: timing.delay, duration: timing.duration,
            current: document.querySelector('.folio-mast a[aria-current="location"]')?.getAttribute('href') ?? null,
            others: [...still].filter(element => element !== frame && element.getAnimations().some(a => !beats.includes(a.animationName))).length };
        }
        const shown = frames.filter(f => f.inView && f.opening);
        if (found && shown.length && now - shown[0].now >= 300) {
          // The keyframes themselves, seeked: closed at the start, and rounded all the way.
          aperture.pause();
          found.clips = [timing.delay, timing.delay + 180, timing.delay + 480].map(time => { aperture.currentTime = time; return getComputedStyle(frame).clipPath; });
          aperture.play();
          return done({ ...found, frames });
        }
        if (++step >= 240) return done(found && { ...found, frames });
        requestAnimationFrame(read);
      };
      requestAnimationFrame(read);
    }), [visual, speed]);
    const who = `${engine} at ${speed} px a frame`;
    assert.ok(seen, `${who}: the conference aperture opens on the way down`);
    assert.deepEqual([seen.name, seen.delay, seen.duration], ['open-aperture', 120, 1120], `${who}: the aperture's timing`);
    assert.equal(seen.clips?.[0], 'inset(16% 0px 0px round 16px)', `${who}: the aperture starts from a 16 % inset`);
    // The owner's rule: the photograph never shows at full strength before its aperture opens (QA
    // motion pass, 9 Dec 2026: the first frame in view showed it open at full ink, the next one
    // closed). It is armed below the window (brand-arrival.ts), so every frame drawn in view before
    // the aperture starts, and through its 120 ms wait, is the closed state; then the inset only opens.
    // Where the aperture starts against the photograph's entry is not the rule: with the 12 px line it
    // can start before the photograph is drawn in view (17 to 33 ms before, at 5 px a frame, both
    // engines) or a frame after (the 24 px pass). The old assertion here wanted a frame in view before
    // the start and read each frame before its scroll step, so it never saw the frame the step drew;
    // the arm moved to the picture made Chromium's observer report on time, and it failed Chromium for
    // starting first (round 3, 10 Dec 2026). What stays from it: the start is not late, within 300 ms
    // of the photograph entering.
    const log = seen.frames.filter(f => f.inView).map(f => `${f.started ? (f.opening ? 'opening' : 'waiting') : 'armed'} ${f.clip} at ${f.opacity}`).join(' | ');
    const entered = seen.frames.find(f => f.inView);
    const started = seen.frames.find(f => f.started);
    assert.ok(entered && started && started.now - entered.now <= 300, `${who}: the aperture starts within 300 ms of the photograph entering (${started && entered ? Math.round(started.now - entered.now) : '-'} ms)`);
    const closed = seen.frames.filter(f => f.inView && !f.opening);
    assert.ok(closed.length, `${who}: the photograph is drawn closed in view before its aperture opens (${log})`);
    for (const [index, f] of closed.entries())
      assert.equal(`${f.clip} at ${f.opacity}`, 'inset(16% 0px 0px round 16px) at 0.72', `${who}: the photograph is closed on frame ${index} in view (${log})`);
    const insets = seen.frames.filter(f => f.inView && f.opening).map(f => f.clip === 'none' ? 0 : parseFloat(f.clip.match(/^inset\(([\d.]+)%/)?.[1] ?? '0'));
    assert.ok(insets.every((inset, i) => !i || inset <= insets[i - 1] + 1e-6), `${who}: the aperture only opens (${log})`);
    for (const clip of seen.clips) assert.ok(clip.endsWith('round 16px)'), `${who}: the aperture keeps the photograph's corners while it opens (${clip})`);
    assert.equal(seen.others, 0, `${who}: nothing but the aperture and the beats moves in the meeting`);
    assert.equal(seen.current, '#history', `${who}: the mast keeps Name current at the meeting`);
    await page.waitForFunction(selector => !document.querySelector(selector).getAnimations().length, visual, { timeout: 3000 });
    if (speed !== 24) { assert.deepEqual(errors, [], `${who} meeting aperture: page errors`); await context.close(); continue; }
    // Once: back up past it and down again at reading speed, and nothing plays.
    const replays = await page.evaluate(selector => new Promise(done => {
      const frame = document.querySelector(selector);
      let step = 0, played = 0;
      const read = () => {
        played += frame.getAnimations().length;
        if (++step > 80) return done(played);
        scrollBy(0, step <= 40 ? -24 : 24); requestAnimationFrame(read);
      };
      requestAnimationFrame(read);
    }), visual);
    assert.equal(replays, 0, `${who}: the aperture plays once`);
    assert.deepEqual(errors, [], `${who} meeting aperture: page errors`);
    report.push({ engine, arrival: 'conference aperture at reading speed', delay: 120, duration: 1120 });
    await context.close();
  }
  for (const options of [{ hash: '#member-meeting' }, { reducedMotion: 'reduce' }]) {
    const { context, page } = await open(browser, options);
    if (!options.hash) await page.locator(visual).scrollIntoViewIfNeeded();
    await page.waitForTimeout(150);
    // The frame and its picture both: the arm closes the picture (brand-case.css section 10).
    const state = await page.locator(visual).evaluate(frame => [frame.getAnimations().length,
      ...[frame, frame.querySelector('.meeting-photo')].flatMap(el => [getComputedStyle(el).clipPath, getComputedStyle(el).opacity])]);
    assert.deepEqual(state, [0, 'none', '1', 'none', '1'], `${engine}: the conference photograph is open ${options.hash ? 'on a link to #member-meeting' : 'with reduced motion'}`);
    report.push({ engine, arrival: options.hash ? 'conference aperture on #member-meeting' : 'conference aperture with reduced motion', finished: true });
    await context.close();
  }
}

// ---- Brand's G8, the once rule, the mast and the reading modes (Proof B contract, 9 Dec 2026) ----

// Every arrival Brand still has, by keyframes name: the chapters' beats (back on 10 Dec 2026 in
// place of the card tip-up, whose card-tip and card-show are retired with it), the Logo arrow, the
// trading-post settle, the conference aperture, the receipt lamp, and the print pieces. The reel and
// the ink fill are scroll timelines, not arrivals.
const ARRIVALS = ['draw-impression', 'register-post', 'open-aperture', 'receipt-lamp',
  'folio-heading', 'folio-proof', 'folio-note', 'register-stock'];
// The pieces an arrival could leave hidden, and the chapters a reader can jump to. The cards and their
// captions are beats themselves now, or inside one.
const PIECES = '.card-face, .colour-card > figcaption, .impression-arrow, '
  + '[data-brand-arrival], [data-brand-beat], [data-brand-beat="intro"] > *, .post-registration path, .meeting-visual, .meeting-visual > .meeting-photo';
const CHAPTERS = ['identity', 'colours', 'typefaces', 'marks', 'membership', 'history', 'member-meeting', 'reference', 'founding'];
// Today's mast (Proof A; plan section 8): eight links, in page order, in the bar and the phone menu.
const MAST = [['Logo', '#identity'], ['Colours', '#colours'], ['Type', '#typefaces'], ['Marks', '#marks'],
  ['Booking', '#membership'], ['Name', '#history'], ['Design reference', '#reference'], ['Founding seats', '#founding']];
const headingOf = id => id === 'reference' ? '#reference > summary' : `#${id === 'member-meeting' ? 'meeting' : id}-title`;

// DESIGN.md's build gate G8, on Brand: what a reader can see is never still on its way in. In view
// means any part of the box inside the window. Anything listed is a defect: an arrival running (in
// its delay too, where `backwards` holds it hidden), an entrance made as a CSS transition (opacity,
// a move, a turn, a scale or a clip) still running, a row or beat still marked arrived, or a piece
// standing below full ink. Two transitions are not entrances: the mast stepping aside or back, and
// the cover's rise with the opening's paper, allowed only while at most RISE_EDGE px of it are in
// the window (after /brand/#identity at 1024 its last 6 px still show; contract review, 9 Dec 2026).
// The reel's pictures cross-fade over a complete still; their rest state is reelAtRest's.
const RISE_EDGE = 8;
const stillArriving = page => page.evaluate(([names, pieces, riseEdge]) => {
  const inView = el => { const r = el.getBoundingClientRect();
    return r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  const shown = el => { const r = el.getBoundingClientRect(); return Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); };
  const name = el => el.id || el.dataset.brandArrival || el.dataset.brandBeat || el.className?.baseVal || el.className || el.tagName;
  const moves = /^(opacity|transform|translate|rotate|scale|clip-path)$/;
  const found = [];
  for (const animation of document.getAnimations()) {
    const target = animation.effect?.target;
    if (!target || !inView(target)) continue;
    if (names.includes(animation.animationName))
      found.push(`${name(target)}: ${animation.animationName} at ${Math.round(animation.currentTime)} ms`);
    else if (animation.transitionProperty && moves.test(animation.transitionProperty) && animation.playState === 'running'
      && !target.closest('.folio-mast, .pic') && !(target.matches('[data-rise]') && shown(target) <= riseEdge))
      found.push(`${name(target)}: ${animation.transitionProperty} transition at ${Math.round(animation.currentTime)} ms`);
  }
  for (const el of document.querySelectorAll('.brand-arrived')) if (inView(el)) found.push(`${name(el)}: arrived`);
  for (const el of document.querySelectorAll(pieces))
    if (inView(el) && el.checkVisibility() && +getComputedStyle(el).opacity < .99) found.push(`${name(el)}: opacity ${getComputedStyle(el).opacity}`);
  return found;
}, [ARRIVALS, PIECES, RISE_EDGE]);

// A mast link is only clickable while the mast is in view: it steps aside on the way down (mast.ts),
// so show it the way a reader does, with a small move up.
async function revealMast(page) {
  if (await page.locator('.folio-mast').getAttribute('data-hidden') === null) return;
  await page.evaluate(() => scrollBy(0, -2));
  await page.waitForFunction(() => !document.querySelector('.folio-mast').hasAttribute('data-hidden'), null, { timeout: 2000 });
}

async function followChapterLink(page, phone, id) {
  await revealMast(page);
  if (phone) {
    await page.locator('.folio-contents summary').tap();
    await page.locator(`.folio-contents a[href="#${id}"]`).tap();
  } else await page.locator(`.folio-mast nav a[href="#${id}"]`).click();
}

const currentLinks = page => page.evaluate(() =>
  [...new Set([...document.querySelectorAll('.folio-mast a[aria-current="location"]')].map(link => link.getAttribute('href')))]);

// The Colours reel at rest (reduced motion, forced colours, Save-Data, a connection slower than 4g):
// 150 ms after landing on /brand/#colours, the window is marked at rest and its lit still stands at
// full ink with nothing playing. The lit still used to fade in over 2.4 s here, on base.css's home
// light-up, and the G8 check could not see it (contract review, 9 Dec 2026). Re-pointed to the K11
// still on 9 Dec 2026 and restored as first written on 10 Dec, values unchanged (decision 8, owner:
// "i liked more the old version with animations").
const reelAtRest = page => page.evaluate(() => {
  const lit = document.querySelector('#colours [data-reel-rest] .reel-window img.lit');
  return lit && { opacity: getComputedStyle(lit).opacity, running: lit.getAnimations().length, painted: lit.complete && lit.naturalWidth > 1 };
});
const REEL_LIT = { opacity: '1', running: 0, painted: true };
// A connection slower than 4g, for the reel's rest path (Chromium reports navigator.connection,
// WebKit has none, so it is defined on both before the page's own scripts run).
const slowConnection = () => {
  const connection = { effectiveType: '3g', saveData: false, addEventListener() {}, removeEventListener() {} };
  Object.defineProperty(Navigator.prototype, 'connection', { configurable: true, get: () => connection });
};

// Brand G8: nothing that can arrive is still hidden 150 ms after a jump to any chapter. Three kinds
// of jump, at 1440 and on a 390 px phone: a link from outside (a fresh load of /brand/#chapter, timed
// from the end of the opening), each mast link followed in page order from the top (on phones through
// the contents menu), and the address's hash set chapter by chapter on the way back up from the foot.
// A followed mast link must also land its heading below the mast, with its own link current.
async function checkJumps(browser, engine) {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const phone = width < 500, size = `${engine} ${width}`;
    for (const id of CHAPTERS) {
      const { context, page, errors } = await open(browser, { width, height, hash: '#' + id });
      await page.waitForTimeout(150);
      assert.deepEqual(await stillArriving(page), [], `${size}: hidden 150 ms after landing on /brand/#${id}`);
      assert.deepEqual(errors, [], `${size} /brand/#${id}: page errors`);
      await context.close();
    }
    {
      // The reel's rest on a slow connection: a link to Colours lands on the lit still, standing.
      const { context, page, errors } = await open(browser, { width, height, hash: '#colours', init: slowConnection });
      await page.waitForTimeout(150);
      assert.deepEqual(await reelAtRest(page), REEL_LIT, `${size} 3g: the reel's lit still stands 150 ms after /brand/#colours`);
      assert.deepEqual(await stillArriving(page), [], `${size} 3g: hidden 150 ms after landing on /brand/#colours`);
      assert.deepEqual(errors, [], `${size} 3g /brand/#colours: page errors`);
      await context.close();
    }
    const { context, page, errors } = await open(browser, { width, height });
    await page.waitForTimeout(300);
    const landings = {};
    for (const [, href] of MAST) {
      const id = href.slice(1);
      await followChapterLink(page, phone, id);
      await page.waitForTimeout(150);
      assert.deepEqual(await stillArriving(page), [], `${size}: hidden 150 ms after the mast's link to ${href}`);
      await page.waitForFunction(href => document.querySelector(`.folio-mast nav a[href="${href}"]`)?.getAttribute('aria-current') === 'location'
        || document.querySelector(`.folio-contents a[href="${href}"]`)?.getAttribute('aria-current') === 'location', href, { timeout: 2000 });
      const [mast, heading] = await page.evaluate(selector => [document.querySelector('.folio-mast').getBoundingClientRect().bottom,
        document.querySelector(selector).getBoundingClientRect().top], headingOf(id));
      assert.ok(heading >= mast - .5 && heading < height, `${size}: the link to ${href} lands its heading below the mast (${Math.round(heading)} under ${Math.round(mast)})`);
      landings[id] = { gap: heading - mast, end: await page.evaluate(() => scrollY >= document.documentElement.scrollHeight - innerHeight - 1) };
      assert.equal(await page.locator('.folio-contents').getAttribute('open'), null, `${size}: the contents menu closes after ${href}`);
    }
    // The mast landing per chapter (QA motion pass, 9 Dec 2026): every chapter heading lands the
    // same distance under the mast as Logo's (30 px at 1440, 46 on phones), its half interval of
    // ground above the window. Booking kept the folio's 16 px scroll margin and landed 112 px higher,
    // with the end of Marks under the mast (brand.css, the chapters' scroll margin). Two are left
    // out: Design reference, a fold whose summary lands on its own 16 px margin, and a chapter whose
    // link stops at the foot of the page (Founding seats on a 390 px phone), which cannot go higher.
    for (const [id, { gap, end }] of Object.entries(landings)) {
      if (id === 'reference' || end) continue;
      assert.ok(Math.abs(gap - landings.identity.gap) <= 2, `${size}: the link to #${id} lands its heading ${Math.round(gap)} px under the mast, as Logo's ${Math.round(landings.identity.gap)}`);
    }
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(900);
    for (const id of [...CHAPTERS].reverse()) {
      await page.evaluate(id => { location.hash = '#' + id; }, id);
      await page.waitForTimeout(150);
      assert.deepEqual(await stillArriving(page), [], `${size}: hidden 150 ms after #${id} from below`);
    }
    assert.deepEqual(errors, [], `${size} chapter links: page errors`);
    report.push({ engine, width, g8: `${CHAPTERS.length} links from outside, ${MAST.length} mast links, ${CHAPTERS.length} hashes from below`, finished: true });
    await context.close();
  }
}

// The once rule, across every Proof B arrival together: read down from the cover to the foot of the
// meeting at reading speed, back up to above the Logo chapter, and down again. Only the first pass may
// bring anything in, and it brings in exactly the Proof B arrivals, each once: every beat in the seven
// chapters (the live page's movements, owner 10 Dec 2026; the two card rows they replace counted 2),
// the trading posts and the conference photograph.
async function checkOnce(browser, engine) {
  const { context, page, errors } = await open(browser);
  await page.waitForTimeout(300);
  const { passes, expected } = await page.evaluate(() => new Promise(done => {
    const seen = [[], [], []];
    let pass = 0;
    const all = [...document.querySelectorAll('[data-brand-beat], [data-brand-arrival]')];
    const key = el => `${all.indexOf(el)} ${el.closest('[id]')?.id} ${el.dataset.brandBeat ?? el.dataset.brandArrival}`;
    const expected = all.filter(el => el.closest('#identity, #colours, #typefaces, #marks, #membership, #history, #member-meeting')).map(key);
    new MutationObserver(records => { for (const { target } of records)
      if (target.classList.contains('brand-arrived')) seen[pass].push(key(target)); })
      .observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
    const meeting = document.getElementById('member-meeting');
    const foot = () => meeting.getBoundingClientRect().bottom + scrollY - innerHeight + 24;
    const top = () => document.getElementById('identity').getBoundingClientRect().top + scrollY - innerHeight - 200;
    const legs = [[24, foot], [-24, top], [24, foot]];
    const step = () => {
      const [by, stop] = legs[pass];
      if (by > 0 ? scrollY >= stop() : scrollY <= stop()) {
        if (++pass === legs.length) return setTimeout(() => done({ passes: seen, expected }), 400);
      } else scrollBy(0, by);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }));
  assert.equal(expected.length, 25, `${engine}: the Proof B arrivals (${expected})`);
  assert.deepEqual([...passes[0]].sort(), [...expected].sort(), `${engine}: the first pass brings in every Proof B arrival, each once`);
  assert.deepEqual(passes.slice(1), [[], []], `${engine}: nothing comes in a second time`);
  assert.deepEqual(errors, [], `${engine} once: page errors`);
  report.push({ engine, once: passes[0].length });
  await context.close();
}

// The mast: today's eight links, in the bar and in the phone menu, and the current link following
// the chapter in view. A heading at 30 % of the window makes its chapter current (BrandMast reads a
// line at 38 %); the yearly meeting keeps Name current, Design reference names itself, and on the
// cover nothing is current.
async function checkMast(browser, engine) {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const { context, page, errors } = await open(browser, { width, height });
    const links = await page.evaluate(() => ({
      nav: [...document.querySelectorAll('.folio-mast nav a')].map(a => [a.textContent.trim(), a.getAttribute('href')]),
      menu: [...document.querySelectorAll('.folio-contents a')].map(a => [a.textContent.trim(), a.getAttribute('href')]),
      chapters: [...document.querySelectorAll('[data-nav-chapter]')].map(c => `${c.tagName.toLowerCase()}#${c.id}`) }));
    assert.deepEqual(links.nav, MAST, `${engine} ${width}: the mast's links`);
    assert.deepEqual(links.menu, MAST, `${engine} ${width}: the contents menu's links`);
    assert.deepEqual(links.chapters, MAST.map(([label, href]) => (href === '#reference' ? 'details' : 'section') + href), `${engine} ${width}: the chapters the mast follows`);
    assert.deepEqual(await currentLinks(page), [], `${engine} ${width}: nothing is current on the cover`);
    for (const [selector, expected] of [['#identity-title', '#identity'], ['#colours-title', '#colours'], ['#typefaces-title', '#typefaces'],
      ['#marks-title', '#marks'], ['#membership-title', '#membership'], ['#history-title', '#history'], ['#meeting-title', '#history'],
      ['#reference > summary', '#reference'], ['#founding-title', '#founding'], ['#identity-title', '#identity']]) {
      await page.evaluate(selector => scrollTo(0, document.querySelector(selector).getBoundingClientRect().top + scrollY - innerHeight * .3), selector);
      await page.waitForFunction(expected => {
        const current = [...document.querySelectorAll('.folio-mast a[aria-current="location"]')].map(a => a.getAttribute('href'));
        return current.length > 0 && current.every(href => href === expected);
      }, expected, { timeout: 2000 }).catch(() => {});
      assert.deepEqual(await currentLinks(page), [expected], `${engine} ${width}: ${selector} at 30 % makes ${expected} current`);
      // Both copies of the link, the bar's and the menu's, carry it.
      assert.equal(await page.locator(`.folio-mast a[href="${expected}"][aria-current="location"]`).count(), 2);
    }
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForFunction(() => !document.querySelector('.folio-mast a[aria-current]'), null, { timeout: 2000 });
    assert.deepEqual(errors, [], `${engine} ${width} mast: page errors`);
    report.push({ engine, width, mast: MAST.length, current: 'follows the chapter in view' });
    await context.close();
  }
}

// The finished state in each reading mode, over the whole page and not only the first screen: with
// reduced motion and with forced colours the arrival script stands aside (a slow read through every
// Proof B chapter brings nothing in), and without JavaScript the HTML is the finished page. At 1440
// and at 320, every piece stands at full ink, unturned and unclipped, with the receipt lamp lit
// (Highlight in forced colours), and a fresh link to Colours lands on the reel's lit still, standing.
async function checkModes(browser, engine) {
  for (const [mode, options] of [['reduced motion', { reducedMotion: 'reduce' }], ['forced colours', { forcedColors: 'active' }], ['no JavaScript', { javaScriptEnabled: false }]]) {
    if (mode === 'forced colours' && engine === 'webkit') continue; // WebKit cannot emulate it
    for (const [width, height] of [[1440, 900], [320, 568]]) {
      const { context, page, errors } = await open(browser, { width, height, ...options });
      if (width === 1440 && mode !== 'no JavaScript') {
        const seen = await page.evaluate(names => new Promise(done => {
          const found = new Set();
          const stop = () => document.getElementById('member-meeting').getBoundingClientRect().bottom + scrollY - innerHeight + 24;
          const step = () => {
            for (const animation of document.getAnimations()) if (names.includes(animation.animationName)) found.add(animation.animationName);
            for (const el of document.querySelectorAll('.brand-arrived')) found.add('arrived ' + (el.id || el.className));
            if (scrollY >= stop()) return done([...found]);
            scrollBy(0, 24); requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }), ARRIVALS);
        assert.deepEqual(seen, [], `${engine} ${mode}: a slow read brings nothing in`);
      }
      for (const id of CHAPTERS) {
        await page.locator('#' + id).evaluate(chapter => chapter.scrollIntoView());
        await page.waitForTimeout(60);
        assert.deepEqual(await stillArriving(page), [], `${engine} ${width} ${mode}: hidden at #${id}`);
      }
      const unfinished = await page.evaluate(pieces => [...document.querySelectorAll(pieces)].flatMap(el => {
        const style = getComputedStyle(el);
        const state = [style.opacity, style.rotate, style.translate, style.clipPath, el.getAnimations().length, el.classList.contains('brand-arrived')];
        return JSON.stringify(state) === JSON.stringify(['1', 'none', 'none', 'none', 0, false]) ? [] : [`${el.className?.baseVal ?? el.className}: ${state}`];
      }), PIECES);
      assert.deepEqual(unfinished, [], `${engine} ${width} ${mode}: every piece finished`);
      // Forced colours light the point in Highlight, as the home page's lamps (DESIGN.md, Accessibility),
      // resolved here through a probe element so the check holds whatever the system's colour is.
      const [lamp, highlight] = await page.locator('.receipt-history li:last-child').evaluate(li => {
        const probe = document.body.appendChild(document.createElement('i'));
        probe.style.cssText = 'forced-color-adjust: none; color: Highlight';
        const system = getComputedStyle(probe).color;
        probe.remove();
        return [getComputedStyle(li, '::before').backgroundColor, system];
      });
      if (mode !== 'forced colours') assert.equal(lamp, 'rgb(236, 159, 24)', `${engine} ${width} ${mode}: the receipt lamp is lit`);
      else assert.equal(lamp, highlight, `${engine} ${width} forced colours: the receipt lamp is lit in Highlight`);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, `${engine} ${width} ${mode}: no sideways scroll`);
      assert.deepEqual(errors, [], `${engine} ${width} ${mode}: page errors`);
      await context.close();
      // A link straight to Colours lands on the reel at rest: the lit still, standing. Without
      // JavaScript nothing marks the rest; its <noscript> still is the picture.
      if (mode !== 'no JavaScript') {
        const landed = await open(browser, { width, height, hash: '#colours', ...options });
        await landed.page.waitForTimeout(150);
        assert.deepEqual(await reelAtRest(landed.page), REEL_LIT, `${engine} ${width} ${mode}: the reel's lit still stands 150 ms after /brand/#colours`);
        assert.deepEqual(await stillArriving(landed.page), [], `${engine} ${width} ${mode}: hidden 150 ms after /brand/#colours`);
        assert.deepEqual(landed.errors, [], `${engine} ${width} ${mode} /brand/#colours: page errors`);
        await landed.context.close();
      }
      report.push({ engine, width, mode, finished: true });
    }
  }
}

// Run a part on its own with ONLY (and one engine with ENGINES) while developing, for example
// ONLY=jumps,mast ENGINES=webkit node scripts/check-brand-arrival.mjs http://127.0.0.1:4792/brand/
// The parts: moves, logo, colours, posts, meeting, jumps, once, mast, modes.
const parts = { moves: checkChapterMoves, logo: checkLogoFinished, colours: checkColoursLamp, posts: checkPostsSettle, meeting: checkMeetingAperture,
  jumps: checkJumps, once: checkOnce, mast: checkMast, modes: checkModes };
const only = (process.env.ONLY || '').split(',').filter(Boolean);
const engines = (process.env.ENGINES || 'chromium,webkit').split(',');
for (const [engine, type] of [['chromium', chromium], ['webkit', webkit]]) {
  if (!engines.includes(engine)) continue;
  const browser = await type.launch();
  try { for (const [part, check] of Object.entries(parts)) if (!only.length || only.includes(part)) await check(browser, engine); }
  finally { await browser.close(); }
}
await writeFile(join(out, 'arrival-checks.json'), JSON.stringify(report, null, 2) + '\n');
console.log(`${report.length} arrival checks passed in ${engines.join(' and ')}${only.length ? ` (${only.join(', ')} only)` : ''}.`);
