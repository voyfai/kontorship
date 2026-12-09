// Exercise the Brand page and its design reference in a served production build.
// node scripts/check-brand.mjs http://127.0.0.1:4768/brand/ .shots/brand-posts
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { chromium, webkit } from 'playwright';
import axe from 'axe-core';
import { drawFourPosts } from '../src/assets/marks/four-posts.ts';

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
  if (phone) await opener.tap(); else await opener.click();
  const sheet = page.locator('dialog[data-sheet="gallery"]');
  await page.waitForFunction(() => document.querySelector('dialog[data-sheet="gallery"]').open);
  assert.match(page.url(), phone ? /\?view=gallery&item=1$/ : /\?view=gallery&item=2$/);
  assert.equal(await sheet.locator('[data-gallery-item]').count(), 4);
  await page.waitForTimeout(700);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('dialog[data-sheet="gallery"]').open && !document.body.dataset.pageBack);
  assert.equal(new URL(page.url()).search, '', name + ': closing the sheet returns to Brand');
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
async function checkReload(browser, engine) {
  for (const [width, height] of [[1440,900], [390,844]]) for (const y of [0, 100, 600, 900]) {
    const phone = width < 500;
    const context = await browser.newContext({ viewport: {width, height}, hasTouch: phone });
    const page = await context.newPage();
    await page.goto(url);
    await settleOpening(page);
    await page.evaluate(top => scrollTo(0, top), y);
    await page.waitForTimeout(400);
    const was = await page.evaluate(() => Math.round(scrollY));
    for (let time = 1; time <= (y === 900 ? 3 : 1); time++) {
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
  for (const [width, height] of [[1440,900], [390,844]]) {
    const phone = width < 500;
    const context = await browser.newContext({ viewport: {width, height}, hasTouch: phone });
    const page = await context.newPage();
    const open = () => page.waitForFunction(() => document.querySelector('dialog[open]'), null, { timeout: 12000 });
    await page.goto(url + '?view=gallery&item=2');
    await open(); await page.waitForTimeout(1200);
    await page.reload();
    await open(); await page.waitForTimeout(1200);
    const close = page.locator('dialog[open] .sheet-close');
    if (phone) await close.tap(); else await close.click();
    await page.waitForFunction(() => !document.querySelector('dialog[open]'), null, { timeout: 5000 });
    await page.waitForTimeout(900);
    const y = await page.evaluate(() => Math.round(scrollY));
    const name = `${engine} ${width}x${height} gallery link reloaded, then closed`;
    assert.ok(y <= 1, `${name}: the page is ${y} px down`);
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

async function toggleDetails(page, selector, phone) {
  const summary = page.locator(selector + ' > summary');
  if (phone) await summary.tap();
  else { await summary.focus(); await page.keyboard.press('Enter'); }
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
    assert.equal(await opening.getByRole('link').getAttribute('href'), await page.locator('#history .source-link').getAttribute('href'));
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
    if (phone) {
      const sheet = await page.locator('.type-edition .terms-body').boundingBox();
      const portal = await page.locator('.type-edition .portal-specimen').boundingBox();
      const caption = await page.locator('.type-notes').boundingBox();
      const gap = portal.y - (sheet.y + sheet.height);
      assert.ok(gap >= 0 && gap <= 20, 'The invoice should follow the terms sheet on phones');
      assert.ok(caption.y >= portal.y + portal.height - 1);
    }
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
    assert.deepEqual(receiptColours,['rgba(0, 0, 0, 0)','rgb(232, 160, 32)']);
    const receiptGround = await page.locator('.desk-receipt').evaluate(el=>getComputedStyle(el).backgroundColor);
    assert.equal(receiptGround,'rgb(31, 42, 54)');
    assert.equal(await page.locator('.terms-signature').evaluate(el=>getComputedStyle(el).backgroundColor), receiptGround);
    assert.equal(await page.locator('.retained-entry').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(243, 239, 230)');
    Object.assign(result, {invoiceType, receiptColours});
    const initial = page.locator('.initial-plate .initial-print').first();
    const impression = page.locator('.initial-plate .initial-print').last();
    const drawnK = await initial.locator('path').getAttribute('d');
    assert.ok(drawnK.length > 100);
    assert.equal(await impression.locator('path').getAttribute('d'), 'M0 0H1600V1600H0Z ' + drawnK);
    assert.equal((await initial.boundingBox()).width, (await impression.boundingBox()).width);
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
    const fonts = await page.locator('.terms-body h3,.record-views label').evaluateAll(nodes => nodes.map(n=>getComputedStyle(n).fontFamily));
    assert.match(fonts[0],/Newsreader/);
    assert.ok(fonts.slice(1).length && fonts.slice(1).every(name=>name.includes('Switzer')));
    const horizontalLeaks = await page.evaluate(() => {
      const leaks = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode, parent = node.parentElement;
        if (!node.textContent.trim() || !parent || parent.closest('script,style,svg,.vh,.skip,[hidden],[aria-hidden=true]')) continue;
        // The cover strip scrolls sideways on purpose; text inside it is reached by scrolling the strip.
        const scroller = parent.closest('[data-strip]');
        if (scroller && getComputedStyle(scroller).overflowX === 'auto') continue;
        if (parent.closest('details:not([open])') && !parent.closest('summary')) continue;
        const range = document.createRange(); range.selectNodeContents(node);
        for (const r of range.getClientRects()) if (r.width && (r.left < -1 || r.right > innerWidth+1)) leaks.push(node.textContent.trim());
      }
      return leaks;
    });
    assert.deepEqual(horizontalLeaks, [], name + ' text reflow');

    if (width === 1440 || width === 390) await checkStrip(page, phone, name);
    const action = page.locator('[data-proof-toggle]');
    assert.deepEqual(await page.locator('#booking .print-head > :last-child').allTextContents(), ['Booking A17', 'Booking A17']);
    const follow = page.locator('.colour-follow');
    if (phone) await follow.tap(); else { await follow.focus(); await page.keyboard.press('Enter'); }
    await page.waitForURL(u => u.hash === '#booking');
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
    await page.locator('.post__btn input[value="bruges"]').check();
    assert.equal(await page.locator('[data-print="bruges"]').evaluate(el => getComputedStyle(el).opacity), '1');
    await page.locator('.post__btn input[value="london"]').check();

    // Inside Design reference, the mast names it (it has its own link since the Collins mast).
    await page.locator('#type-title').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('.folio-mast nav a[aria-current="location"]')?.hash === '#reference');
    if (width === 390) result.motionClips = await checkFilms(page);
    result.ratios = await palette(page);
    assert.deepEqual(result.ratios.map(c => c.ratio), [15.10, 6.57, 12.68]);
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
    // Only a strip that scrolls sideways may hold controls past the edge (on phones the strip is a
    // card that does not scroll, so its controls count).
    const wide = await page.evaluate(() => [...document.querySelectorAll('main a, main button')].filter(el => {
      if (!el.getClientRects().length || el.getBoundingClientRect().right <= innerWidth + 0.5) return false;
      const strip = el.closest('[data-strip]');
      return !(strip && getComputedStyle(strip).overflowX === 'auto');
    }).map(el => el.textContent.trim().slice(0, 40)));
    assert.deepEqual(wide, [], `${engine} 390x844 200 % text: controls run past the edge`);
    report.push({ engine, readerSetting: '200 % text at 390' });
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
    if (mode === 'no-js') assert.equal(await page.locator('[data-proof-toggle]').isVisible(), false);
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
  try { await checkPages(browser, engine); await checkFirstScreens(browser, engine); await checkReload(browser, engine); await checkArrivals(browser, engine); await checkReaderSettings(browser, engine); await modes(browser, engine); }
  finally { await browser.close(); }
}
await writeFile(join(out,'browser-checks.json'),JSON.stringify(report,null,2)+'\n');
const count = key => report.filter(r => key in r).length;
console.log(`Eight viewport checks, ${count('firstScreen')} first-screen checks, ${count('reloadFrom')} reload checks, ${count('arrival')} arrival checks, ${count('readerSetting')} reader-setting checks and five reading-mode checks passed.`);
