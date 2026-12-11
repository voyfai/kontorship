// Exercise the Brand page and its design reference in a served production build.
// node scripts/check-brand.mjs http://127.0.0.1:4768/brand/ .shots/brand-posts
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { chromium, webkit } from 'playwright';
import axe from 'axe-core';
import { drawFourPosts } from '../src/assets/marks/four-posts.ts';
import { site } from '../src/data/site.ts';

const url = process.argv[2] || 'http://127.0.0.1:4400/brand/';
const out = resolve(process.argv[3] || '.shots/brand-posts');
await mkdir(out, { recursive: true });
const report = [];
const sizes = [[1440,900], [1280,800], [390,844], [320,568]];

async function audit(page) {
  await page.addScriptTag({ content: axe.source });
  const result = await page.evaluate(() => window.axe.run(document, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
  }));
  return result.violations.map(v => ({ id: v.id, impact: v.impact, targets: v.nodes.map(n => n.target) }));
}

async function palette(page) {
  return page.evaluate(() => {
    const luminance = rgb => rgb.match(/[\d.]+/g).slice(0,3).map(Number)
      .map(value => value / 255).map(v => v <= .04045 ? v / 12.92 : ((v+.055)/1.055) ** 2.4)
      .reduce((sum, channel, i) => sum + channel * [.2126,.7152,.0722][i], 0);
    return [...document.querySelectorAll('[data-contrast]')].map(el => {
      const lamp = el.matches('.signal');
      const fg = getComputedStyle(el)[lamp ? 'backgroundColor' : 'color'];
      let ancestor = lamp ? el.parentElement : el;
      while (getComputedStyle(ancestor).backgroundColor === 'rgba(0, 0, 0, 0)') ancestor = ancestor.parentElement;
      const bg = getComputedStyle(ancestor).backgroundColor;
      const light = [luminance(fg), luminance(bg)].sort((a,b) => a-b);
      return { sample: el.dataset.contrast, fg, bg, ratio: +((light[1]+.05)/(light[0]+.05)).toFixed(2) };
    });
  });
}

async function checkPublication(page) {
  const metadata = await page.evaluate(() => ({
    title: document.title,
    canonical: document.querySelector('link[rel=canonical]').href,
    robots: document.querySelector('meta[name=robots]')?.content,
    image: document.querySelector('meta[property="og:image"]').content,
    width: document.querySelector('meta[property="og:image:width"]').content,
    height: document.querySelector('meta[property="og:image:height"]').content,
    imageAlt: document.querySelector('meta[property="og:image:alt"]').content,
    structuredData: JSON.parse(document.querySelector('[type="application/ld+json"]').textContent)['@type'],
  }));
  assert.equal(metadata.title, 'Brand | Kontorship');
  assert.equal(await page.locator('.folio-name > span').textContent(), 'Brand');
  assert.equal(await page.locator('.folio-contents summary').textContent(), 'Brand');
  assert.equal(await page.locator('.folio-contents summary').getAttribute('aria-label'), 'Brand contents');
  assert.equal(metadata.canonical, 'https://kontorship.com/brand/');
  assert.ok(metadata.robots?.split(/[\s,]+/).includes('noindex'));
  assert.equal(metadata.structuredData, 'Organization');
  const localImage = new URL(new URL(metadata.image).pathname, url).href;
  const image = await page.request.get(localImage);
  const map = await page.request.get(new URL('/sitemap-0.xml',url).href);
  assert.ok(image.ok() && image.headers()['content-type'].startsWith('image/'));
  assert.ok(map.ok());
  const locations = await page.evaluate(xml => {
    const sitemap = new DOMParser().parseFromString(xml, 'application/xml');
    return Array.from(sitemap.querySelectorAll('loc'), loc => loc.textContent.trim());
  }, await map.text());
  const origins = new Set([new URL(url).origin, new URL(metadata.canonical).origin]);
  function leadsToBrand(href) {
    const target = new URL(href);
    return origins.has(target.origin) && target.pathname.replace(/\/(?:index\.html)?$/, '') === '/brand';
  }
  assert.ok(locations.includes(new URL('/', metadata.canonical).href));
  assert.deepEqual(locations.filter(leadsToBrand), [], 'The sitemap lists Brand');

  const visitor = await page.context().newPage();
  const missingPath = '/a-path-absent-from-this-build/';
  const publicPages = [['/', 200], ['/legal/', 200], [missingPath, 404]];
  const statuses = {};
  try {
    for (const [path, status] of publicPages) {
      const response = await visitor.goto(new URL(path, url).href, {waitUntil:'domcontentloaded'});
      statuses[path] = response.status();
      assert.equal(statuses[path], status);
      const links = await visitor.evaluate(() => Array.from(document.links, link => link.href));
      assert.deepEqual(links.filter(leadsToBrand), [], path + ' links to Brand');
    }
    const direct = await visitor.goto(new URL('/brand', url).href, {waitUntil:'domcontentloaded'});
    assert.ok(direct.ok());
    assert.equal(await visitor.title(), metadata.title);
  } finally {
    await visitor.close();
  }
  const dimensions = await page.evaluate(async src => {
    const img = new Image(); img.src = src; await img.decode(); return [img.naturalWidth, img.naturalHeight];
  },localImage);
  assert.deepEqual(dimensions,[Number(metadata.width), Number(metadata.height)]);
  return {...metadata, localImage, imageStatus:image.status(), imageContentType:image.headers()['content-type'], dimensions,
    unknownStatus:statuses[missingPath], sitemapIncludesCanonical:false, unlinkedFrom:Object.keys(statuses) };
}

async function checkChapterLink(page, phone, id) {
  const heading = page.locator('#' + id + '-title');
  const targetLink = 'a[href="#' + id + '"]';
  if (phone) {
    const summary = page.locator('.folio-contents summary');
    await summary.tap();
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.folio-contents').getAttribute('open'),null);
    await summary.tap();
    await page.locator('.folio-contents').locator(targetLink).tap();
  } else {
    await page.locator('.folio-mast nav').locator(targetLink).click();
  }
  const header = await page.locator('.folio-mast').boundingBox();
  const target = await heading.boundingBox();
  await page.waitForFunction(link => document.querySelector('.folio-mast nav ' + link).getAttribute('aria-current') === 'location', targetLink);
  assert.ok(target.y >= header.y + header.height && target.y < page.viewportSize().height, 'Chapter link clears the masthead');
  assert.equal(await page.locator('.folio-contents').getAttribute('open'), null);
}

async function checkFilms(page) {
  const results = [];
  for (const clip of await page.locator('[data-motion-clip]').all()) {
    const video = clip.locator('video'), button = clip.locator('button');
    await button.focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(id => document.getElementById(id).currentTime > .1, await video.getAttribute('id'));
    const receipt = clip.locator('[data-clip-receipt]');
    if (await receipt.count()) {
      assert.equal(await receipt.innerText(),'Adding to the pool');
      assert.ok((await receipt.evaluate(el=>parseFloat(getComputedStyle(el).fontSize))) >= 12);
    }
    await page.keyboard.press('Space');
    assert.equal(await video.evaluate(v=>v.paused),true);
    await button.click();
    await page.waitForFunction(id => document.getElementById(id).ended, await video.getAttribute('id'));
    results.push(await video.evaluate(v=>({ seconds:v.duration, ended:v.ended, nativeWidth:v.videoWidth })));
    assert.match(await button.innerText(),/Replay/);
    if (await receipt.count()) assert.equal(await receipt.innerText(),'Booking received');
  }
  return results;
}

// The opening and the cover's rise (brand-case.css) end before anything on the first screen is measured.
async function settleOpening(page) {
  await page.waitForFunction(() => !document.documentElement.classList.contains('loading'), null, { timeout: 10000 });
  // Bounded: a finite animation that is paused (held for its beat) never finishes.
  await page.evaluate(() => Promise.race([Promise.all(document.getAnimations()
    .filter(a => a.timeline === document.timeline && a.effect?.getComputedTiming().endTime !== Infinity)
    .map(a => a.finished.catch(() => {}))), new Promise(done => setTimeout(done, 6000))]));
}

// The sheets' rise, frame by frame (QA motion pass, 9 Dec 2026). showModal() focused the close
// button while the panel still waited below the screen, and the dialog scrolled to show it: in
// Chromium the panel stood at rest from the first frame, in WebKit it rose 794 px past its rest,
// uncovering the page, then dropped back (brand-case.css, Sheets: overflow clip). Read from the frame
// the dialog opens: the panel starts below the screen, its top only ever falls, it never passes its
// rest and ends on it, and the dialog itself never scrolls. Start watching before the click. Only
// the frames while the sheet says open count, so a sheet closed mid-rise is judged on its rise so
// far (`partial`), and its fall by checkFall. With reduced motion the sheet fades in where it rests,
// in about 200 ms, with no movement.
const watchRise = (page, key) => page.evaluate(key => {
  const dialog = document.querySelector(`dialog[data-sheet="${key}"]`), panel = dialog.querySelector('[data-sheet-panel]');
  const frames = window.__brandRise = [];
  let start = null;
  const read = now => {
    if (dialog.open && start === null) start = now;
    if (start !== null && dialog.dataset.state === 'open') frames.push([panel.getBoundingClientRect().top, dialog.scrollTop, Number(getComputedStyle(panel).opacity), now - start]);
    if (start === null || now - start < 650) requestAnimationFrame(read);
  };
  requestAnimationFrame(read);
}, key);
async function checkRise(page, name, { partial = false, reduced = false } = {}) {
  const { frames, rest, height } = await page.evaluate(() => ({ frames: window.__brandRise,
    rest: document.querySelector('dialog[open] [data-sheet-panel]')?.getBoundingClientRect().top, height: innerHeight }));
  const tops = frames.map(([top]) => Math.round(top * 10) / 10), inks = frames.map(([, , ink]) => ink);
  assert.ok(tops.length >= (partial ? 2 : 10), `${name}: the rise was read (${tops.length} frames)`);
  assert.deepEqual(frames.filter(([, scroll]) => scroll !== 0).map(([, scroll]) => scroll), [], `${name}: the dialog never scrolls`);
  if (reduced) {
    assert.ok(new Set(tops).size === 1, `${name}: the sheet fades in where it rests ${JSON.stringify(tops)}`);
    assert.ok(inks.every((ink, i) => !i || ink >= inks[i - 1] - .001) && inks.at(-1) === 1, `${name}: the sheet only fades in ${JSON.stringify(inks)}`);
    const full = frames.find(([, , ink]) => ink === 1);
    assert.ok(full && full[3] <= 320, `${name}: the fade is about 200 ms (${full && Math.round(full[3])} ms)`);
    return;
  }
  assert.ok(tops[0] >= height - 1, `${name}: the sheet starts below the screen (${tops[0]} of ${height})`);
  assert.ok(tops.every((top, i) => !i || top <= tops[i - 1] + .5), `${name}: the sheet rises in one movement ${JSON.stringify(tops.map(Math.round))}`);
  if (partial) return;
  assert.ok(Math.min(...tops) >= rest - .5 && Math.abs(tops.at(-1) - rest) <= .5, `${name}: the sheet comes to rest at ${Math.round(rest)} without passing it ${JSON.stringify(tops.map(Math.round))}`);
}
// The fall, frame by frame, from the close until the dialog has gone. WebKit ended the CSS fall
// with the whole sheet back up for one frame (round 3 review, 10 Dec 2026: tops ...806.7, 807.4,
// 807.9, 384.6, then closed; 1 closing in 40, more at 470 ms), because the dialog closed on a timer
// after the transition had been taken down (sheets.ts, move()). Start watching before the close;
// the frames count from the first that no longer says open, so a sheet closed mid-rise falls from
// where it stood: the panel top only ever grows (opacity only ever falls with reduced motion), and
// the last frame drawn open is the fall's end, below the screen. The fall takes 0.45 s, the fade
// 200 ms.
const watchFall = (page, key) => page.evaluate(key => {
  const dialog = document.querySelector(`dialog[data-sheet="${key}"]`), panel = dialog.querySelector('[data-sheet-panel]');
  const frames = window.__brandFall = [];
  window.__brandFallDone = false;
  const read = now => {
    if (!dialog.open) { window.__brandFallDone = true; return; }
    if (dialog.dataset.state !== 'open') frames.push([panel.getBoundingClientRect().top, Number(getComputedStyle(panel).opacity), now]);
    requestAnimationFrame(read);
  };
  requestAnimationFrame(read);
}, key);
async function checkFall(page, name, reduced = false) {
  await page.waitForFunction(() => window.__brandFallDone, null, { timeout: 5000 });
  const { frames, height } = await page.evaluate(() => ({ frames: window.__brandFall, height: innerHeight }));
  const tops = frames.map(([top]) => Math.round(top * 10) / 10), inks = frames.map(([, ink]) => ink);
  assert.ok(tops.length >= (reduced ? 5 : 10), `${name}: the fall was read (${tops.length} frames)`);
  assert.ok(tops.every((top, i) => !i || top >= tops[i - 1] - .5), `${name}: the sheet falls in one movement ${JSON.stringify(tops.map(Math.round))}`);
  assert.ok(inks.every((ink, i) => !i || ink <= inks[i - 1] + .001), `${name}: the sheet only fades out ${JSON.stringify(inks)}`);
  const span = frames.at(-1)[2] - frames[0][2];
  assert.ok(span <= (reduced ? 320 : 640), `${name}: the ${reduced ? 'fade' : 'fall'} ends in ${Math.round(span)} ms`);
  if (reduced) assert.ok(new Set(tops).size === 1 && inks.at(-1) < .2, `${name}: the sheet fades where it stands ${JSON.stringify(tops)} ${JSON.stringify(inks)}`);
  else assert.ok(tops.at(-1) >= height, `${name}: the last frame drawn open is below the screen (${tops.at(-1)} of ${height})`);
}

const sheetOpener = (page, key, phone) => page.locator(key === 'gallery' ? (phone ? '[data-strip] .strip-explore' : '[data-strip] button.strip-photo') : '#history [data-story-open]').first();
// The reader's place: the opener's block (the strip, or the Name chapter) where it stands on the
// screen, not scrollY alone: the Name chapter can change height while the sheet is open, and scroll
// anchoring then moves scrollY to keep what is in view where it was (WebKit, story 6: 6167 to
// 6150). The block, not the opener: a picture under the pointer is lifted by its hover.
const sheetPlace = opener => opener.evaluate(el => ({ y: Math.round(scrollY), top: Math.round(el.closest('[data-strip], #history').getBoundingClientRect().top) }));
// Clicked or tapped where it stands: Playwright's own click scrolls the opener into view first, and
// in WebKit, with the strip still easing back to the picture that has focus, that moved the page (to
// 0 or 404 from 191) before the sheet opened. Phones have no such easing.
async function pressOpener(page, opener, phone) {
  const box = await opener.boundingBox();
  if (phone) await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  else await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}
// Escape, the close button or Back. Mid-rise the button is still moving, so it is pressed where it
// is through the element itself.
async function closeSheetBy(page, key, how, phone, moving = false) {
  const button = page.locator(`dialog[data-sheet="${key}"] .sheet-close`);
  if (how === 'Escape') await page.keyboard.press('Escape');
  else if (how === 'Back') await page.goBack();
  else if (moving) await button.evaluate(el => el.click());
  else if (phone) await button.tap();
  else await button.click();
}

