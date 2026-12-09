// Read the actual ink from headings and paragraphs at 2×, including the last
// line of a wrapped heading. Layout rectangles stop at the baseline.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium, webkit } from 'playwright';
import sharp from 'sharp';

const url = process.argv[2] || 'http://127.0.0.1:4768/brand/';
const out = process.argv[3] || '.shots/brand-posts';
const widths = [1440, 1280, 1024, 848, 847, 761, 760, 390, 349, 347, 341, 320];

function expectedGap(heading, width) {
  if (heading !== 'cover-title') return 12;
  return width <= 760 ? 24 : Math.max(28, Math.min(40, width * .027));
}

function measureColumnEdges() {
  const stacked = matchMedia('(max-width: 760px)').matches;
  const edges = [];

  function compare(label, first, second, side = 'left') {
    const position = selector => document.querySelector(selector).getBoundingClientRect()[side];
    edges.push({ label, side, offset: position(first) - position(second) });
  }

  const spreads = [
    ['#identity', '.initial-plate', '.voice-plate'],
    ['#colours', '.quay-detail', '.colour-records'],
    ['#typefaces', '.terms-body', '.portal-specimen'],
    ['#marks', '.post-proof', '.volume-sheet'],
    ['#logo', '.mark-art', '.word-art'],
    ['#colour', '.colour-book', '.navy-leaf'],
    ['#motion', '.motion-frame', 'figure:last-child .motion-frame'],
  ];
  for (const [section, first, second] of spreads) {
    const left = section + ' ' + first;
    const right = section + ' ' + second;
    compare(section + ' title', section + ' .section-head h2', left);
    compare(section + ' introduction', section + ' .section-head p', stacked ? left : right);
  }
  compare('Wordmark caption', '#logo .master:last-child figcaption', '#logo .word-art');
  compare('Motion caption', '#motion figure:last-child figcaption', '#motion figure:last-child .motion-frame');
  compare('Colour caption', '.colour-notes .design-caption:last-child', '.colour-records');
  compare('Invoice caption', '.type-notes .design-caption:last-child', '#typefaces .portal-specimen');
  // The Collins cover: the name story shares the introduction's edge (column 5, or the margin on
  // phones), the contents share the page label's, and the A17 sentence starts on the outside edge
  // of its example (the strip's first piece, or the phone card).
  compare('Cover story', '.cover-story .cover-origin', '.cover-intro p');
  if (!stacked) compare('Cover contents', '.cover-contents', '.cover-label');
  compare('Cover example', '.cover-example', stacked ? '.media-strip' : '.strip-records');
  compare('Founding seat', '.case-verdict', stacked ? '#founding h2' : '.voice-plate');
  compare('Founding invitation', '#founding .body', '#founding .brief-opening');
  compare('Founding link', '#founding .btn', '#founding .brief-opening');
  compare('Wool specimen', '.wool-specimen', stacked ? '#history .chapter-copy' : '.voice-plate');
  compare('Type specimen', '.type-specimen', stacked ? '#type-title' : '.sign-run.night');
  compare('Type specimen outer edge', '.type-specimen', '.sign-run.night', 'right');
  return edges;
}

function markTextPairs() {
  function inkArea(element) {
    const range = document.createRange();
    range.selectNodeContents(element);
    const { x, y, width, height } = range.getBoundingClientRect();
    return { x, y: y + scrollY, width, height };
  }
  const pairs = [];
  for (const heading of document.querySelectorAll('.brand-folio :is(h1,h2,h3), .note-subject')) {
    if (!heading.checkVisibility()) continue;
    let copy = heading.nextElementSibling;
    if (heading.parentElement.matches('.spec-title')) copy = heading.parentElement.nextElementSibling;
    if (copy?.matches('.clip-button')) copy = copy.nextElementSibling;
    if (copy?.matches('.cover-intro, .case-verdict, .booked-volume')) copy = copy.querySelector('p');
    if (!copy?.matches('p, .owner-line')) continue;
    const title = inkArea(heading);
    const paragraph = inkArea(copy);
    if (paragraph.y < title.y + title.height * .4) continue; // Side-by-side introduction.
    // Two distinct colours isolate the glyphs from rules, controls and each other.
    heading.style.color = 'rgb(245, 0, 245)';
    copy.style.color = 'rgb(0, 250, 0)';
    pairs.push({ id: heading.id, label: heading.textContent.trim(), title, paragraph });
  }
  return pairs;
}

function inkEdge({ data, info }, scale, area, title) {
  const left = Math.max(0, Math.floor(area.x * scale) - 1);
  const right = Math.min(info.width, Math.ceil((area.x + area.width) * scale) + 1);
  const top = Math.max(0, Math.floor(area.y * scale) - 2);
  const bottom = Math.min(info.height, Math.ceil((area.y + area.height) * scale) + 2);
  for (let offset = 0; offset < bottom - top; offset++) {
    const y = title ? bottom - 1 - offset : top + offset;
    let count = 0;
    for (let x = left; x < right; x++) {
      const i = (y * info.width + x) * info.channels;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const ink = title ? Math.min(r, b) - g : g - Math.max(r, b);
      if (ink > 85 && ++count === 2) return y;
    }
  }
  throw new Error('Missing text in the rendered pair');
}

await mkdir(out, { recursive: true });
const results = [];
const alignment = [];
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    for (const width of widths) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      for (const edge of await page.evaluate(measureColumnEdges)) {
        alignment.push({ engine: engine.name(), width, ...edge });
      }
      const pairs = await page.evaluate(markTextPairs);
      const shot = await sharp(await page.screenshot({ fullPage: true })).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      const scale = shot.info.width / width;
      for (const pair of pairs) {
        const last = inkEdge(shot, scale, pair.title, true);
        const first = inkEdge(shot, scale, pair.paragraph, false);
        results.push({ engine: engine.name(), width, title: pair.label, gap: (first - last - 1) / scale, target: expectedGap(pair.id, width) });
      }
      assert.ok(pairs.some(pair => pair.label === 'The k-square') && pairs.some(pair => pair.label === 'Type and small marks'));
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
await writeFile(join(out, 'heading-spacing.json'), JSON.stringify(results, null, 2));
await writeFile(join(out, 'column-alignment.json'), JSON.stringify(alignment, null, 2));
const misses = results.filter(row => Math.abs(row.gap - row.target) > 2);
assert.deepEqual(misses, [], 'Check the opening headline interval and the k-square spacing for chapter headings');
assert.deepEqual(alignment.filter(edge => Math.abs(edge.offset) > 1), [], 'Copy and specimens should share a column edge');
console.log(`${results.length} rendered heading gaps passed in Chromium and WebKit.`);
console.log(`${alignment.length} column edges passed in Chromium and WebKit.`);