// Both sheets, opened and closed again and again (round 3 review, 10 Dec 2026). The WebKit faults
// in the rise and the fall each came in one opening or closing in 3 to 40, so a single pass let them
// through: ten of each sheet in WebKit and three in Chromium at 1440, four and two at 1024, 390 and
// 320, closed in turn by Escape, the close button and Back, a quarter of them after the full rise
// and the rest mid-rise or at its end (120, 250 and 470 ms after the opening), and with reduced
// motion twice each at 390.
async function checkSheetMotion(browser, engine) {
  const runs = [[1440, 900, false, engine === 'webkit' ? 10 : 3], [1024, 768, false, engine === 'webkit' ? 4 : 2],
    [390, 844, false, engine === 'webkit' ? 4 : 2], [320, 568, false, engine === 'webkit' ? 4 : 2], [390, 844, true, 2]];
  for (const [width, height, reduced, times] of runs) {
    const phone = width < 500;
    const context = await browser.newContext({ viewport: {width, height}, hasTouch: phone, reducedMotion: reduced ? 'reduce' : 'no-preference' });
    const page = await context.newPage();
    await page.goto(url);
    await settleOpening(page);
    for (const key of ['gallery', 'story']) {
      const opener = sheetOpener(page, key, phone);
      for (let time = 1; time <= times; time++) {
        const delay = reduced ? 700 : [700, 470, 250, 120][time % 4];
        const name = `${engine} ${width}x${height}${reduced ? ' reduced motion' : ''} ${key} ${time}`;
        await opener.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }));
        await page.waitForTimeout(600);
        const before = await sheetPlace(opener);
        await watchRise(page, key);
        await pressOpener(page, opener, phone);
        await page.waitForFunction(k => document.querySelector(`dialog[data-sheet="${k}"]`).open, key);
        await page.waitForTimeout(delay);
        // After the full rise its rest is read from the open sheet; a rise cut short is read after.
        if (delay >= 700) await checkRise(page, name, { reduced });
        await watchFall(page, key);
        const how = ['Escape', 'close button', 'Back'][time % 3];
        await closeSheetBy(page, key, how, phone, delay < 470);
        await checkFall(page, `${name}, closed by ${how} ${delay} ms after opening`, reduced);
        if (delay < 700) await checkRise(page, `${name}, closed ${delay} ms after opening`, { partial: true });
        await page.waitForFunction(() => !document.body.dataset.pageBack, null, { timeout: 3000 });
        const at = await sheetPlace(opener);
        assert.equal(await page.evaluate(() => location.search), '', `${name}: closing by ${how} returns to Brand`);
        assert.ok(Math.abs(at.top - before.top) <= 1, `${name}: closing by ${how} keeps the place (opener at ${before.top}, page at ${before.y}; now ${at.top}, ${at.y})`);
        report.push({ engine, width, height, sheetMotion: key, time, closedBy: how, delay, reduced });
        // Past the place's hold after Back (sheets.ts, keepPlace()), which undoes a scroll the page did
        // not make; with reduced motion the page is back 200 ms after Back.
        await page.waitForTimeout(400);
      }
    }
    await context.close();
  }
}

// The first closing on a fresh page keeps the reader's place. WebKit puts back its own saved place
// for Brand a frame after the dialog closes; the dialog closed just before the 500 ms hold on the
// place ended, the hold let go with no frame to spare, and the page stepped from 193 to 155 under
// the strip in 7 first closings of 8 (Safari fix round, 10 Dec 2026; sheets.ts, keepPlace()). Later
// closings on the same page held, so each try is a new page: three per sheet at 1440 in WebKit, one
// in Chromium, closed by Escape after the full rise, and one per sheet at 390.
async function checkSheetPlace(browser, engine) {
  const runs = [[1440, 900, engine === 'webkit' ? 3 : 1], [390, 844, 1]];
  for (const [width, height, times] of runs) for (const key of ['gallery', 'story']) for (let time = 1; time <= times; time++) {
    const phone = width < 500;
    const name = `${engine} ${width}x${height} ${key} first closing ${time}`;
    const context = await browser.newContext({ viewport: {width, height}, hasTouch: phone });
    const page = await context.newPage();
    await page.goto(url);
    await settleOpening(page);
    const opener = sheetOpener(page, key, phone);
    await opener.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }));
    await page.waitForTimeout(600);
    const before = await sheetPlace(opener);
    await pressOpener(page, opener, phone);
    await page.waitForFunction(k => document.querySelector(`dialog[data-sheet="${k}"]`).open, key);
    await page.waitForTimeout(900);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('dialog[open]') && !document.body.dataset.pageBack, null, { timeout: 5000 });
    await page.waitForTimeout(600);
    const at = await sheetPlace(opener);
    assert.ok(Math.abs(at.top - before.top) <= 1 && Math.abs(at.y - before.y) <= 1, `${name}: the page is where it was (opener at ${before.top}, page at ${before.y}; now ${at.top}, ${at.y})`);
    report.push({ engine, width, height, sheetPlace: key, from: before.y, to: at.y });
    await context.close();
  }
}

// A double click on a strip photo, or a double tap on the phone's gallery link or the story pill,
// opens the sheet and leaves it open. The second click landed on the dialog's own box above the
// rising panel and closed the sheet at once (round 3 review, 10 Dec 2026: 12 of 12 in WebKit, 8 of
// 8 in Chromium; sheets.ts, wire()). A single click above the sheet still closes it.
async function checkDoubleOpen(browser, engine) {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const phone = width < 500;
    const context = await browser.newContext({ viewport: {width, height}, hasTouch: phone });
    const page = await context.newPage();
    await page.goto(url);
    await settleOpening(page);
    for (const key of ['gallery', 'story']) {
      const name = `${engine} ${width}x${height} ${key} double ${phone ? 'tap' : 'click'}`;
      const opener = sheetOpener(page, key, phone);
      await opener.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }));
      await page.waitForTimeout(600);
      const box = await opener.boundingBox();
      const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
      if (phone) { await page.touchscreen.tap(x, y); await page.waitForTimeout(80); await page.touchscreen.tap(x, y); }
      else await page.mouse.dblclick(x, y);
      await page.waitForTimeout(900);
      const state = await page.evaluate(k => ({ open: document.querySelector(`dialog[data-sheet="${k}"]`).open, search: location.search }), key);
      assert.ok(state.open && state.search !== '', `${name}: the sheet stays open with its address ${JSON.stringify(state)}`);
      // Above the sheet, once it has risen: the dialog's own box closes it.
      if (state.open) {
        const panel = await page.locator(`dialog[data-sheet="${key}"] [data-sheet-panel]`).boundingBox();
        assert.ok(panel.y > 8, `${name}: there is room above the sheet (${panel.y})`);
        if (phone) await page.touchscreen.tap(width / 2, panel.y / 2); else await page.mouse.click(width / 2, panel.y / 2);
        await page.waitForFunction(() => !document.querySelector('dialog[open]') && !document.body.dataset.pageBack, null, { timeout: 5000 });
        assert.equal(await page.evaluate(() => location.search), '', `${name}: a click above the sheet closes it`);
      }
      report.push({ engine, width, height, doubleOpen: key });
      await page.waitForTimeout(600);
    }
    await context.close();
  }
}

// A reload with a sheet open keeps the reader's place behind it, and closing the sheet then leaves
// the page there (round 3 review, 10 Dec 2026). WebKit came back at the top: 193 and 6166 at 1440,
// 443 at 390, while a plain reload, or Chromium, kept the place. sheets.ts keeps it across the
// reload, and once, and three times in a row (owner: "also after several reloads in a row"), for
// both sheets at 1440 and 390, closed by Back or by Escape. A closing by Back after one reload once
// left the story 69 px off (6487 to 6418, the hold race in checkSheetPlace).
async function checkSheetReload(browser, engine) {
  for (const [width, height] of [[1440, 900], [390, 844]]) for (const key of ['gallery', 'story']) for (const [reloads, how] of [[1, 'Back'], [3, 'Escape']]) {
    const phone = width < 500;
    const name = `${engine} ${width}x${height} ${key} reloaded open ${reloads} time${reloads > 1 ? 's' : ''}, closed by ${how}`;
    const context = await browser.newContext({ viewport: {width, height}, hasTouch: phone });
    const page = await context.newPage();
    await page.goto(url);
    await settleOpening(page);
    const opener = sheetOpener(page, key, phone);
    await opener.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }));
    await page.waitForTimeout(600);
    const was = await sheetPlace(opener);
    assert.ok(was.y > 100, `${name}: the opener is down the page (${was.y})`);
    await pressOpener(page, opener, phone);
    await page.waitForTimeout(900);
    for (let time = 1; time <= reloads; time++) {
      await page.reload();
      await settleOpening(page);
      await page.waitForFunction(k => document.querySelector('dialog[open]')?.dataset.sheet === k, key, { timeout: 5000 });
      await page.waitForTimeout(900);
      const y = await page.evaluate(() => Math.round(scrollY));
      assert.ok(Math.abs(y - was.y) <= 2, `${name}, reload ${time}: the page behind is at ${y}, the reader was at ${was.y}`);
    }
    await closeSheetBy(page, key, how, phone);
    await page.waitForFunction(() => !document.querySelector('dialog[open]') && !document.body.dataset.pageBack, null, { timeout: 5000 });
    await page.waitForTimeout(600);
    const after = await sheetPlace(opener);
    assert.equal(await page.evaluate(() => location.search), '', `${name}: closing returns to Brand`);
    assert.ok(Math.abs(after.top - was.top) <= 1 && Math.abs(after.y - was.y) <= 2, `${name}: after closing the page is at ${after.y} (opener ${after.top}), the reader was at ${was.y} (opener ${was.top})`);
    report.push({ engine, width, height, sheetReload: key, reloads, closedBy: how, from: was.y, to: after.y });
    await context.close();
  }
}

// The cover strip and its gallery sheet (Collins' case-study strip): what a reader can do with them.
async function checkStrip(page, phone, name) {
  const strip = page.locator('[data-strip]');
  const photos = strip.locator('button.strip-photo');
  assert.deepEqual(await photos.evaluateAll(els => els.map(el => el.getAttribute('aria-haspopup'))), ['dialog', 'dialog', 'dialog']);
  assert.ok(await strip.locator('.strip-records').isVisible(), 'The two copies lead the strip');
  if (phone) {
    assert.equal(await photos.locator('visible=true').count(), 1, name + ': the phone card shows one picture');
    assert.ok(await strip.locator('.strip-explore').isVisible(), name + ': the phone card leads into the gallery');
  } else {
    const style = await strip.evaluate(el => ({ x: getComputedStyle(el).overflowX, snap: getComputedStyle(el).scrollSnapType, wider: el.scrollWidth > el.clientWidth }));
    assert.deepEqual(style, { x: 'auto', snap: 'x mandatory', wider: true }, name + ': the strip runs off the edge and snaps');
    assert.equal(await strip.locator('.strip-explore').isVisible(), false);
  }
  const opener = phone ? strip.locator('.strip-explore') : photos.first();
  await watchRise(page, 'gallery');
  if (phone) await opener.tap(); else await opener.click();
  const sheet = page.locator('dialog[data-sheet="gallery"]');
  await page.waitForFunction(() => document.querySelector('dialog[data-sheet="gallery"]').open);
  assert.match(page.url(), phone ? /\?view=gallery&item=1$/ : /\?view=gallery&item=2$/);
  assert.equal(await sheet.locator('[data-gallery-item]').count(), 4);
  await page.waitForTimeout(700);
  await checkRise(page, name + ' gallery');
  await watchFall(page, 'gallery');
  await page.keyboard.press('Escape');
  await checkFall(page, name + ' gallery');
  await page.waitForFunction(() => !document.querySelector('dialog[data-sheet="gallery"]').open && !document.body.dataset.pageBack);
  assert.equal(new URL(page.url()).search, '', name + ': closing the sheet returns to Brand');
  // Again, twice more, each fall watched too. WebKit ended the CSS rise with one frame back at its
  // first step (tops ...21, 20, 876, 20) in about one opening in three to ten, so a single rise let it
  // through (round 3, 10 Dec 2026; sheets.ts, move()). checkSheetMotion repeats both sheets. The
  // page holds the reader's place for 500 ms after Back.
  for (const time of [2, 3]) {
    await page.waitForTimeout(600);
    await watchRise(page, 'gallery');
    if (phone) await opener.tap(); else await opener.click();
    await page.waitForFunction(() => document.querySelector('dialog[data-sheet="gallery"]').open);
    await page.waitForTimeout(700);
    await checkRise(page, `${name} gallery, opening ${time}`);
    await watchFall(page, 'gallery');
    await page.keyboard.press('Escape');
    await checkFall(page, `${name} gallery, closing ${time}`);
    await page.waitForFunction(() => !document.querySelector('dialog[data-sheet="gallery"]').open && !document.body.dataset.pageBack);
  }
}

// The Colours reel and row (plan section 5; Proof B rulings, 9 Dec 2026): the home page's six-second
// lamp film in a rounded window that opens with the scroll, playing once when half in view and
// holding its lit last frame. Decision 8 went to the K11 still on 9 Dec 2026 and back to the film on
// 10 Dec (owner: "i liked more the old version with animations"), so parts 1 to 5 are restored as
// first written for Proof B, values unchanged; the K11 window's crop assertions retired with it.
// The home hero's own alt, read from site.ts so the two cannot drift apart.
const heroAlt = site.hero.alt;
async function checkReel(page, phone, name) {
  const near = (a, b, tolerance = 1) => Math.abs(a - b) <= tolerance;
  // 1. The window is the wrap's width on the chapter title's edge, at the film's own shape: 2560:1138
  //    on desktop, the phone cut's 9:16 on phones.
  const g = await page.evaluate(() => {
    const w = document.querySelector('#colours .reel-window'), wrap = document.querySelector('#colours .wrap'), cs = getComputedStyle(wrap);
    return { width: w.offsetWidth, left: w.getBoundingClientRect().left,
      inner: wrap.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
      title: document.getElementById('colours-title').getBoundingClientRect().left };
  });
  const tall = await page.locator('#colours .reel-window').evaluate(el => el.offsetHeight);
  assert.ok(near(g.width, g.inner), `${name}: the reel spans the wrap (${g.width} of ${g.inner})`);
  assert.ok(near(tall, phone ? g.width * 16 / 9 : g.width * 1138 / 2560), `${name}: the reel's shape (${g.width} x ${tall})`);
  assert.ok(near(g.left, g.title), `${name}: the reel stands on the chapter title's edge`);
  // 2. Never the hero picture: the loader waits for #hero-pic img, and the reel's still is lazy.
  assert.equal(await page.locator('#hero-pic').count(), 0);
  // 3. The window opens with the scroll: clip, drift and scale follow the reel's place on the screen
  //    (Collins: inset(0 10% 15%) to the full frame, 10svh, 0.9 to 1, from the reel's top at 90 % of
  //    the screen to the screen's top). Both engines scrubbed in the 9 Dec probe.
  const at = async fraction => {
    await page.evaluate(f => { const reel = document.querySelector('[data-reel]'); scrollTo(0, reel.getBoundingClientRect().top + scrollY - innerHeight * f); }, fraction);
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
    return page.evaluate(() => {
      const w = document.querySelector('.reel-window'), ws = getComputedStyle(w);
      return { names: [ws.animationName, getComputedStyle(w.querySelector('.pic')).animationName],
        side: parseFloat(ws.clipPath.match(/inset\(0px ([\d.e-]+)%/)?.[1] ?? '0'), drift: parseFloat(ws.translate.split(' ')[1] || '0'),
        scale: parseFloat(getComputedStyle(w.querySelector('.pic')).scale), room: parseFloat(getComputedStyle(w.parentElement).paddingBottom), screen: innerHeight };
    });
  };
  const shut = await at(1), mid = await at(.6), open = await at(0);
  assert.deepEqual(shut.names, ['reel-open', 'reel-film'], `${name}: the reel's scroll animations`);
  assert.ok(near(shut.side, 10, .05) && near(shut.scale, .9, .002) && near(shut.drift, 0, .5), `${name}: the reel starts shut ${JSON.stringify(shut)}`);
  assert.ok(near(mid.side, 5.12, .3) && near(mid.scale, .949, .01) && mid.drift > 0 && mid.drift < mid.room, `${name}: the reel opens with the scroll ${JSON.stringify(mid)}`);
  assert.ok(near(open.side, 0, .05) && near(open.scale, 1, .002) && near(open.drift, open.room, .5) && near(open.room, open.screen * .1, 1), `${name}: the reel ends open ${JSON.stringify(open)}`);
  // 4. The film plays once when half in view and hands over to the lit still, which it holds.
  await page.evaluate(() => document.querySelector('.reel-window').scrollIntoView({ block: 'center' }));
  await page.waitForFunction(() => document.querySelector('.reel-window .pic').classList.contains('is-lit'), null, { timeout: 12000 });
  await page.waitForTimeout(600);
  // "Ended" is read from the time: WebKit can reset video.ended once the finished film is hidden
  // (colours probe, 9 Dec 2026: the ended event had fired at 6.00 s).
  const film = await page.locator('.reel-window video').evaluate(v => ({ ended: v.duration > 0 && v.duration - v.currentTime < .05, hidden: v.hidden, paused: v.paused,
    held: v.closest('.pic').classList.contains('film-ended'), src: (v.currentSrc || '').includes(matchMedia('(max-width: 760px)').matches ? 'phone' : 'desktop') }));
  assert.deepEqual(film, { ended: true, hidden: true, paused: true, held: true, src: true }, `${name}: the lamp film played once and rests on the lit still`);
  // 5. The still carries the picture's name; the film is silent decoration.
  assert.equal(await page.locator('.reel-window img.dusk').getAttribute('alt'), heroAlt);
  assert.deepEqual(await page.locator('.reel-window video').evaluate(v => [v.getAttribute('aria-hidden'), v.muted, v.hasAttribute('playsinline')]), ['true', true, true]);
  // 6. The two cards: one height and one gutter apart, the ledger's name on the first baseline of
  //    "Booking A17" (owner: "align the rendered heading baselines"). On phones each card is
  //    followed by its own caption (QA owner-rule pass, 9 Dec 2026): the receipt, its caption, the
  //    block interval (32), the ledger, its caption. Before the interleave the cards stood 12 px apart.
  //    The ledger's ruled line ("Customer account", "Held by your company") sits level with the
  //    receipt's first history rule, on the same text baseline (colours fix, 9 Dec 2026: the lone
  //    name had left 55 % of the card bare paper).
  const row = await page.evaluate(() => {
    const r = document.querySelector('.desk-receipt').getBoundingClientRect(), l = document.querySelector('.retained-entry').getBoundingClientRect();
    const baseline = el => { const m = document.createElement('span'); m.style.cssText = 'display:inline-block;width:0;height:0'; el.append(m); const top = m.getBoundingClientRect().top; m.remove(); return top; };
    const history = document.querySelector('.receipt-history li'), line = document.querySelector('.ledger-lines > div');
    const [rc, lc] = [...document.querySelectorAll('.colour-card > figcaption')].map(c => c.getBoundingClientRect());
    return { receipt: r.height, ledger: l.height, gap: l.left - r.right, below: l.top - r.bottom,
      receiptCaption: rc.top - r.bottom, captionToLedger: l.top - rc.bottom, ledgerCaption: lc.top - l.bottom,
      baselines: baseline(document.querySelector('.desk-receipt h3')) - baseline(document.querySelector('.retained-entry strong')),
      rules: line.getBoundingClientRect().top - history.getBoundingClientRect().top,
      lineText: baseline(line.querySelector('dt')) - baseline(history.querySelector('strong')),
      ledgerText: [line.querySelector('dt').textContent, line.querySelector('dd').textContent] };
  });
  assert.deepEqual(row.ledgerText, [site.brand.booking.account, site.brand.booking.retained], `${name}: the ledger's account line`);
  if (phone) {
    assert.ok(near(row.receiptCaption, 0), `${name}: the receipt's caption follows the receipt on phones (${row.receiptCaption.toFixed(2)})`);
    assert.ok(near(row.captionToLedger, 32), `${name}: the ledger follows the receipt's caption by the block interval on phones (${row.captionToLedger.toFixed(2)})`);
    assert.ok(near(row.ledgerCaption, 0), `${name}: the ledger's caption follows the ledger on phones (${row.ledgerCaption.toFixed(2)})`);
  }
  else {
    assert.ok(near(row.receipt, row.ledger), `${name}: the receipt and the ledger share a height`);
    assert.ok(near(row.gap, 20), `${name}: one gutter between the receipt and the ledger`);
    assert.ok(near(row.baselines, 0), `${name}: "Your forwarding company" stands on the baseline of "Booking A17" (${row.baselines.toFixed(2)})`);
    assert.ok(near(row.rules, 0) && near(row.lineText, 0), `${name}: the ledger's line reads across from the receipt's history (rule ${row.rules.toFixed(2)}, text ${row.lineText.toFixed(2)})`);
  }
  return { reel: [g.width, tall], film, row };
}

// The two copies of booking A17 hold their own content: nothing cut by a half's padding and each
// label on one line (a low strip once cut "Booking A17" and the wordmark at 1366 x 657).
async function checkRecords(page, name) {
  const halves = await page.locator('.strip-records .cover-entries > div').evaluateAll(els => els.map(half => {
    const hb = half.getBoundingClientRect(); const cs = getComputedStyle(half);
    const left = hb.left + parseFloat(cs.paddingLeft) - 1, right = hb.right - parseFloat(cs.paddingRight) + 1;
    const cut = [...half.querySelectorAll('.document-line > *, .cover-mark, .cover-word, strong, p')]
      .filter(el => { const b = el.getBoundingClientRect(); return b.width && (b.left < left || b.right > right); })
      .map(el => el.getAttribute('class') || el.tagName);
    const wrapped = [...half.querySelectorAll('.document-line > *')]
      .filter(el => el.getBoundingClientRect().height > parseFloat(getComputedStyle(el).lineHeight) * 1.5).length;
    return { cut, wrapped };
  }));
  assert.equal(halves.length, 2);
  for (const half of halves) {
    assert.deepEqual(half.cut, [], 'A copy of the booking cuts its content at ' + name);
    assert.equal(half.wrapped, 0, 'A booking label wraps at ' + name);
  }
}

// Every wordmark leaves room after the p's bowl and above the dot of the i. In the outline's own box
// both curves ended on a pixel edge at every size and read as cut (owner, 2026-12-08: "the edge of
// the p seems cut like the mask is still there"). Units are the outline's.
async function checkWordmarkFrames(page, name) {
  const frames = await page.evaluate(() => {
    const outline = document.getElementById('k-wordmark').getBBox();
    return [...document.querySelectorAll('svg')].filter(svg => svg.querySelector(':scope > #k-wordmark, :scope > use[href="#k-wordmark"]')).map(svg => {
      const vb = svg.viewBox.baseVal;
      return { cls: svg.getAttribute('class') || svg.parentElement.getAttribute('class') || 'svg',
        left: outline.x - vb.x, top: outline.y - vb.y,
        right: vb.x + vb.width - (outline.x + outline.width), bottom: vb.y + vb.height - (outline.y + outline.height) };
    });
  });
  assert.ok(frames.length >= 4, 'Too few wordmarks found at ' + name);
  for (const f of frames) {
    assert.ok(f.right >= 20 && f.top >= 10, `The ${f.cls} wordmark is drawn edge to edge at ${name} (room right ${f.right.toFixed(2)}, top ${f.top.toFixed(2)})`);
    assert.ok(f.left >= -0.01 && f.bottom >= -0.5, `The ${f.cls} wordmark loses ink outside its frame at ${name}`);
  }
}

// Windows the main pass does not open, short laptops among them: the first screen still shows
// both copies of the booking, whole.
const firstScreens = [[1366,657], [1280,720], [1024,768], [1024,600], [800,600], [1366,600], [1440,580], [1280,585]];
async function checkFirstScreens(browser, engine) {
  for (const [width, height] of firstScreens) {
    const context = await browser.newContext({ viewport: {width, height}, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await page.goto(url, {waitUntil:'networkidle'});
    await page.evaluate(() => document.fonts.ready);
    await settleOpening(page);
    const name = engine + ' ' + width + 'x' + height;
    const customer = await page.locator('.cover-account p').boundingBox();
    const customerBottom = Math.round(customer.y + customer.height);
    assert.ok(customerBottom <= height, 'The ownership line falls below the fold at ' + name);
    await checkRecords(page, name);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, 'Sideways scroll at ' + name);
    report.push({ engine, width, height, firstScreen: true, customerBottom });
    await context.close();
  }
}

// A reload puts the reader back where they were. Chrome once put a reload 112 px down, by a cover
// piece still waiting low for its rise, so the headline landed under the mast (owner, 2026-12-08).
// A reload further down once walked the page up a little more each time (the 2026-12-08 sweep), so
// the 900 px start reloads three times without scrolling in between.
// The Logo and Colours join ('reel', the chapter's top less 200 px: at 1440 the Logo row's captions
// at the top of the screen) reloads three times: Chrome once landed that start at 1993, 1247 and
// 1135, anchoring on a Logo caption (colours review, 9 Dec 2026); the card rows are now no anchor
// (brand-case.css, "Card rows"). The reel's window moves with the scroll position, so the start is
// first checked to be part-way through its drift (plan section 5, risk 6): at 1440 the reel's top is
// 55 % down the screen. 'reel-end' is the chapter's top plus 300 px, the window at the end of its
// drift. The precondition left with the K11 still on 9 Dec 2026 and came back with the film
// (decision 8, owner 10 Dec 2026: "i liked more the old version with animations").
// 'mid' (half the page) and 'end' (300 px above the foot) reload five times in WebKit, twice
// elsewhere: Safari put each reload back 25 px further down, 6672, 6697, 6722, 6747 at 1440 and still
// rising at 390, while Chrome held (QA reload pass, 9 Dec 2026). Safari restored the place before the
// module scripts showed the controls that wait hidden for them (the booking's Pool, the Name row and
// its Pause, the films' Play), and its scroll anchoring then held the reader on the old text while
// those rows grew above. The fix is brand-case.css, "A reload comes back where the reader was", with
// data-anchoring set in brand-arrival.ts. Every landing is held against the first place, so a drift
// adds up and fails.
async function checkReload(browser, engine) {
  const times = y => y === 'mid' || y === 'end' ? (engine === 'webkit' ? 5 : 2) : y === 900 || y === 'reel' ? 3 : y === 'reel-end' ? 2 : 1;
  for (const [width, height] of [[1440,900], [390,844]]) for (const y of width === 1440 ? [0, 100, 600, 900, 'reel', 'reel-end', 'mid', 'end'] : [0, 100, 600, 900, 'reel', 'mid', 'end']) {
    const phone = width < 500;
    const context = await browser.newContext({ viewport: {width, height}, hasTouch: phone });
    const page = await context.newPage();
    await page.goto(url);
    await settleOpening(page);
    await page.evaluate(top => { const tall = document.documentElement.scrollHeight;
      scrollTo(0, typeof top === 'number' ? top : top === 'mid' ? tall / 2 : top === 'end' ? tall - innerHeight - 300
        : document.getElementById('colours').getBoundingClientRect().top + scrollY + (top === 'reel' ? -200 : 300)); }, y);
    await page.waitForTimeout(400);
    if (y === 'reel') {
      const drift = await page.evaluate(() => { const reel = document.querySelector('[data-reel]');
        return { drift: parseFloat(getComputedStyle(reel.querySelector('.reel-window')).translate.split(' ')[1] || '0'), room: parseFloat(getComputedStyle(reel).paddingBottom) }; });
      assert.ok(drift.drift > 0 && drift.drift < drift.room, `${engine} ${width}x${height}: the reel start is mid-drift ${JSON.stringify(drift)}`);
    }
    const was = await page.evaluate(() => Math.round(scrollY));
    for (let time = 1; time <= times(y); time++) {
      await page.reload();
      await settleOpening(page);
      await page.waitForTimeout(600);
      const now = await page.evaluate(() => ({ y: Math.round(scrollY),
        headline: Math.round(document.getElementById('cover-title').getBoundingClientRect().top),
        mast: Math.round(document.querySelector('.folio-mast').getBoundingClientRect().bottom) }));
      const name = `${engine} ${width}x${height} reload ${time} at ${was}`;
      assert.ok(Math.abs(now.y - was) <= 2, `${name} lands at ${now.y}`);
      if (was === 0) assert.ok(now.headline >= now.mast, `${name}: the headline is under the mast`);
      report.push({ engine, width, height, reloadFrom: was, reloadTo: now.y, time });
    }
    await context.close();
  }
}

// Arrivals that move the page during the opening (the 2026-12-08 sweep): a link to the headline,
// and a reader who turns the wheel or presses a key before the landing. Afterwards the headline is
// in view and not under the mast.
async function checkArrivals(browser, engine) {
  const clear = async (page, name) => {
    await settleOpening(page);
    await page.waitForTimeout(700);
    const at = await page.evaluate(() => ({ y: Math.round(scrollY),
      headline: Math.round(document.getElementById('cover-title').getBoundingClientRect().top),
      mast: Math.round(document.querySelector('.folio-mast').getBoundingClientRect().bottom) }));
    assert.ok(at.headline >= at.mast - 1 && at.headline < 400, `${name}: the headline is at ${at.headline}, the mast ends at ${at.mast} (page at ${at.y})`);
    report.push({ engine, arrival: name, ...at });
  };
  for (const [width, height] of [[1440,900], [390,844]]) {
    const phone = width < 500;
    const context = await browser.newContext({ viewport: {width, height}, hasTouch: phone, isMobile: phone && engine !== 'firefox' });
    const page = await context.newPage();
    await page.goto(url + '#cover-title');
    await clear(page, `${engine} ${width}x${height} link to #cover-title`);
    await context.close();
  }
  // A gallery link reloaded with its sheet open, then closed: the page is where it was, at the top
  // (it once came back 25-28 px down: Chrome restored the place while the page was still scaled).
  // The story sheet's link (?story=name, Name step of Proof B) takes the same recipe, and the
  // address it leaves is /brand/.
  for (const [query, sheet] of [['?view=gallery&item=2', 'gallery'], ['?story=name', 'story']]) for (const [width, height] of [[1440,900], [390,844]]) {
    const phone = width < 500;
    const context = await browser.newContext({ viewport: {width, height}, hasTouch: phone });
    const page = await context.newPage();
    const open = () => page.waitForFunction(key => document.querySelector('dialog[open]')?.dataset.sheet === key, sheet, { timeout: 12000 });
    await page.goto(url + query);
    await open(); await page.waitForTimeout(1200);
    await page.reload();
    await open(); await page.waitForTimeout(1200);
    const close = page.locator('dialog[open] .sheet-close');
    if (phone) await close.tap(); else await close.click();
    await page.waitForFunction(() => !document.querySelector('dialog[open]'), null, { timeout: 5000 });
    await page.waitForTimeout(900);
    const y = await page.evaluate(() => Math.round(scrollY));
    const name = `${engine} ${width}x${height} ${sheet} link reloaded, then closed`;
    assert.ok(y <= 1, `${name}: the page is ${y} px down`);
    assert.equal(new URL(page.url()).search, '', `${name}: closing leaves /brand/`);
    report.push({ engine, arrival: name, y });
    await context.close();
  }
  for (const [width, height, how] of [[1280,720,'wheel'], [1440,900,'wheel'], [1440,900,'keys']]) {
    const context = await browser.newContext({ viewport: {width, height} });
    const page = await context.newPage();
    await page.goto(url);
    await page.waitForFunction(() => document.documentElement.classList.contains('loading'));
    await page.waitForTimeout(400);
    if (how === 'wheel') { await page.mouse.move(width / 2, height / 2); await page.mouse.wheel(0, 100); }
    else for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowDown');
    await clear(page, `${engine} ${width}x${height} ${how} during the opening`);
    await context.close();
  }
}

// The cover under the opening's paper, frame by frame (reload-lcp step, 9 Dec 2026). Held at
// opacity 0 there, the headline was not drawn until the paper lifted, so the page's largest paint came
// at 3.6 s at 1440 and 3.7 s on a slow phone. It now waits at full ink under the opaque paper, and
// as the paper lifts brand-arrival.ts flips it back to opacity 0 for one style change
// (body[data-cover-rise], brand-case.css "The entrance"), so the rise fades in as before. Two ways
// back are each invisible to every other check: opacity 0 restored under the paper (the late largest
// paint again), or the flip lost (the cover at full ink while the paper fades for 520 ms, a pop). So:
// every frame under the paper has the headline at opacity 1; the first frame with loader-out has it
// at opacity 0, still low (WebKit reads that frame a frame into the transitions: 0.01 to 0.03 and
// 100 to 106 px; without the flip it reads 1); and in Chromium the largest paint is before the lift.
// With and without keys pressed during the opening, which ends it by another path (Loader.astro). A
// cover marked at rest as the paper lifts (data-cover-rest) stands at full ink at once by design.
async function checkCoverPaint(browser, engine) {
  for (const [width, height] of [[1440,900], [390,844]]) for (const how of ['still', 'keys']) {
    const phone = width < 500;
    const context = await browser.newContext({ viewport: {width, height}, hasTouch: phone });
    await context.addInitScript(() => {
      const log = window.__coverPaint = { frames: [], lcp: [] };
      try { new PerformanceObserver(list => { for (const e of list.getEntries()) log.lcp.push([Math.round(e.startTime), e.element?.id || e.element?.tagName || '']); })
        .observe({ type: 'largest-contentful-paint', buffered: true }); } catch {}
      const read = now => {
        const root = document.documentElement.classList, title = document.getElementById('cover-title');
        if (title && root.contains('loading')) {
          const style = getComputedStyle(title);
          log.frames.push({ now: Math.round(now), out: root.contains('loader-out'), opacity: +style.opacity,
            y: +(style.translate.split(' ')[1] || '0').replace('px', ''), rest: 'coverRest' in document.body.dataset });
        }
        if (!title || root.contains('loading')) requestAnimationFrame(read);
      };
      requestAnimationFrame(read);
    });
    const page = await context.newPage();
    await page.goto(url);
    if (how === 'keys') {
      await page.waitForFunction(() => document.documentElement.classList.contains('loading'));
      await page.waitForTimeout(400);
      for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowDown');
    }
    await page.waitForFunction(() => !document.documentElement.classList.contains('loading'), null, { timeout: 10000 });
    const { frames, lcp } = await page.evaluate(() => window.__coverPaint);
    const name = `${engine} ${width}x${height} ${how === 'keys' ? 'keys during the opening' : 'opening'}`;
    const under = frames.filter(f => !f.out), lift = frames.find(f => f.out);
    assert.ok(under.length >= 3, `${name}: the cover was read under the paper (${under.length} frames)`);
    assert.deepEqual(under.filter(f => f.opacity !== 1).map(f => [f.now, f.opacity]), [], `${name}: the cover waits at full ink under the paper`);
    assert.ok(lift, `${name}: the paper lifted (loader-out)`);
    if (!lift.rest) assert.ok(lift.opacity <= .1 && lift.y >= 80, `${name}: the rise starts from opacity 0, 112 px low (first frame: ${lift.opacity}, ${lift.y} px)`);
    if (engine === 'chromium' && how === 'still') assert.ok(lcp.length && lcp.at(-1)[0] < lift.now, `${name}: the largest paint (${JSON.stringify(lcp.at(-1))}) comes before the lift at ${lift.now} ms`);
    report.push({ engine, width, height, coverPaint: how, under: under.length, lift: lift.now, first: [lift.opacity, lift.y, lift.rest], lcp: lcp.at(-1) });
    await context.close();
  }
}

// The Name chapter's segments and story sheet (plan section 9; Proof B rulings, 9 Dec 2026), each
// in a fresh page: a page that has already run the booking and the chapter links may have started
// the clock long before (critic, "checkStories timing"), so the clock is read where it stands and
// the check waits for the city after it. Decision 9 (pending) is built as one pass of 8 s per city
// with Pause; with AUTO = '' in SplitStory.astro (manual only) the page has no [data-story-auto] and
// the clock, Pause and hidden-tab steps below are skipped.
async function checkStories(browser, engine) {
  const order = ['london', 'bruges', 'bergen', 'novgorod'];
  const read = page => page.evaluate(() => ({
    state: document.getElementById('history').dataset.storyState,
    checked: document.querySelector('.cloth__stage input:checked').value,
    current: document.querySelector('.story-segment[aria-current="true"]')?.dataset.storyCity,
    fills: [...document.querySelectorAll('.story-segment')].map(s => Number(s.style.getPropertyValue('--fill') || 0)),
    toggle: document.querySelector('[data-story-toggle] [data-toggle-label]').textContent,
  }));
  for (const [width, height] of [[1440,900], [390,844]]) {
    const phone = width < 500;
    const name = `${engine} ${width}x${height} Name`;
    const context = await browser.newContext({ viewport: {width, height}, hasTouch: phone });
    const page = await context.newPage();
    await page.goto(url);
    await settleOpening(page);
    // The four Kontore in play order, 44 px targets with their names under the bars, London first.
    const segments = await page.evaluate(() => [...document.querySelectorAll('#history .story-segment')].map(s => ({
      city: s.dataset.storyCity, name: s.innerText.trim(), height: s.getBoundingClientRect().height, current: s.getAttribute('aria-current'),
      fits: s.querySelector('.story-name').getBoundingClientRect().right <= s.getBoundingClientRect().right + .5 })));
    assert.deepEqual(segments.map(s => s.city), order, name + ' segment order');
    assert.deepEqual(segments.map(s => s.name.toLowerCase()), order, name + ' segment names');
    assert.ok(segments.every(s => s.height >= 44 && s.fits), name + ' segments are 44 px and hold their names ' + JSON.stringify(segments));
    assert.deepEqual(segments.map(s => s.current), ['true', null, null, null], name + ' London is current');
    // The group takes the wool's short name, its legend; the stage's radios keep the long label, so
    // the two control sets are not announced under one name (name fix round, 9 Dec 2026).
    assert.equal(await page.locator('#history [data-story-nav]').getAttribute('aria-label'), site.ours.cloth.league);
    const auto = await page.locator('#history[data-story-auto]').count() > 0;
    let r = await read(page);
    assert.ok(auto ? ['waiting', 'running'].includes(r.state) : r.state === 'chosen', name + ' starting state ' + r.state);
    // Desktop: the segments stand at the foot of the copy column, level with the wool's foot.
    if (!phone) {
      const foot = await page.evaluate(() => document.querySelector('#history .split-nav').getBoundingClientRect().bottom - document.querySelector('#history .wool-specimen').getBoundingClientRect().bottom);
      assert.ok(Math.abs(foot) <= 1, `${name}: the segments sit level with the wool's foot (${foot.toFixed(1)})`);
    }
    if (auto) {
      // The clock, from wherever it stands: the next city arrives within one 8 s step.
      if (!phone) await page.mouse.move(1, 1);
      await page.evaluate(() => document.querySelector('#history .cloth__stage').scrollIntoView({ block: 'center' }));
      r = await read(page);
      const from = order.indexOf(r.current);
      assert.ok(from < order.length - 1, name + ' the pass has not already ended');
      const next = order[from + 1];
      await page.waitForFunction(city => document.querySelector(`.cloth__stage input[value="${city}"]`).checked, next, { timeout: 9500 });
      r = await read(page);
      assert.equal(await page.locator(`[data-print="${next}"]`).evaluate(el => getComputedStyle(el).opacity), '1', name + ' the wool prints ' + next);
      assert.equal(r.current, next, name + ' the next segment is current');
      assert.equal(r.fills[from], 1, name + ' the last bar is full');
      // Pause, from the keyboard: the bar stands still; Play goes on from there.
      await page.locator('[data-story-toggle]').focus();
      await page.keyboard.press('Enter');
      r = await read(page);
      assert.deepEqual([r.state, r.toggle], ['held', 'Play'], name + ' Pause');
      await page.waitForTimeout(600);
      assert.deepEqual((await read(page)).fills, r.fills, name + ' a paused bar stands still');
      await page.keyboard.press('Enter');
      assert.deepEqual([(await read(page)).state, (await read(page)).toggle], ['running', 'Pause'], name + ' Play');
      // A hidden tab holds it too.
      const hide = hidden => page.evaluate(h => {
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') });
        document.dispatchEvent(new Event('visibilitychange'));
      }, hidden);
      await hide(true);
      r = await read(page);
      await page.waitForTimeout(600);
      assert.deepEqual((await read(page)).fills, r.fills, name + ' a hidden tab holds the clock');
      await hide(false);
    }
    // A segment is a choice: that city, and the pass stops for good.
    const bergen = page.locator('.story-segment[data-story-city="bergen"]');
    if (phone) await bergen.tap(); else await bergen.click();
    if (!phone) await page.mouse.move(1, 1);
    await page.waitForTimeout(600);
    r = await read(page);
    assert.deepEqual([r.checked, r.current, r.state, r.fills], ['bergen', 'bergen', 'chosen', [0, 0, 1, 0]], name + ' a segment chooses Bergen');
    if (auto) assert.equal(r.toggle, 'Play', name + ' after a choice the toggle offers Play');
    assert.equal(await page.locator('[data-print="bergen"]').evaluate(el => getComputedStyle(el).opacity), '1');
    // The story sheet: the pill opens ?story=name with focus on its close button; Escape closes it
    // and gives focus back to the pill.
    const pill = page.locator('#history [data-story-open]');
    assert.equal(await pill.innerText(), site.brand.name.more);
    await watchRise(page, 'story');
    if (phone) await pill.tap(); else await pill.click();
    await page.waitForFunction(() => document.querySelector('dialog[data-sheet="story"]').open);
    await page.waitForTimeout(700);
    await checkRise(page, name + ' story');
    const sheet = await page.evaluate(() => { const d = document.querySelector('dialog[data-sheet="story"]');
      return { search: location.search, state: history.state, close: document.activeElement?.matches('dialog[data-sheet="story"] .sheet-close'),
        text: d.innerText, de: d.querySelector('[lang="de"]').textContent, href: d.querySelector('.source-link').getAttribute('href'),
        named: document.getElementById(d.getAttribute('aria-labelledby'))?.textContent,
        tall: d.querySelector('.sheet-panel').getBoundingClientRect().height / innerHeight, radius: getComputedStyle(d.querySelector('.sheet-panel')).borderTopLeftRadius }; });
    assert.equal(sheet.search, '?story=name', name + ' the sheet has its address');
    assert.deepEqual(sheet.state, { brandSheet: 'story', story: 'name' });
    assert.ok(sheet.close, name + ' focus is on the close button');
    // The full story (owner, 10 Dec 2026): the League, the four great Kontore, Bryggen and Bruges,
    // then the name, every paragraph from site.brand.name.full, and its three sources.
    assert.match(sheet.text, /Hanseatic League.*Peterhof.*Steelyard.*Guildhall.*Bryggen.*1754.*Bruges.*innkeepers.*plus ship, as in partnership/s);
    assert.equal(sheet.de, 'Kontore');
    assert.equal(await page.locator('dialog[data-sheet="story"] .story-sources a').count(), site.brand.name.sources.length);
    assert.equal(sheet.href, site.brand.name.url);
    assert.equal(sheet.named, site.brand.name.title, name + ' the sheet is named by the chapter heading');
    assert.ok(sheet.tall >= .45 && sheet.radius === '24px', name + ' a bottom sheet at least half the screen ' + JSON.stringify(sheet));
    await watchFall(page, 'story');
    await page.keyboard.press('Escape');
    await checkFall(page, name + ' story');
    await page.waitForFunction(() => !document.querySelector('dialog[data-sheet="story"]').open && !document.body.dataset.pageBack, null, { timeout: 5000 });
    assert.equal(new URL(page.url()).search, '', name + ' closing the sheet returns to Brand');
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(() => document.activeElement?.dataset.storyOpen), 'name', name + ' focus returns to the pill');
    // Phones: Collins' tap zones on the wool, the left third back and the right two thirds on; a tap
    // on a post is that post's own choice.
    if (phone) {
      await page.locator('#history .cloth__stage').scrollIntoViewIfNeeded();
      const tap = async (fx, fy) => { const box = await page.locator('#history .cloth__stage').boundingBox();
        await page.touchscreen.tap(box.x + box.width * fx, box.y + box.height * fy); await page.waitForTimeout(600); return (await read(page)).current; };
      assert.equal(await tap(.82, .5), 'novgorod', name + ' a tap on the right goes on');
      assert.equal(await tap(.15, .5), 'bergen', name + ' a tap on the left goes back');
      // The London post stands in the left third, where a zone tap from Bergen gives Bruges, so a
      // broken guard shows: with the guard rewritten to never match, both engines end on Bruges and
      // the stage sees one change, Bruges (name fix probe posttap.mjs, 9 Dec 2026; the old Novgorod
      // post, in the forward zone, gave Novgorod either way). Every change the stage sees during the
      // tap is recorded too, so a wool that passes through another city on its way also fails.
      const post = await page.locator('.post__btn input[value="london"]').boundingBox();
      const stageBox = await page.locator('#history .cloth__stage').boundingBox();
      assert.ok(post.x + post.width / 2 < stageBox.x + stageBox.width / 3, name + ' the London post is in the back zone');
      await page.evaluate(() => { window.storyChanges = [];
        document.querySelector('#history .cloth__stage').addEventListener('change', event => window.storyChanges.push(event.target.value), true); });
      await page.touchscreen.tap(post.x + post.width / 2, post.y + post.height / 2);
      await page.waitForTimeout(600);
      assert.equal((await read(page)).current, 'london', name + ' a tap on the London post picks London');
      assert.deepEqual(await page.evaluate(() => window.storyChanges), ['london'], name + ' a tap on a post is that post\'s alone: the wool never shows the zone\'s Bruges');
    }
    report.push({ engine, stories: name, auto });
    await context.close();
  }
  // From 761 to 1023 px the spread is six columns each, so the segments stay on the wool's foot
  // and never fall below it over bare navy (owner, design-review: "rebalance the spread").
  // The names stand on the caption's last baseline, and the toggle's label on theirs when it shares
  // their row; a toggle too wide for the row goes above it, never under it (name fix round, 9 Dec
  // 2026: at 761 px the wrapped toggle had lifted the names 44 px off the caption, and its label sat
  // 12 px over theirs at every width; design-review: "check the first baselines together").
  for (const width of [761, 848, 1023, 1024, 1440]) {
    const context = await browser.newContext({ viewport: {width, height: 800} });
    const page = await context.newPage();
    await page.goto(url);
    await settleOpening(page);
    const foot = await page.evaluate(() => {
      const baseline = el => { const mark = document.createElement('span'); mark.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
        el.append(mark); const y = mark.getBoundingClientRect().bottom; mark.remove(); return y; };
      const nav = document.querySelector('#history .split-nav').getBoundingClientRect(), wool = document.querySelector('#history .wool-specimen').getBoundingClientRect();
      const names = baseline(document.querySelector('#history .story-name'));
      const toggle = document.querySelector('#history [data-story-toggle]');
      const row = document.querySelector('#history .story-cities').getBoundingClientRect(), box = toggle.getBoundingClientRect();
      return { foot: nav.bottom - wool.bottom, gutter: wool.left - nav.right,
        names: names - baseline(document.querySelector('#history .wool-specimen figcaption')),
        toggle: toggle.hidden ? 'hidden' : box.bottom <= row.top + .5 ? 'above' : box.top >= row.bottom - .5 ? 'under' : baseline(toggle.querySelector('[data-toggle-label]')) - names };
    });
    assert.ok(Math.abs(foot.foot) <= 1 && Math.abs(foot.gutter - 20) <= 1, `${engine} ${width}: the Name segments sit on the wool's foot, one gutter from it ${JSON.stringify(foot)}`);
    assert.ok(Math.abs(foot.names) <= 1, `${engine} ${width}: the city names sit on the wool caption's last baseline ${JSON.stringify(foot)}`);
    assert.ok(['hidden', 'above'].includes(foot.toggle) || Math.abs(foot.toggle) <= 1, `${engine} ${width}: the toggle's label shares the names' baseline, or stands above their row ${JSON.stringify(foot)}`);
    report.push({ engine, storiesWidth: width, ...foot });
    await context.close();
  }
}

async function toggleDetails(page, selector, phone) {
  const summary = page.locator(selector + ' > summary');
  if (phone) await summary.tap();
  else { await summary.focus(); await page.keyboard.press('Enter'); }
}

// The Logo row on our grid (plan section 4; Proof B rulings, 9 Dec 2026). Decision 7 (owner, 9 Dec
// 2026: "ok no then") keeps the member letter in Design reference, so the row has two cards, the
// initial plate and the voice plate. Retired by decision 7: the letter as the row's third card, card
// 3's gutter and the sideways row from 761 to 1023 px, where two 6-column cards now fit. Equal
// heights come from the grid and the two captions start on one line (owner, design-review: "Where
// entries sit side by side, align the rendered heading baselines"); the heading and the lead stand on
// the outside edges of cards 1 and 2 (owner: "line up each introduction and caption with the outside
// edge of its own example"). Above 760 px the cards are 6-column spans and the lead stands on column
// 7, over card 2; on phones one card rests on the 24 px margin with the other showing, and start snap
// brings each card to that margin (DESIGN.md "Never": near-miss alignments). A row that scrolls is a
// keyboard stop.
async function checkLogoRow(page, name) {
  const near = (a, b, tolerance = 0.5) => Math.abs(a - b) <= tolerance;
  // Measure the row at rest: a card part-way through its settle is 10 px low (the live page's beats,
  // back in place of the tip-up, owner 10 Dec 2026), so its box is not its place. The settle lasts
  // 1.24 s at most, after which brand-arrival.ts drops the class (logo review, 9 Dec 2026: an earlier
  // pass that scrolled slowly past #identity would otherwise fail these for the wrong reason).
  await page.waitForFunction(() => !document.querySelector('#identity .brand-arrived'), null, { timeout: 5000 });
  const g = await page.evaluate(() => {
    const row = document.querySelector('#identity .card-row');
    const box = el => el.getBoundingClientRect();
    const section = box(document.querySelector('#identity'));
    return {
      width: innerWidth,
      order: [...row.querySelector('.card-track').children].map(card => card.querySelector(':scope > .card-face')?.classList[0]),
      faces: [...row.querySelectorAll('.card-face')].map(face => { const b = box(face); return { left: b.left, right: b.right, top: b.top, width: b.width, height: b.height }; }),
      captions: [...row.querySelectorAll('figcaption h3')].map(h3 => box(h3).top),
      title: box(document.getElementById('identity-title')).left,
      lead: box(document.querySelector('#identity .section-head .lead')).left,
      wrap: { left: section.left, width: section.width },
      gut: parseFloat(getComputedStyle(row).getPropertyValue('--gut')),
      snap: getComputedStyle(row).scrollSnapType,
      scrolls: row.scrollWidth > row.clientWidth + 1,
      tabindex: row.getAttribute('tabindex'), role: row.getAttribute('role'), labelledby: row.getAttribute('aria-labelledby'),
    };
  });
  assert.deepEqual(g.order, ['initial-plate', 'voice-plate'], name + ' Logo row cards');
  assert.equal(g.role, 'group');
  assert.equal(g.labelledby, 'identity-title');
  const [first, second] = g.faces;
  assert.ok(g.faces.every(face => near(face.top, first.top) && near(face.height, first.height)), name + ': the Logo cards share a top and a height');
  assert.ok(g.captions.every(top => near(top, g.captions[0])), name + ': the Logo captions start on one line');
  assert.ok(near(first.left, g.title), name + ': the Logo heading stands on card 1\'s edge');
  assert.ok(g.faces.every(face => near(face.width, first.width)), name + ': the Logo cards share a width');
  assert.ok(near(second.left - first.right, g.gut), name + ': one gutter between Logo cards');
  if (g.width > 760) {
    assert.ok(near(first.width, (g.wrap.width - g.gut) / 2), name + ': the Logo cards span 6 columns');
    assert.ok(near(second.left, g.lead), name + ': the Logo lead stands on card 2 (column 7)');
    assert.ok(!g.scrolls && g.tabindex === null, name + ': the two-up Logo row neither scrolls nor takes a tab stop');
  } else {
    assert.ok(near(first.width, Math.min(400, g.wrap.width - g.gut)), name + ': the Logo card width');
    assert.ok(near(first.left, g.lead) && near(first.left, g.wrap.left), name + ': card 1 and the lead share the margin');
    assert.ok(second.left < g.width, name + ': the next Logo card shows at the right edge');
    assert.ok(g.scrolls && g.snap === 'x mandatory' && g.tabindex === '0', name + ': the Logo row scrolls sideways, snaps and is a keyboard stop');
    // Start snap, with two cards: card 2's start is past the row's end, so it comes to rest with its
    // right edge on the right margin (x 44 to 366 at 390, outside the near-miss band; Logo spec), and
    // a half-way scroll settles on one of the two rests (with centre snap, drop this).
    const rest = await page.evaluate(() => new Promise(done => {
      const row = document.querySelector('#identity .card-row');
      const card = row.querySelectorAll('.card-track > figure')[1];
      row.scrollTo({ left: row.scrollLeft + card.getBoundingClientRect().left - document.querySelector('#identity').getBoundingClientRect().left, behavior: 'instant' });
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const right = card.getBoundingClientRect().right;
        row.scrollTo({ left: (row.scrollWidth - row.clientWidth) * .4, behavior: 'instant' });
        requestAnimationFrame(() => requestAnimationFrame(() => {
          const settled = row.scrollLeft;
          row.scrollTo({ left: 0, behavior: 'instant' });
          done({ right, settled, end: row.scrollWidth - row.clientWidth });
        }));
      }));
    }));
    assert.ok(near(rest.right, g.wrap.left + g.wrap.width, 1), name + ': the last Logo card rests on the right margin (' + rest.right.toFixed(1) + ')');
    assert.ok(near(rest.settled, 0, 1) || near(rest.settled, rest.end, 1), name + ': a Logo scroll settles on a card (' + rest.settled.toFixed(1) + ')');
  }
  return { cards: g.faces.map(face => [Math.round(face.left * 10) / 10, Math.round(face.width * 10) / 10, Math.round(face.height * 10) / 10]) };
}

// The widths checkPages does not visit: either side of 1024 and the narrowest two-up row.
async function checkLogoWidths(browser, engine) {
  for (const [width, height] of [[1024,768], [1023,768], [761,800]]) {
    const context = await browser.newContext({ viewport: {width, height}, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    await settleOpening(page);
    const name = `${engine} ${width}x${height}`;
    report.push({ engine, width, logoRow: await checkLogoRow(page, name) });
    await context.close();
  }
}

// The booking frame at any width (brand-case.css section 8): its ground, corners and mount, and the
// proof one mount in from the frame's edges on every side, or the full screen width once it dissolves.
async function checkBookingFrame(page, width, name) {
  const frame = await page.evaluate(() => {
    const el = document.querySelector('#membership .booking-frame'), s = getComputedStyle(el);
    const heading = document.querySelector('#membership-title'), proof = document.querySelector('#booking');
    const f = el.getBoundingClientRect(), p = proof.getBoundingClientRect();
    return { background: s.backgroundColor, radius: s.borderTopLeftRadius, padding: s.paddingTop,
      holdsProof: el.contains(proof), holdsHeading: el.contains(heading),
      // The heading and the booking's two halves (owner, 10 Dec 2026: "i liked more the old version
      // with animations", undoing the ruling that removed BookingProof's beats); the frame has none.
      beats: document.querySelectorAll('#membership :is([data-brand-beat], [data-brand-follow])').length,
      frameStill: !el.matches('[data-brand-beat], [data-brand-arrival]'),
      proofInset: Math.round(p.left - f.left), proofNarrower: Math.round(f.width - p.width),
      proofX: Math.round(p.left), proofWidth: Math.round(p.width) };
  });
  const framed = width > 420, mount = !framed ? 0 : width < 1024 ? 10 : 20;
  assert.deepEqual(frame, { background: framed ? 'rgb(24, 45, 71)' : 'rgba(0, 0, 0, 0)', radius: framed ? '16px' : '0px',
    padding: `${mount}px`, holdsProof: true, holdsHeading: false, beats: 3, frameStill: true,
    proofInset: framed ? mount : frame.proofInset, proofNarrower: framed ? 2 * mount : frame.proofNarrower,
    proofX: framed ? frame.proofX : 0, proofWidth: framed ? frame.proofWidth : width }, name + ' booking frame');
  return frame;
}

// The widths checkPages does not visit, where the 1.94fr / 1fr spread leaves the member copy at its
// narrowest (booking fix round, 9 Dec 2026: with a 20 px mount "Booking A17" broke onto two lines
// from 761 to about 900 px and the slip's paper tab rode out onto the mount). "Booking A17" stays on
// one line in both copies, the slip and its tab stay inside the member copy, and the frame keeps its
// 10 px mount.
async function checkBookingWidths(browser, engine) {
  for (const [width, height] of [[761,800], [860,800], [1023,768]]) {
    const context = await browser.newContext({ viewport: {width, height}, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    await settleOpening(page);
    const name = `${engine} ${width}x${height}`;
    const frame = await checkBookingFrame(page, width, name);
    const ledger = await page.evaluate(() => {
      const box = el => el.getBoundingClientRect();
      const lines = el => { const range = document.createRange(); range.selectNodeContents(el); return range.getClientRects().length; };
      const member = box(document.querySelector('#booking .member-copy')), slip = document.querySelector('#booking .ledger-slip');
      const tabTop = box(slip).top + parseFloat(getComputedStyle(slip, '::before').top);
      return { numbers: [...document.querySelectorAll('#booking .print-head > :last-child')].map(el => [el.textContent, lines(el)]),
        tabInside: tabTop >= member.top - .5, slipInside: box(slip).left >= member.left - .5 && box(slip).right <= member.right + .5,
        sideways: document.documentElement.scrollWidth > innerWidth };
    });
    assert.deepEqual(ledger, { numbers: [['Booking A17', 1], ['Booking A17', 1]], tabInside: true, slipInside: true, sideways: false }, name + ' booking ledger');
    report.push({ engine, bookingWidth: width, bookingFrame: frame });
    await context.close();
  }
}

async function checkPages(browser, engine) {
  for (const [width, height] of sizes) {
    const phone = width < 500;
    const context = await browser.newContext({ viewport: {width, height}, hasTouch: phone, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
    await page.goto(url, {waitUntil:'networkidle'});
    await page.evaluate(() => document.fonts.ready);
    await settleOpening(page);
    const prefix = engine === 'chromium' ? '' : engine + '-';
    const name = prefix + (phone ? 'phone-' : 'desktop-') + width + 'x' + height;
    await page.screenshot({path:join(out, name + '.png')});
    const result = { engine, width, height };
    assert.equal(await page.locator('h1').count(), 1);
    if (engine === 'chromium' && width === 1440) result.publication = await checkPublication(page);
    const ledger = page.locator('.ledger-slip');
    const customer = await page.locator('.cover-account p').boundingBox();
    result.customerBottom = Math.round(customer.y + customer.height);
    assert.ok(result.customerBottom <= height, 'The ownership line falls below the fold at ' + name);
    await checkRecords(page, name);
    await checkWordmarkFrames(page, name);
    const opening = page.locator('.cover .brief-opening:visible');
    assert.equal(await opening.count(), 2);
    const [introduction, origin] = await opening.allInnerTexts();
    assert.match(introduction, /Kontorship is a buying alliance/i);
    assert.match(introduction, /book space on ships/i);
    assert.match(introduction, /pool.*bookings.*negotiate rates/i);
    assert.match(introduction, /independent.*name and customers/i);
    assert.match(origin, /grain.*dried cod.*Bergen.*Kontor.*partnership.*buy freight together/i);
    assert.equal(await opening.locator('[lang="de"]').innerText(), 'Kontor');
    // The Hansa source moved with the history into the story sheet (Name step, Proof B): same href,
    // read from the closed dialog (#history .source-link no longer exists).
    assert.equal(await opening.getByRole('link').getAttribute('href'), await page.locator('dialog[data-sheet="story"] .source-link').first().getAttribute('href'));
    assert.ok((await opening.getByRole('link').boundingBox()).height >= 24);
    const leadBox = await opening.first().boundingBox();
    const originBox = await opening.last().boundingBox();
    // The introduction and the name story share one edge (column 5 on desktop, the margin on
    // phones), and the story follows the booking strip on every screen.
    const cover = await page.locator('.case-cover').boundingBox();
    assert.ok(Math.abs(originBox.x - leadBox.x) <= 1, 'The name story starts on the introduction\'s edge');
    assert.ok(originBox.y - (cover.y + cover.height) >= 26, 'Allow room before the name story');
    assert.deepEqual(await page.locator('.folio-mast nav a').allTextContents(),
      ['Logo', 'Colours', 'Type', 'Marks', 'Booking', 'Name', 'Design reference', 'Founding seats']);
    if (phone) {
      for (const selector of ['.document-line', 'p']) {
        const row = page.locator('.cover-entries ' + selector);
        const [carrier, account] = await Promise.all([row.first().boundingBox(), row.last().boundingBox()]);
        assert.ok(Math.abs(carrier.y - account.y) <= 1, 'The two booking records share rows on phones');
      }
    } else {
      // Collins' facts column: the chapters, by their own titles, beside the story.
      const contents = page.locator('.cover-contents a');
      assert.deepEqual(await contents.evaluateAll(links => links.map(link => link.getAttribute('href'))),
        ['#identity', '#colours', '#typefaces', '#marks', '#membership', '#history']);
      const label = await page.locator('.cover-label').boundingBox();
      assert.ok(Math.abs((await contents.first().boundingBox()).x - label.x) <= 1, 'The contents share the label\'s edge');
    }
    const fill = await opening.last().evaluate(el => ({ marked: el.hasAttribute('data-ink-fill'), name: getComputedStyle(el.querySelector('.ink-fill') || el).animationName }));
    assert.ok(fill.marked);
    if (engine === 'chromium' && !phone) assert.equal(fill.name, 'ink-fill', 'The name story fills with ink as it is read');
    assert.equal(await opening.last().evaluate(el => getComputedStyle(el).fontFamily),
      await opening.first().evaluate(el => getComputedStyle(el).fontFamily));
    const storyType = await opening.first().evaluate(el => {
      const style = getComputedStyle(el);
      const reference = getComputedStyle(document.querySelector('.case-verdict .brief-opening'));
      return { family: style.fontFamily, matchesReference: style.fontFamily === reference.fontFamily && style.fontWeight === reference.fontWeight };
    });
    assert.ok(storyType.family.includes('Newsreader Deck') && storyType.matchesReference);
    assert.ok(await page.locator('.cover-plate .cover-mark').isVisible());
    const example = page.locator('.case-cover > figcaption:first-child');
    const exampleLink = example.getByRole('link', {name:'See both copies'});
    assert.match(await example.innerText(), /^A17 is our sample booking number for one container\./);
    assert.equal(await exampleLink.getAttribute('href'), '#booking');
    assert.ok((await exampleLink.boundingBox()).height >= 24);
    assert.ok((await example.boundingBox()).y < (await page.locator('.cover-carrier').boundingBox()).y);
    assert.deepEqual(await page.locator('.cover-entries .document-line > :last-child').allTextContents(), ['Booking A17', 'Booking A17']);
    assert.ok(await page.locator('.cover-word').isVisible());
    for (const id of ['identity','colours','typefaces','marks']) {
      const chapter = page.locator('#' + id);
      assert.ok(await chapter.locator('h2').isVisible());
      assert.equal(await chapter.evaluate(el => Boolean(el.closest('details'))),false);
    }
    assert.equal(await page.locator('.member-note').count(),1);
    const invoice = await page.locator('.record-view:visible').innerText();
    for (const field of ['Member invoice','A17','Asia to Europe','One full container']) assert.ok(invoice.includes(field));
    const table = page.getByRole('table', {name:'Booking slip and invoice compared'});
    const cells = await table.locator('tbody tr').evaluateAll(rows => rows.map(row => [...row.cells].map(cell => cell.textContent)));
    assert.deepEqual(cells, [
      ['Booking number','A17','A17'], ['Trade lane','Asia to Europe','Asia to Europe'],
      ['Freight billed','One full container','One full container'],
    ]);
    const laneTitle = page.locator('.type-edition .terms-body h3');
    assert.equal(await laneTitle.innerText(), cells[1][1]);
    // On phones each document is followed by its own caption (QA owner-rule pass, 9 Dec 2026: one
    // figcaption for both put the two captions after both documents): the terms sheet, its caption,
    // the block interval (32), the invoice, its caption. The reading order is checked in
    // check-brand-spacing, in the page and in the accessibility tree.
    if (phone) {
      const sheet = await page.locator('.type-edition .terms-body').boundingBox();
      const sheetCaption = await page.locator('.type-doc:first-child > figcaption').boundingBox();
      const portal = await page.locator('.type-edition .portal-specimen').boundingBox();
      const caption = await page.locator('.type-doc:last-child > figcaption').boundingBox();
      assert.ok(Math.abs(sheetCaption.y - (sheet.y + sheet.height)) <= 1, 'The terms sheet\'s caption follows the terms sheet on phones');
      const gap = portal.y - (sheetCaption.y + sheetCaption.height);
      assert.ok(Math.abs(gap - 32) <= 1, `The invoice follows the terms sheet's caption by the block interval on phones (${gap})`);
      assert.ok(Math.abs(caption.y - (portal.y + portal.height)) <= 1, 'The invoice\'s caption follows the invoice on phones');
    }
    // The Type panel (brand-case.css section 6; Proof B rulings, 9 Dec 2026). The heading and lead
    // stand on the chapter's paper above it (owner, design-review: "Set each chapter heading directly
    // on its chapter's ground"): nothing between the heading and the section paints a ground, and the
    // panel starts below the lead. The panel is --surface with the card radius and reaches the same
    // distance past the wrap on both sides; the documents on it are paper. One chapter interval from
    // the Colours chapter's content (its padding edge, so the reel's decision 8 cannot move it) to the
    // heading, and from the panel's foot, the chapter's lowest content, to the Marks heading.
    const typePanel = await page.locator('#typefaces .case-panel').evaluate(el => {
      const cs = getComputedStyle(el), r = el.getBoundingClientRect(), wrap = el.parentElement.getBoundingClientRect();
      const title = document.getElementById('typefaces-title');
      const colours = document.querySelector('#colours');
      const lastColours = colours.getBoundingClientRect().bottom - parseFloat(getComputedStyle(colours).paddingBottom);
      const grounds = [];
      for (let node = title; node !== el.parentElement; node = node.parentElement) grounds.push(getComputedStyle(node).backgroundColor);
      const head = title.parentElement.getBoundingClientRect();
      // --m is a clamp() the computed style does not resolve: measure it.
      const ruler = document.createElement('div'); ruler.style.width = 'var(--m)'; el.parentElement.append(ruler);
      const m = ruler.getBoundingClientRect().width; ruler.remove();
      return { ground: cs.backgroundColor, radius: cs.borderTopLeftRadius,
        holdsHeading: el.contains(title), headingGrounds: [...new Set(grounds)], belowHead: r.top - head.bottom,
        bleed: [wrap.left - r.left, r.right - wrap.right], halfMargin: m / 2,
        padTop: el.querySelector('.terms-body').getBoundingClientRect().top - r.top,
        // The two captions, one per document since the caption interleave, share the panel's last row.
        padBottom: r.bottom - Math.max(...[...el.querySelectorAll('.type-doc > figcaption')].map(caption => caption.getBoundingClientRect().bottom)),
        interval: title.getBoundingClientRect().top - lastColours,
        intervalOut: document.getElementById('marks-title').getBoundingClientRect().top - r.bottom,
        docs: [...el.querySelectorAll('.terms-body, .portal-specimen')].map(d => getComputedStyle(d).backgroundColor) };
    });
    assert.equal(typePanel.ground, 'rgb(241, 239, 233)');
    assert.equal(typePanel.radius, '16px');
    assert.equal(typePanel.holdsHeading, false, 'The Type heading stands on the chapter paper, not on the panel');
    assert.deepEqual(typePanel.headingGrounds, ['rgba(0, 0, 0, 0)'], 'Nothing paints a second tone behind the Type heading');
    // --s-head, the head-to-content gap of every chapter, to the panel's edge; inside it 56 / 28, half
    // Collins' 112 (Proof B rulings: "not 112"); and half the page margin past the wrap on each side,
    // the bleed that waits on the owner (brand-case.css section 6; type-marks fix, 9 Dec 2026).
    assert.ok(Math.abs(typePanel.belowHead - (phone ? 32 : 64)) <= 1, `The panel starts --s-head below the Type heading and lead (${typePanel.belowHead})`);
    assert.ok(Math.abs(typePanel.padTop - (phone ? 28 : 56)) <= 1 && Math.abs(typePanel.padBottom - (phone ? 28 : 56)) <= 1,
      `The Type panel's padding is 56 / 28 above and below (${typePanel.padTop}, ${typePanel.padBottom})`);
    assert.deepEqual(typePanel.docs, ['rgb(250, 249, 245)', 'rgb(250, 249, 245)'], 'Documents are paper on the panel');
    assert.ok(typePanel.bleed.every(b => Math.abs(b - typePanel.halfMargin) <= 1), `The Type panel reaches half the page margin past the wrap (${typePanel.bleed}, ${typePanel.halfMargin})`);
    assert.ok(Math.abs(typePanel.interval - (phone ? 112 : 224)) <= 2, 'One chapter interval from the colours chapter to the Type heading');
    assert.ok(Math.abs(typePanel.intervalOut - (phone ? 112 : 224)) <= 2, 'One chapter interval from the Type panel to the Marks heading');
    result.typePanel = { interval: typePanel.interval, intervalOut: typePanel.intervalOut };
    // Meeting (Proof B, plan section 10; brand-case.css section 10): one block centred in columns 3
    // to 10, the photograph at most 768 px (its 2x) in its native 3:2 with the card radius, the
    // heading over it on the chapter's paper. The heading leads now, so the chapter interval runs from
    // the Name chapter's content (its padding edge, the wool's or the segments' foot) to the heading's
    // cap: 224 / 112 as the photograph's top had before (re-measured, 9 Dec 2026), split evenly at the
    // navy edge. Still no data-nav-chapter, so the mast keeps Name current through it. The three text
    // edges are in check-brand-spacing; the aperture in check-brand-arrival.
    const meeting = await page.locator('#member-meeting').evaluate(section => {
      const visual = section.querySelector('.meeting-visual'), v = visual.getBoundingClientRect(), cs = getComputedStyle(visual);
      const title = document.getElementById('meeting-title'), history = document.getElementById('history');
      const wrap = document.getElementById('identity').getBoundingClientRect();
      const gut = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gut'));
      const column = (wrap.width - 11 * gut) / 12;
      const grounds = [];
      for (let node = title; node !== section.parentElement; node = node.parentElement) grounds.push(getComputedStyle(node).backgroundColor);
      return { nav: section.hasAttribute('data-nav-chapter'), width: v.width, ratio: v.width / v.height, radius: cs.borderTopLeftRadius,
        // The block's centre against the centre of columns 3 to 10 (the whole wrap on phones).
        centre: (v.left + v.right) / 2 - (wrap.left + wrap.right) / 2,
        span: 8 * column + 7 * gut,
        caption: section.querySelector('figcaption').textContent.trim(), titleVisible: title.checkVisibility(), inDetails: !!title.closest('details'),
        interval: title.getBoundingClientRect().top - (history.getBoundingClientRect().bottom - parseFloat(getComputedStyle(history).paddingBottom)),
        navyToCap: title.getBoundingClientRect().top - history.getBoundingClientRect().bottom,
        titleFirst: title.getBoundingClientRect().bottom <= v.top, headingGrounds: [...new Set(grounds)],
        beats: section.querySelectorAll('[data-brand-beat], [data-brand-follow]').length };
    });
    assert.equal(meeting.nav, false, 'The meeting is not a chapter of the mast');
    assert.ok(meeting.width <= 768.5, `The conference photograph stays within 768 px (${meeting.width})`);
    if (!phone) assert.ok(Math.abs(meeting.width - Math.min(768, meeting.span)) <= 1, `The conference photograph spans columns 3 to 10, up to 768 px (${meeting.width}, ${meeting.span})`);
    assert.ok(Math.abs(meeting.centre) <= 1, `The meeting block is centred on the grid (${meeting.centre})`);
    assert.ok(Math.abs(meeting.ratio - 1.5) <= .01, `The conference photograph keeps its 3:2 (${meeting.ratio})`);
    assert.equal(meeting.radius, '16px', 'The conference photograph takes the card radius');
    assert.equal(meeting.caption, 'Concept image of a Kontorship member conference.');
    assert.ok(meeting.titleVisible && !meeting.inDetails && meeting.titleFirst, 'The meeting heading stands over the photograph, outside Design reference');
    assert.deepEqual(meeting.headingGrounds, ['rgba(0, 0, 0, 0)'], 'Nothing paints a second tone behind the meeting heading');
    // The heading and lead (one beat) and the caption: the live page's, back on 10 Dec 2026 (owner: "i
    // liked more the old version with animations"), which undid decision 1's retirement.
    assert.equal(meeting.beats, 2, 'The meeting\'s two beats, its heading and lead, and its caption');
    assert.ok(Math.abs(meeting.interval - (phone ? 112 : 224)) <= 2, `One chapter interval from the Name chapter to the meeting heading (${meeting.interval})`);
    assert.ok(Math.abs(meeting.navyToCap - (phone ? 56 : 112)) <= 1, `The interval splits evenly at the navy edge (${meeting.navyToCap})`);
    result.meeting = { width: meeting.width, interval: meeting.interval };
    const invoiceType = await table.locator('td').first().evaluate(el => ({
      family:getComputedStyle(el).fontFamily, size:parseFloat(getComputedStyle(el).fontSize),
    }));
    assert.ok(invoiceType.family.includes('Switzer') && invoiceType.size >= 14);
    assert.ok((await laneTitle.evaluate(el=>parseFloat(getComputedStyle(el).fontSize))) > 2 * invoiceType.size);
    const receiptLog = page.locator('.receipt-history li');
    assert.equal(await page.locator('.desk-receipt h3').innerText(), 'Booking A17');
    assert.match(await receiptLog.first().innerText(),/Booking sent/);
    assert.match(await receiptLog.last().innerText(),/Booking received[\s\S]*Now counted/);
    const receiptColours = await receiptLog.evaluateAll(rows=>rows.map(row=>getComputedStyle(row,'::before').backgroundColor));
    assert.deepEqual(receiptColours,['rgba(0, 0, 0, 0)','rgb(236, 159, 24)']);
    const receiptGround = await page.locator('.desk-receipt').evaluate(el=>getComputedStyle(el).backgroundColor);
    assert.equal(receiptGround,'rgb(15, 34, 56)');
    assert.equal(await page.locator('.terms-signature').evaluate(el=>getComputedStyle(el).backgroundColor), receiptGround);
    assert.equal(await page.locator('.retained-entry').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(250, 249, 245)');
    Object.assign(result, {invoiceType, receiptColours});
    const initial = page.locator('.initial-plate .initial-print').first();
    const impression = page.locator('.initial-plate .initial-print').last();
    const drawnK = await initial.locator('path').getAttribute('d');
    assert.ok(drawnK.length > 100);
    assert.equal(await impression.locator('path').getAttribute('d'), 'M0 0H1600V1600H0Z ' + drawnK);
    // The two prints sit in equal fractional columns of the Logo card row, so their widths can
    // differ by a layout sub-pixel (121.6875 against 121.703125 at 1440); the rule is "the same size".
    assert.ok(Math.abs((await initial.boundingBox()).width - (await impression.boundingBox()).width) < 0.05);
    assert.equal((await page.locator('#identity .booking-imprint .booking-stamp').boundingBox()).width,16);
    assert.match(await page.locator('#identity .booking-imprint').innerText(),/Booking A17/);
    assert.ok(await page.locator('.voice-credit .voice-word[aria-label="Kontorship"]').isVisible());
    assert.match(await page.locator('.voice-credit').innerText(), /with/);
    assert.equal(await page.locator('#reference').getAttribute('open'),'');
    assert.ok(await page.locator('.master-art').first().isVisible());
    assert.equal(await page.locator('.member-note .mark').evaluate(el=>el.getBoundingClientRect().width),16);
    const signature = await page.locator('.member-note .letter-seal').evaluate(el => {
      const square = el.querySelector('svg').getBoundingClientRect();
      const credit = el.querySelector('span').getBoundingClientRect();
      return { nextTo: credit.left >= square.right, startsOnSameLine: Math.abs(credit.top-square.top)<2 };
    });
    assert.deepEqual(signature,{nextTo:true, startsOnSameLine:true});
    result.logoRow = await checkLogoRow(page, name);
    const fonts = await page.locator('.terms-body h3,.record-views label').evaluateAll(nodes => nodes.map(n=>getComputedStyle(n).fontFamily));
    assert.match(fonts[0],/Newsreader/);
    assert.ok(fonts.slice(1).length && fonts.slice(1).every(name=>name.includes('Switzer')));
    const horizontalLeaks = await page.evaluate(() => {
      const leaks = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode, parent = node.parentElement;
        if (!node.textContent.trim() || !parent || parent.closest('script,style,svg,.vh,.skip,[hidden],[aria-hidden=true]')) continue;
        // The cover strip and the sideways card rows scroll on purpose; text inside them is reached by
        // scrolling the row. A card row has to be reachable by keyboard too (checkLogoRow).
        const scroller = parent.closest('[data-strip], .card-row');
        if (scroller && getComputedStyle(scroller).overflowX === 'auto') {
          if (!scroller.matches('.card-row') || (scroller.tabIndex === 0 && scroller.getAttribute('role') === 'group'
            && scroller.hasAttribute('aria-labelledby') && getComputedStyle(scroller).scrollSnapType === 'x mandatory')) continue;
        }
        if (parent.closest('details:not([open])') && !parent.closest('summary')) continue;
        const range = document.createRange(); range.selectNodeContents(node);
        for (const r of range.getClientRects()) if (r.width && (r.left < -1 || r.right > innerWidth+1)) leaks.push(node.textContent.trim());
      }
      return leaks;
    });
    assert.deepEqual(horizontalLeaks, [], name + ' text reflow');

    if (width === 1440 || width === 390) await checkStrip(page, phone, name);
    if (width === 1440 || width === 390) result.colours = await checkReel(page, phone, name);
    const action = page.locator('[data-proof-toggle]');
    assert.deepEqual(await page.locator('#booking .print-head > :last-child').allTextContents(), ['Booking A17', 'Booking A17']);
    const follow = page.locator('.colour-follow');
    if (phone) await follow.tap(); else { await follow.focus(); await page.keyboard.press('Enter'); }
    await page.waitForURL(u => u.hash === '#booking');
    // The link still lands on the figure (Proof B rulings), and #booking's scroll margin carries the
    // mount, so the frame's top edge and rounded corners clear the mast as the spread's edge did
    // (booking fix round, 9 Dec 2026: it sat 10 px under the mast at 1440).
    await page.waitForFunction(() => { const top = document.querySelector('#booking').getBoundingClientRect().top;
      const still = window.__bookingTop === top; window.__bookingTop = top; return still; }, null, { polling: 100, timeout: 5000 });
    const landing = await page.evaluate(() => ({ mast: document.querySelector('.folio-mast').getBoundingClientRect().bottom,
      frame: document.querySelector('#membership .booking-frame').getBoundingClientRect().top,
      proof: document.querySelector('#booking').getBoundingClientRect().top }));
    assert.equal(Math.round(landing.proof - landing.frame), width <= 420 ? 0 : width < 1024 ? 10 : 20, name + ' #booking sits one mount inside its frame');
    assert.ok(landing.frame - landing.mast >= 20, `${name} the booking frame lands ${Math.round(landing.frame - landing.mast)} px under the mast`);
    await action.scrollIntoViewIfNeeded();
    const start = await page.locator('[data-traveller]').getAttribute('transform');
    const still = await ledger.boundingBox();
    if (phone) {
      const control = await action.boundingBox();
      const drawing = await page.locator('.carrier-copy').boundingBox();
      assert.ok(control.y >= drawing.y + drawing.height - 1 && control.y + control.height <= still.y);
    }
    if (phone) await action.tap(); else { await action.focus(); await page.keyboard.press('Space'); }
    await page.waitForTimeout(420);
    const mid = await page.locator('[data-traveller]').getAttribute('transform');
    assert.notEqual(start, mid, name + ' booking should move');
    assert.equal(await page.locator('[data-receipt-label]').innerText(),'Adding to the pool');
    assert.deepEqual(await ledger.boundingBox(), still, name + ' ledger during movement');
    await page.locator('.has-receipt').waitFor();
    assert.deepEqual(await ledger.boundingBox(), still, name + ' ledger at receipt');
    assert.equal(await page.locator('[data-slot-end]').innerText(), 'Booking received');
    assert.match(await page.getByRole('status').innerText(), /customer ledger stays/);
    if (engine === 'chromium' && width === 1440) await page.screenshot({path:join(out,'booking-received.png')});
    await action.click(); await page.waitForTimeout(160); await action.click();
    await page.locator('.has-receipt').waitFor();
    await page.emulateMedia({reducedMotion:'reduce'});
    await action.click();
    assert.equal(await page.locator('[data-traveller]').getAttribute('transform'), start);
    await action.click();
    assert.ok(await page.locator('.has-receipt').count(), name + ' immediate reduced-motion selection');
    await action.click();
    await page.emulateMedia({reducedMotion:'no-preference'});
    result.stationaryLedger = true;
    // The booking's frame (brand-case.css section 8; Proof B rulings, 9 Dec 2026): a rounded
    // night-surface mount, 20 px round the spread from 1024 px and 10 px from 421 to 1023; below
    // 421 px it dissolves so the proof keeps today's full width, edge to edge. The heading stands
    // outside it on the chapter's navy; the heading and the booking's two halves are beats again, the
    // frame never (owner, 10 Dec 2026, undoing decision 1 here).
    result.bookingFrame = await checkBookingFrame(page, width, name);

    await checkChapterLink(page, phone, 'identity');
    await checkChapterLink(page, phone, 'marks');
    const marks = page.locator('#marks');
    assert.deepEqual(await marks.locator('.post-cities > span').allTextContents(), ['Bergen','Novgorod','London','Bruges']);
    const shapes = ['held','member'];
    // The trading-post drawing carries its four posts as separate contours (one per city since
    // 23958e3); joined, they are the mark's own path.
    const enlarged = await marks.locator('.post-drawing').evaluateAll(drawings => drawings.map(drawing =>
      [...drawing.querySelectorAll('path')].map(path => path.getAttribute('d')).join('')));
    assert.deepEqual(enlarged, shapes.map(shape => drawFourPosts(shape,32).posts));
    const printWidth = (await marks.locator('.post-drawing svg').first().boundingBox()).width;
    assert.ok(printWidth >= 54,'The enlarged forms should be readable alongside the four places');
    const rows = marks.locator('.booked-volume dl');
    const working = await rows.locator('svg').evaluateAll(marks => marks.map(mark => ({
      width:mark.getBoundingClientRect().width, height:mark.getBoundingClientRect().height,
      path:mark.querySelector('path').getAttribute('d'),
    })));
    assert.deepEqual(working, shapes.map(shape => ({width:16,height:16,path:drawFourPosts(shape,16).posts})));
    assert.deepEqual(await rows.locator('dt').allTextContents(), ['Alliance volume','Your contribution']);
    assert.match(await rows.locator('dd').last().innerText(),/Booking A17.*One full container/);
    if (phone) {
      for (const row of await rows.locator(':scope > div').all()) {
        const label = await row.locator('dt').boundingBox();
        const value = await row.locator('dd').boundingBox();
        assert.ok(value.y >= label.y + label.height - 1, 'On narrow records the value belongs beneath its own label');
      }
    }
    // The Marks row (brand-case.css section 7): the post card on the night surface, both cards on
    // the card radius, the volume card keeping its 1 px --night-field edge. The four registration
    // contours that settle are still there. Type and Marks have the live page's beats again (owner,
    // 10 Dec 2026, undoing decision 1's "no beat"): Type's head, terms sheet, portal and their two
    // captions, Marks' head and volume card; check-brand-arrival.mjs times them.
    assert.deepEqual(await page.evaluate(() => ({
      card: getComputedStyle(document.querySelector('#marks .post-pair')).backgroundColor,
      radii: [...document.querySelectorAll('#marks .post-pair, #marks .volume-sheet')].map(e => getComputedStyle(e).borderTopLeftRadius),
      edge: (s => `${s.borderTopWidth} ${s.borderTopColor}`)(getComputedStyle(document.querySelector('#marks .volume-sheet'))),
      beats: document.querySelectorAll(':is(#typefaces, #marks) :is([data-brand-beat], [data-brand-follow])').length,
      settle: document.querySelectorAll('#marks [data-brand-arrival="posts"] .post-registration path').length })),
      { card: 'rgb(24, 45, 71)', radii: ['16px', '16px'], edge: '1px rgb(127, 142, 159)', beats: 7, settle: 4 });
    // Side by side, the source link under the post card and the volume caption share their first
    // baseline (owner, design-review: "In rows with separate columns ... check the first baselines
    // together"); the boxes differ by 4 px for it (brand-case.css section 7; type-marks fix, 9 Dec).
    if (!phone) {
      const captionBaselines = await page.evaluate(() => ['.post-proof figcaption', '.volume-proof figcaption'].map(selector => {
        const caption = document.querySelector(selector), mark = document.createElement('span');
        mark.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
        const walker = document.createTreeWalker(caption, NodeFilter.SHOW_TEXT); let text;
        while ((text = walker.nextNode()) && !text.data.trim());
        text.parentNode.insertBefore(mark, text); const y = mark.getBoundingClientRect().bottom; mark.remove();
        return y;
      }));
      assert.ok(Math.abs(captionBaselines[0] - captionBaselines[1]) <= 1, `The Marks captions share a first baseline (${captionBaselines})`);
    }
    result.workingMarks = working.map(mark => ({width:mark.width, impressions:mark.path.match(/M/g).length}));
    const records = page.locator('.record-views input');
    assert.ok(await records.nth(1).isChecked());
    await records.first().check();
    await records.first().focus();
    await page.keyboard.press('ArrowRight');
    assert.ok(await records.nth(1).isChecked());
    assert.match(await page.locator('.record-view:visible').innerText(), /Booking number/);
    if (phone) await records.nth(2).tap(); else await page.keyboard.press('ArrowRight');
    assert.ok(await records.nth(2).isChecked());
    const portalVolume = page.locator('.record-view:visible .booked-volume');
    assert.equal(await portalVolume.locator('dl').textContent(),await rows.textContent());
    assert.deepEqual(await portalVolume.locator('svg path').evaluateAll(paths => paths.map(path => path.getAttribute('d'))),working.map(mark => mark.path));
    await records.nth(1).check();
    // Bruges, or Bergen if the pass has already printed Bruges: a check on the checked radio sends no
    // change, so it would prove nothing (name fix round, 9 Dec 2026).
    const pick = await page.locator('.post__btn input[value="bruges"]').isChecked() ? 'bergen' : 'bruges';
    await page.locator(`.post__btn input[value="${pick}"]`).check();
    assert.equal(await page.locator(`[data-print="${pick}"]`).evaluate(el => getComputedStyle(el).opacity), '1');
    // A post is the reader's own choice (Proof B, decision 9): its segment is current and the pass
    // has stopped for good.
    assert.deepEqual(await page.evaluate(() => ({ current: document.querySelector('.story-segment[aria-current="true"]')?.dataset.storyCity,
      state: document.getElementById('history').dataset.storyState })), { current: pick, state: 'chosen' }, name + ' a post chooses its segment');
    await page.locator('.post__btn input[value="london"]').check();

    // Inside Design reference, the mast names it (it has its own link since the Collins mast).
    await page.locator('#type-title').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('.folio-mast nav a[aria-current="location"]')?.hash === '#reference');
    if (width === 390) result.motionClips = await checkFilms(page);
    result.ratios = await palette(page);
    assert.deepEqual(result.ratios.map(c => c.ratio), [16.89, 7.3, 15.26]);
    const logoWidths = await page.locator('.handling-list .working-square,.handling-list .working-word,.handling-list .minimum-square,.handling-list dt:not(.crowded-word) .minimum-word')
      .evaluateAll(els => els.map(el => Math.round(el.getBoundingClientRect().width)));
    assert.deepEqual(logoWidths, [28,124,16,96]);
    Object.assign(result, {logoWidths});
    const sizesOfSigns = await page.locator('.sign-run svg').evaluateAll(els => [...new Set(els.map(el => el.getBoundingClientRect().width))]);
    assert.deepEqual(sizesOfSigns, [12,16]);

    // Visit each chapter to exercise intrinsic image sizes, lazy paint, and both directions of travel.
    // The chapters only: the gallery sheet's heading lives in a closed dialog.
    for (const heading of await page.locator('.brand-folio h2').all()) await heading.scrollIntoViewIfNeeded();
    await page.locator('footer').scrollIntoViewIfNeeded();
    assert.ok(await page.locator('footer a[href="/legal/"]').isVisible());
    // Only pictures that are drawn: one that is not (the closed gallery sheet, the phone card's other
    // strip photographs) never loads lazily, so its decode never settles; checkStrip covers the sheet.
    // A drawn picture that never decodes fails by name instead of holding the check.
    await page.evaluate(async () => {
      await Promise.all([...document.images].filter(img=>img.currentSrc && img.getClientRects().length).map(img=>Promise.race([
        img.decode().catch(error => { throw new Error('Failed to decode ' + img.currentSrc + ': ' + error.message); }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Never decoded: ' + img.currentSrc)), 15000)),
      ])));
      window.scrollTo(0,0);
    });
    assert.equal(await page.evaluate(() => scrollY), 0);
    if (width === 1440 || width === 320) {
      result.referenceAxe = await audit(page);
      assert.deepEqual(result.referenceAxe, [], name + ' WCAG expanded');
    }
    await page.evaluate(() => scrollTo(0,0));
    if (engine === 'chromium') await page.screenshot({path:join(out,name+'-full.png'),fullPage:true});
    await toggleDetails(page, '#reference', phone);
    assert.equal(await page.locator('#reference').getAttribute('open'),null);
    assert.equal(await page.locator('.master-art').first().isVisible(),false);
    if (width === 1440 || width === 320) {
      result.axe = await audit(page);
      assert.deepEqual(result.axe, [], name + ' WCAG');
    }
    // The letter's round trip, restored from 23958e3 (decision 7, owner 9 Dec 2026: the member letter
    // stays in Design reference): the link under the Logo row reopens the folded reference around the
    // letter and lands on it, and the letter's own link goes back up to the logo.
    const letterLink = page.locator('.logo-example-link');
    if (phone) await letterLink.tap();
    else { await letterLink.focus(); await page.keyboard.press('Enter'); }
    await page.locator('#letter').waitFor({state:'visible'});
    assert.equal(await page.locator('#reference').getAttribute('open'),'');
    assert.ok(await page.locator('#letter').evaluate(el=>el.getBoundingClientRect().top < innerHeight));
    const back = page.locator('#letter a[href="#identity"]');
    if (phone) await back.tap();
    else { await back.focus(); await page.keyboard.press('Enter'); }
    await page.waitForURL(u => u.hash === '#identity');
    const closing = page.locator('.brand-folio > :last-child');
    assert.equal(await closing.getAttribute('id'), 'founding');
    assert.ok(await closing.getByRole('heading', { level: 2 }).isVisible());
    const takeaway = closing.locator('.brief-opening');
    const closingCopy = await takeaway.innerText();
    assert.match(closingCopy, /Kontorship/);
    assert.match(closingCopy, /your customer/i);
    assert.equal(await takeaway.evaluate(el => getComputedStyle(el).fontFamily),
      await opening.first().evaluate(el => getComputedStyle(el).fontFamily));
    assert.equal(await closing.locator('figure').count(), 0, 'The closing is text only');
    // The last button opens the Kontorship website (owner, 2026-12-08), at its first screen.
    result.application = await closing.locator('.btn').innerText();
    assert.equal(result.application.trim(), 'Open the Kontorship website');
    await page.locator('#founding .btn').click();
    await page.waitForURL(u => u.pathname === '/' && u.hash === '');
    await page.locator('#hero-h').waitFor({ state: 'visible' });
    assert.deepEqual(errors, [], name + ' runtime and requests');
    result.errors = errors;
    report.push(result);
    console.log(name + ' passed');
    await context.close();
  }
}

// Serve the page with extra CSS, the way a reader's own settings would change it.
async function withCss(context, css) {
  await context.route(u => new URL(u).pathname.endsWith('/brand/'), async route => {
    const r = await route.fetch();
    await route.fulfill({ response: r, body: (await r.text()).replace('</head>', `<style>${css}</style></head>`), headers: { ...r.headers(), 'content-encoding': '' } });
  });
}

// A reader's own text size and colours (the 2026-12-08 sweep): a 24 px minimum font size broke two
// mast links over two lines into the folio name; 200 % text pushed the last button past a phone's
// edge; forced colours drew the desktop strip's border through the caption above it.
async function checkReaderSettings(browser, engine) {
  for (const [width, height] of [[1440,900], [1280,800]]) {
    const context = await browser.newContext({ viewport: {width, height} });
    await withCss(context, '.folio-mast :is(a, span, summary) { font-size: 24px !important; }');
    const page = await context.newPage();
    await page.goto(url);
    await settleOpening(page);
    const mast = await page.evaluate(() => {
      const m = document.querySelector('.folio-mast'), cs = getComputedStyle(m), box = m.getBoundingClientRect();
      const name = document.querySelector('.folio-name').getBoundingClientRect();
      const links = [...m.querySelectorAll('nav a')].filter(a => a.getClientRects().length).map(a => a.getBoundingClientRect());
      return { wrapped: links.filter(r => r.height > 24 * 1.6 + 1 && r.height > 46).length, left: Math.min(...links.map(r => r.left)) - name.right,
        over: Math.max(...links.map(r => r.right)) - (box.right - parseFloat(cs.paddingRight)), crowded: m.hasAttribute('data-crowded') };
    });
    const name = `${engine} ${width}x${height} 24 px mast text`;
    assert.equal(mast.wrapped, 0, `${name}: a mast link wraps`);
    assert.ok(mast.left >= 20, `${name}: the links run into the folio name (${mast.left.toFixed(1)} px apart)`);
    assert.ok(mast.over <= 0.5, `${name}: the links run past the mast by ${mast.over.toFixed(1)} px`);
    report.push({ engine, readerSetting: name, crowded: mast.crowded });
    await context.close();
  }
  {
    const context = await browser.newContext({ viewport: {width:390, height:844}, hasTouch: true });
    await withCss(context, 'html { font-size: 200%; }');
    const page = await context.newPage();
    await page.goto(url);
    await settleOpening(page);
    // Only a strip or a card row that scrolls sideways may hold controls past the edge (on phones the
    // strip is a card that does not scroll, so its controls count).
    const wide = await page.evaluate(() => [...document.querySelectorAll('main a, main button')].filter(el => {
      if (!el.getClientRects().length || el.getBoundingClientRect().right <= innerWidth + 0.5) return false;
      const strip = el.closest('[data-strip], .card-row');
      return !(strip && getComputedStyle(strip).overflowX === 'auto');
    }).map(el => el.textContent.trim().slice(0, 40)));
    assert.deepEqual(wide, [], `${engine} 390x844 200 % text: controls run past the edge`);
    report.push({ engine, readerSetting: '200 % text at 390' });
    await context.close();
  }
  {
    // Brand keeps its 16 px corners (decision 10, owner 9 Dec 2026: "yes"). Retired by decision 10:
    // the ?corners=square preview, which squared these. The same seven now hold the card radius, and
    // the pill stays fully round. The Colours window joins them: DESIGN.md's Brand-only exceptions
    // name it among the 16 px pictures, and checkReel reads its shape, clip and film but not its
    // corners (decision 8, owner 10 Dec 2026: back to the film reel, which keeps them).
    const context = await browser.newContext({ viewport: {width:1440, height:900} });
    const page = await context.newPage();
    await page.goto(url);
    await settleOpening(page);
    const radii = await page.evaluate(() => ['#typefaces .case-panel', '.type-panel .terms-body', '.type-panel .portal-specimen', '#marks .post-pair', '#marks .volume-sheet', '#membership .booking-frame', '#member-meeting .meeting-visual', '#colours .reel-window']
      .map(selector => getComputedStyle(document.querySelector(selector)).borderTopLeftRadius));
    assert.deepEqual(radii, Array(8).fill('16px'), `${engine}: the Type panel, Marks cards, booking frame, conference photograph and the reel window take the 16 px corners`);
    assert.equal(await page.locator('#history .case-pill').evaluate(el => getComputedStyle(el).borderTopLeftRadius), '999px', `${engine}: the Name pill is round`);
    report.push({ engine, readerSetting: 'Brand corners on Type, Marks, the booking frame, the meeting and the reel window' });
    await context.close();
  }
  if (engine !== 'webkit') {
    const context = await browser.newContext({ viewport: {width:1440, height:900}, forcedColors: 'active' });
    const page = await context.newPage();
    await page.goto(url);
    await settleOpening(page);
    const strip = await page.evaluate(() => {
      const s = document.querySelector('[data-strip]'), caption = document.querySelector('.cover-example').getBoundingClientRect();
      return { border: parseFloat(getComputedStyle(s).borderTopWidth), top: s.getBoundingClientRect().top, captionBottom: caption.bottom };
    });
    assert.ok(strip.border === 0 || strip.top >= strip.captionBottom, `${engine} forced colours: the strip's border crosses the caption`);
    report.push({ engine, readerSetting: 'forced colours strip' });
    // The Type panel and Marks card edges at desktop too (modes() checks them at 320).
    assert.deepEqual(await page.evaluate(() => ({
      panel: getComputedStyle(document.querySelector('#typefaces .case-panel')).outlineStyle,
      edges: [...document.querySelectorAll('.type-panel :is(.terms-body, .portal-specimen), #marks .post-pair')]
        .map(el => `${getComputedStyle(el).borderTopStyle} ${getComputedStyle(el).borderTopWidth}`) })),
      { panel: 'solid', edges: ['solid 1px', 'solid 1px', 'solid 1px'] }, `${engine} forced colours at 1440: the Type panel and Marks card edges`);
    report.push({ engine, readerSetting: 'forced colours Type panel and Marks cards' });
    await context.close();
  }
}

async function modes(browser, engine) {
  for (const mode of ['no-js','reduced-motion','forced-colours']) {
    if (mode === 'forced-colours' && engine === 'webkit') continue;
    const context = await browser.newContext({ viewport:{width:320,height:568}, javaScriptEnabled:mode!=='no-js',
      reducedMotion: mode==='reduced-motion' ? 'reduce' : 'no-preference', forcedColors: mode==='forced-colours' ? 'active' : 'none' });
    const page = await context.newPage(); await page.goto(url, {waitUntil:'networkidle'});
    await page.screenshot({path:join(out,engine+'-'+mode+'.png')});
    assert.ok(await page.locator('.ledger-fields dd').isVisible());
    assert.ok(await page.locator('.receipt-history li:last-child').isVisible());
    assert.ok(await page.locator('.invoice-check').isVisible());
    assert.ok(await page.locator('#marks .booked-volume').isVisible());
    assert.equal(await page.locator('#marks .post-cities > span:visible').count(),4);
    // The Logo row is the finished row in every reading mode: no settle ever starts, and nothing is
    // left moved or transparent (DESIGN.md build gate: reduced motion leaves nothing translated,
    // no-JS nothing hidden). Forced colours give each card its edge. The cards are beats since the
    // tip-up went (owner, 10 Dec 2026), so the figures are read as well as the faces.
    await page.locator('#identity .card-row').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    const logoCards = await page.locator('#identity .card-row').evaluate(row => ({
      arrived: row.querySelectorAll('.brand-arrived').length > 0
        || [...row.querySelectorAll('.card-track > figure')].some(figure => figure.getAnimations().length || getComputedStyle(figure).translate !== 'none' || getComputedStyle(figure).opacity !== '1'),
      faces: [...row.querySelectorAll('.card-face')].map(face => { const style = getComputedStyle(face);
        return { transform: style.transform, rotate: style.rotate, opacity: style.opacity, animations: face.getAnimations().length, border: style.borderTopWidth }; }),
      captions: [...row.querySelectorAll('.card-track > * > figcaption')].map(caption => [getComputedStyle(caption).opacity, caption.getAnimations().length]),
    }));
    assert.equal(logoCards.arrived, false, engine + ' ' + mode + ' Logo row');
    for (const face of logoCards.faces) {
      assert.deepEqual([face.transform, face.rotate, face.opacity, face.animations], ['none', 'none', '1', 0], engine + ' ' + mode + ' Logo card');
      if (mode === 'forced-colours') assert.equal(face.border, '1px');
    }
    assert.deepEqual(logoCards.captions, logoCards.faces.map(() => ['1', 0]), engine + ' ' + mode + ' Logo captions');
    // The Colours reel in each reading mode (plan section 5; Proof B rulings): without JavaScript the
    // lit still lies over the dusk one; with reduced motion or forced colours the window is open at
    // rest from the first paint (no scroll animation, no travel room) and the lit still comes in,
    // the film never fetched. Retired with the K11 still on 9 Dec 2026 and restored with the film,
    // values unchanged (decision 8, owner 10 Dec 2026: "i liked more the old version with animations").
    const reel = page.locator('#colours .reel-window');
    await reel.scrollIntoViewIfNeeded();
    assert.ok(await reel.isVisible(), engine + ' ' + mode + ' Colours reel');
    if (mode === 'no-js') {
      assert.equal(await page.locator('.reel-still').count(), 1, engine + ' no-js: the lit still');
      // Shown and loaded, not only present: it is lazy, so give it the time a reader would.
      let still;
      for (let tries = 0; tries < 30; tries++) {
        still = await page.locator('.reel-still').evaluate(img => ({ visible: img.checkVisibility() && getComputedStyle(img).opacity === '1',
          loaded: img.complete && img.naturalWidth > 1 }));
        if (still.loaded) break;
        await page.waitForTimeout(100);
      }
      assert.deepEqual(still, { visible: true, loaded: true }, engine + ' no-js: the lit still is shown and loaded');
    } else {
      const rest = await reel.evaluate(w => ({ rest: w.parentElement.hasAttribute('data-reel-rest'), animations: w.getAnimations().length,
        room: getComputedStyle(w.parentElement).paddingBottom, border: getComputedStyle(w).borderTopWidth }));
      assert.deepEqual(rest, { rest: true, animations: 0, room: '0px', border: mode === 'forced-colours' ? '1px' : '0px' }, engine + ' ' + mode + ' Colours reel at rest');
      await page.waitForFunction(() => document.querySelector('.reel-window .pic').classList.contains('is-lit'), null, { timeout: 3000 });
      assert.equal(await page.locator('.reel-window video').getAttribute('src'), null, engine + ' ' + mode + ': the film is never fetched');
    }
    // The Colours row is finished in every reading mode too, as the Logo row is: the receipt and the
    // ledger standing at full ink, their captions shown, the lamp lit (amber in the receipt's own
    // colours), and each card edged in forced colours (colours fix, 9 Dec 2026).
    await page.locator('#colours .colour-row').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    const colourCards = await page.locator('#colours .colour-row').evaluate(row => ({
      arrived: row.querySelectorAll('.brand-arrived').length > 0,
      // Each card is a figure with its own caption since the caption interleave (QA owner-rule pass).
      faces: [...row.querySelectorAll(':scope > .colour-card > .card-face')].map(face => { const style = getComputedStyle(face);
        return { transform: style.transform, rotate: style.rotate, opacity: style.opacity, animations: face.getAnimations().length, border: style.borderTopWidth }; }),
      notes: [...row.querySelectorAll(':scope > .colour-card > figcaption')].map(note => [getComputedStyle(note).opacity, note.getAnimations().length]),
      lamp: row.querySelector('.receipt-history li:last-child').getAnimations({ subtree: true }).length,
    }));
    assert.equal(colourCards.arrived, false, engine + ' ' + mode + ' Colours row');
    assert.equal(colourCards.faces.length, 2, engine + ' ' + mode + ' Colours cards');
    for (const face of colourCards.faces) {
      assert.deepEqual([face.transform, face.rotate, face.opacity, face.animations], ['none', 'none', '1', 0], engine + ' ' + mode + ' Colours card');
      if (mode === 'forced-colours') assert.equal(face.border, '1px');
    }
    assert.deepEqual(colourCards.notes, [['1', 0], ['1', 0]], engine + ' ' + mode + ' Colours captions');
    assert.equal(colourCards.lamp, 0, engine + ' ' + mode + ' Colours lamp at rest');
    // Forced colours drop the Type panel's ground and its documents' paper, and the post card's
    // night surface: the panel keeps an outline (its geometry unmoved), the others a 1 px border
    // (brand-case.css; type-marks fix, 9 Dec 2026).
    if (mode === 'forced-colours') assert.deepEqual(await page.evaluate(() => ({
      panel: getComputedStyle(document.querySelector('#typefaces .case-panel')).outlineStyle,
      edges: [...document.querySelectorAll('.type-panel :is(.terms-body, .portal-specimen), #marks .post-pair')]
        .map(el => `${getComputedStyle(el).borderTopStyle} ${getComputedStyle(el).borderTopWidth}`) })),
      { panel: 'solid', edges: ['solid 1px', 'solid 1px', 'solid 1px'] }, engine + ' forced colours: the Type panel and Marks card edges');
    // The conference photograph is open in every reading mode: no aperture starts, nothing clipped or
    // faded, and forced colours draw its edge (brand-case.css section 10).
    await page.locator('#member-meeting .meeting-visual').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    assert.deepEqual(await page.locator('#member-meeting .meeting-visual').evaluate(v => { const s = getComputedStyle(v);
      return [v.classList.contains('brand-arrived'), v.getAnimations().length, s.clipPath, s.opacity, s.borderTopWidth]; }),
      [false, 0, 'none', '1', mode === 'forced-colours' ? '1px' : '0px'], engine + ' ' + mode + ' conference photograph open');
    if (mode === 'no-js') assert.equal(await page.locator('[data-proof-toggle]').isVisible(), false);
    // Name (Proof B, decision 9): without JavaScript the segments stay hidden and the pill opens the
    // story sheet through its HTML invoker command; with reduced motion or forced colours the four
    // segments choose by hand, London's bar full, with no toggle and no clock.
    const story = await page.evaluate(() => ({ nav: document.querySelector('#history [data-story-nav]').checkVisibility(),
      segments: [...document.querySelectorAll('#history .story-segment')].filter(s => s.checkVisibility()).length,
      toggle: document.querySelector('#history [data-story-toggle]').checkVisibility(),
      fill: document.querySelector('.story-segment[data-story-city="london"]').style.getPropertyValue('--fill'),
      state: document.getElementById('history').dataset.storyState ?? null }));
    if (mode === 'no-js') {
      assert.deepEqual(story, { nav: false, segments: 0, toggle: false, fill: '', state: null }, engine + ' no-js Name segments');
      await page.locator('#history [data-story-open]').click();
      await page.waitForFunction(() => document.querySelector('dialog[data-sheet="story"]').open, null, { timeout: 3000 });
      assert.ok(await page.locator('dialog[data-sheet="story"] .source-link').isVisible(), engine + ' no-js: the pill opens the story sheet');
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('dialog[data-sheet="story"]').open, null, { timeout: 3000 });
    } else assert.deepEqual(story, { nav: true, segments: 4, toggle: false, fill: '1', state: 'chosen' }, engine + ' ' + mode + ' Name is manual only');
    await page.locator('.record-views input[value="1"]').check();
    assert.equal(await page.locator('.view-1').isVisible(), true);
    await page.locator('.post__btn input[value="bergen"]').check();
    assert.equal(await page.locator('[data-print="bergen"]').evaluate(el => getComputedStyle(el).opacity), '1');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth), 320);
    assert.equal(await page.locator('#reference').getAttribute('open'),'');
    await page.locator('#reference > summary').click();
    assert.equal(await page.locator('.master-art').first().isVisible(),false);
    await page.locator('#reference > summary').click();
    assert.ok(await page.locator('.master-art').first().isVisible());
    report.push({engine, mode, passed:true});
    await context.close();
  }
}

for (const [engine, type] of [['chromium',chromium],['webkit',webkit]]) {
  const browser = await type.launch();
  try { await checkPages(browser, engine); await checkLogoWidths(browser, engine); await checkBookingWidths(browser, engine); await checkFirstScreens(browser, engine); await checkReload(browser, engine); await checkArrivals(browser, engine); await checkCoverPaint(browser, engine); await checkStories(browser, engine); await checkSheetMotion(browser, engine); await checkSheetPlace(browser, engine); await checkDoubleOpen(browser, engine); await checkSheetReload(browser, engine); await checkReaderSettings(browser, engine); await modes(browser, engine); }
  finally { await browser.close(); }
}
await writeFile(join(out,'browser-checks.json'),JSON.stringify(report,null,2)+'\n');
const count = key => report.filter(r => key in r).length;
console.log(`Eight viewport checks, ${count('logoRow')} Logo row checks, ${count('bookingWidth')} booking-width checks, ${count('firstScreen')} first-screen checks, ${count('reloadFrom')} reload checks, ${count('arrival')} arrival checks, ${count('coverPaint')} cover-paint checks,${count('stories')} Name checks, ${count('sheetMotion')} sheet rise-and-fall checks, ${count('sheetPlace')} first-closing place checks, ${count('doubleOpen')} double-open checks, ${count('sheetReload')} sheet reload checks, ${count('readerSetting')} reader-setting checks and five reading-mode checks passed.`);
