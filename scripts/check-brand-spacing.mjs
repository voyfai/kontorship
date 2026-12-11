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

  // A target is a selector, or a position already worked out (a grid line).
  function compare(label, first, second, side = 'left') {
    const position = target => typeof target === 'number' ? target : document.querySelector(target).getBoundingClientRect()[side];
    edges.push({ label, side, offset: position(first) - position(second) });
  }
  // The left edge of column n of the 12-column wrap, read from the Logo chapter, which is the wrap.
  function column(n) {
    const wrap = document.querySelector('#identity').getBoundingClientRect();
    const gut = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gut'));
    return wrap.left + (n - 1) * ((wrap.width - 11 * gut) / 12 + gut);
  }

  const spreads = [
    ['#identity', '.initial-plate', '.voice-plate'],
    // Colours (decision 8, owner 10 Dec 2026): the film reel above, and the receipt and the
    // ledger are the row's two cards. Same values: the title on the left card's edge (x 128 at 1440),
    // the lead on the right card's (x 730, now one gutter past the old centre fold, which this
    // chapter no longer has), or on the receipt when stacked.
    ['#colours', '.desk-receipt', '.retained-entry'],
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
  // Each caption on its own example's edge (caption interleave, QA owner-rule pass, 9 Dec 2026: each
  // card and document is a figure with its own caption, so the pairs read the caption's figure). The
  // receipt's and the terms sheet's captions are new pairs: both stood on the margin before, but as
  // the first of a shared figcaption, not beside their own example.
  compare('Receipt caption', '.colour-card:first-child > figcaption', '.desk-receipt');
  compare('Colour caption', '.colour-card:last-child > figcaption', '.retained-entry');
  // The reel stands on the chapter title's edge, the wrap's (Collins' reel, 12 columns; decision 8).
  compare('Colour reel', '#colours .reel-window', '#colours .section-head h2');
  compare('Terms caption', '.type-doc:first-child > figcaption', '#typefaces .terms-body');
  compare('Invoice caption', '.type-doc:last-child > figcaption', '#typefaces .portal-specimen');
  // The Type panel reaches half the margin past the wrap so its two documents keep six columns each:
  // the invoice and the Booked volume card below it share the centre fold (column 7), or the margin
  // when stacked (brand-case.css sections 6 and 7).
  compare('Centre fold', '#typefaces .portal-specimen', '#marks .volume-sheet');
  // The Collins cover: the name story shares the introduction's edge (column 5, or the margin on
  // phones), the contents share the page label's, and the A17 sentence starts on the outside edge
  // of its example (the strip's first piece, or the phone card).
  compare('Cover story', '.cover-story .cover-origin', '.cover-intro p');
  if (!stacked) compare('Cover contents', '.cover-contents', '.cover-label');
  compare('Cover example', '.cover-example', stacked ? '.media-strip' : '.strip-records');
  // Column 7, as before (730 at 1440), read from the wrap: the voice plate stands there again now
  // that the Logo row has two cards (decision 7, owner 9 Dec 2026), but the grid line is the rule.
  // The centred close (Proof C) retires the pair.
  compare('Founding seat', '.case-verdict', stacked ? '#founding h2' : column(7));
  compare('Founding invitation', '#founding .body', '#founding .brief-opening');
  compare('Founding link', '#founding .btn', '#founding .brief-opening');
  // Name (Proof B, plan section 9): Collins' split block on our grid, the copy and its segments in
  // columns 1 to 5 and the wool in 6 to 12, six and six from 761 to 1023 px (brand-case.css section
  // 9). The wool stands on its grid line, column 6 or 7, read from the wrap (name fix round, 9 Dec
  // 2026: read from the segment row, the pair passed wherever the two spans moved together); stacked,
  // it shares the copy's margin as before. Rewritten, not retired: the pair no longer reads the voice
  // plate, so decision 7 cannot move it. The segments share the heading's edge on every screen, and
  // end one gutter before the wool's column.
  const woolColumn = column(matchMedia('(min-width: 1024px)').matches ? 6 : 7);
  const nameGut = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gut'));
  compare('Wool specimen', '.wool-specimen', stacked ? '#history .chapter-copy' : woolColumn);
  compare('Name segments', '#history .split-nav', '#history-title');
  if (!stacked) compare('Name segments outer edge', '#history .split-nav', woolColumn - nameGut, 'right');
  // Meeting (Proof B, plan section 10): one block centred in columns 3 to 10, the heading and lead
  // over the photograph. The heading, lead and caption start on the photograph's left edge on every
  // screen (owner, design-review: "line up each introduction and caption with the outside edge of its
  // own example"; brand-case.css section 10). New pairs, none retired. The heading-to-lead gap is
  // measured by markTextPairs below as before: #meeting-title is still followed by its p.lead. If the
  // owner wants Collins' literal centred text, these become centre comparisons.
  compare('Meeting title', '#meeting-title', '#member-meeting .meeting-visual');
  compare('Meeting introduction', '#member-meeting .lead', '#member-meeting .meeting-visual');
  compare('Meeting caption', '#member-meeting figcaption', '#member-meeting .meeting-visual');
  compare('Type specimen', '.type-specimen', stacked ? '#type-title' : '.sign-run.night');
  compare('Type specimen outer edge', '.type-specimen', '.sign-run.night', 'right');
  return edges;
}

// Chapter joins (owner, design-review: "Separate chapters with the shared vertical interval and
// changes of ground ... Measure from the lowest content edge, including photographs, to the next
// chapter's first content. Split the interval evenly at each paper-to-navy or navy-to-paper edge").
// Every join between the article's chapters is one --s-sec, 224 px (112 at 760 px and below): from
// the lowest content of one chapter to the next chapter's heading cap, or to the Design reference
// fold's top rule, its first content. Where the ground changes, each side holds half. QA owner-rule
// pass, 9 Dec 2026: five same-ground joins had half (the cover to Logo, Marks to Booking, Booking to
// Name, the meeting to Design reference, Design reference to Founding seats) and two links stood
// 129 / 112 at their edge; this replaces decisions.md's "keep the 112 px Booking-to-Name join"
// (brand-case.css section 11).
// Content is what is drawn: text (at its last baseline; at its cap line for the heading), pictures,
// SVG, boxes with their own ground, edge or shadow (a card, the Type panel, the reel window), and a
// chapter's own rules, each clipped by any ancestor that clips (the wool's picture overflows its
// stage). Touch boxes, line boxes and paddings are not. A text's cap line and baseline come from a
// zero-width inline-block one cap tall set at its start and end inside a wrapper of an unstyled tag
// (a <span> picked up .folio-link span's 18 px and wrapped the line), then removed; the layout is
// checked unchanged.
function measureChapterJoins() {
  const transparent = c => c === 'rgba(0, 0, 0, 0)' || c === 'transparent';
  const groundOf = element => { for (let node = element; node; node = node.parentElement) { const c = getComputedStyle(node).backgroundColor; if (!transparent(c)) return c; } return 'none'; };
  function clip(element, rect) {
    let top = rect.top, bottom = rect.bottom;
    for (let node = element.parentElement; node && node !== document.body; node = node.parentElement) {
      const o = getComputedStyle(node);
      if (o.overflowX !== 'visible' || o.overflowY !== 'visible' || o.clipPath !== 'none') {
        const r = node.getBoundingClientRect(); top = Math.max(top, r.top); bottom = Math.min(bottom, r.bottom);
      }
    }
    return { top, bottom };
  }
  function textLines(element) {
    const lines = [];
    if (element.closest('svg')) return lines; // SVG text is drawn: the SVG's own box counts.
    for (const node of [...element.childNodes]) {
      if (node.nodeType !== 3 || !node.textContent.trim() || /^[↓↑]$/.test(node.textContent.trim())) continue;
      // Set the probes, read them, take them out. Where a line is shorter than a cap (the wool's
      // legend sets line-height under 1), a cap-tall probe would grow it: there the probes are
      // flat, on the baseline, and the cap line is that baseline less the cap height.
      const measure = tall => {
        const wrap = document.createElement('x-text');
        const probe = () => Object.assign(document.createElement('x-probe'), { style: `display:inline-block;width:0;height:${tall ? '1cap' : '0'};margin:0;padding:0;border:0;vertical-align:baseline` });
        const first = probe(), last = probe(), height = element.getBoundingClientRect().height;
        node.replaceWith(wrap); wrap.append(first, node, last);
        const a = first.getBoundingClientRect(), b = last.getBoundingClientRect();
        const moved = Math.abs(element.getBoundingClientRect().height - height) > .5;
        wrap.replaceWith(node);
        return { a, b, moved };
      };
      let { a, b, moved } = measure(true);
      const size = parseFloat(getComputedStyle(element).fontSize);
      if (moved) {
        ({ a, b, moved } = measure(false));
        a = { top: a.bottom - .68 * size }; // Switzer's cap
      }
      // A word in a column sized to it ("Payment" in the terms sheet at 760 px) can still wrap
      // round a probe. There the text's own line boxes are read, less Switzer's descent and its
      // ascent over the cap (base.css metrics): within a pixel, and such a line is never a join's.
      if (moved) {
        const range = document.createRange(); range.selectNodeContents(node);
        const rects = [...range.getClientRects()].filter(rect => rect.width > 0);
        if (!rects.length) continue;
        a = { top: rects[0].top + (.98 - .68) * size }; b = { bottom: rects.at(-1).bottom - .25 * size };
      }
      const { top, bottom } = clip(element, { top: a.top, bottom: b.bottom });
      if (bottom - top >= 1) lines.push({ top, bottom, what: node.textContent.trim().slice(0, 30) });
    }
    return lines;
  }
  const drawn = (style, side) => parseFloat(style[`border${side}Width`]) > 0 && !transparent(style[`border${side}Color`]);
  // A chapter's own rules (the Design reference fold's hairlines).
  function rules(root) {
    const style = getComputedStyle(root), rect = root.getBoundingClientRect(), list = [];
    if (drawn(style, 'Top')) list.push({ top: rect.top, bottom: rect.top + parseFloat(style.borderTopWidth), what: 'top rule' });
    if (drawn(style, 'Bottom')) list.push({ top: rect.bottom - parseFloat(style.borderBottomWidth), bottom: rect.bottom, what: 'bottom rule' });
    return list;
  }
  function content(root) {
    const list = rules(root);
    for (const element of [root, ...root.querySelectorAll('*')]) {
      if (!element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const rect = element.getBoundingClientRect();
      if (rect.width <= 1 || rect.height <= 1) continue;
      const style = getComputedStyle(element);
      const edge = side => drawn(style, side);
      if (element === root) {
        // Its ground is the chapter's; its rules are counted above.
      } else if (/^(IMG|VIDEO|CANVAS|PICTURE|svg|IFRAME)$/.test(element.tagName)
        || (!transparent(style.backgroundColor) && style.backgroundColor !== groundOf(element.parentElement))
        || (style.backgroundImage !== 'none' && !/^0(px|%)?\b/.test(style.backgroundSize))
        || style.boxShadow !== 'none' || ['Top', 'Right', 'Bottom', 'Left'].some(edge)) {
        const { top, bottom } = clip(element, rect);
        if (bottom - top >= 1) list.push({ top, bottom, what: element.tagName.toLowerCase() + '.' + [...element.classList].join('.') });
      }
      list.push(...textLines(element));
    }
    return list;
  }
  const interval = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--s-sec'));
  const chapters = [...document.querySelectorAll('article.brand-folio > *')];
  const joins = [];
  for (let i = 1; i < chapters.length; i++) {
    const [from, to] = [chapters[i - 1], chapters[i]];
    const lowest = content(from).reduce((low, item) => item.bottom > low.bottom ? item : low);
    // The next chapter's first content: its heading's cap line, or the fold's top rule above it.
    // (The wool's Bergen label stands 1 to 3 px over the Name heading's cap, the stage's own drawing.)
    const heading = to.querySelector('h1, h2, :scope > summary');
    const firsts = [...textLines(heading.matches('summary') ? heading.querySelector('span') : heading), ...rules(to).filter(item => item.what === 'top rule')];
    const first = firsts.reduce((high, item) => item.top < high.top ? item : high);
    const edge = to.getBoundingClientRect().top;
    const change = groundOf(from) !== groundOf(to);
    joins.push({ join: `${from.id || from.classList[0]} to ${to.id}`, interval, change,
      gap: +(first.top - lowest.bottom).toFixed(2),
      above: change ? +(edge - lowest.bottom).toFixed(2) : null, below: change ? +(first.top - edge).toFixed(2) : null,
      last: lowest.what, first: first.what });
  }
  return joins;
}

// Each example is followed by its own caption (QA owner-rule pass, 9 Dec 2026). On phones the Type
// and Colours figures stack example, caption, example, caption, and the check holds them together:
// each caption starts on its example's foot, and the next example starts the block interval (32) under
// the first caption (a caption 300 px below its card used to pass an order-only test). Above 760 px the
// two captions share their first line under the examples. Colours is one typeface, so its captions
// share their first baseline (owner, design-review: "align the rendered heading baselines"). Type is
// the named exception: Newsreader Deck at 30.24 px over Switzer at 27.36 px puts the two baselines
// 1.1 to 1.7 px apart when the trimmed tops (the cap lines) match, so Type keeps its cap lines level,
// as it did before the interleave; the baselines wait on the owner.
function captionOrder() {
  const stacked = matchMedia('(max-width: 760px)').matches;
  const box = selector => document.querySelector(selector).getBoundingClientRect();
  // A zero-size inline block sits on the baseline of the line it starts; the tag is one no stylesheet
  // targets (a span picks up rules such as .folio-link span).
  const firstBaseline = element => {
    const mark = document.createElement('baseline-mark');
    mark.style.cssText = 'display:inline-block;width:0;height:0';
    element.prepend(mark);
    const y = mark.getBoundingClientRect().bottom;
    mark.remove();
    return y;
  };
  const out = [];
  for (const [chapter, first, second, figure] of [['Type', '.terms-body', '.portal-specimen', '.type-doc'], ['Colours', '.desk-receipt', '.retained-entry', '.colour-card']]) {
    const [a, b] = [box(first), box(second)];
    const [captionA, captionB] = [...document.querySelectorAll(figure + ' > figcaption')].map(caption => caption.getBoundingClientRect());
    const h3s = [...document.querySelectorAll(figure + ' > figcaption h3')];
    const caps = h3s.map(h3 => h3.getBoundingClientRect().top);
    const baselines = h3s.map(firstBaseline);
    const measured = stacked
      ? { captionA: +(captionA.top - a.bottom).toFixed(2), gap: +(b.top - captionA.bottom).toFixed(2), captionB: +(captionB.top - b.bottom).toFixed(2) }
      : { caps: +(caps[1] - caps[0]).toFixed(2), baselines: +(baselines[1] - baselines[0]).toFixed(2), under: +(captionA.top - Math.max(a.bottom, b.bottom)).toFixed(2) };
    out.push({ chapter, stacked, ...measured, ok: stacked
      ? Math.abs(measured.captionA) <= 1 && Math.abs(measured.gap - 32) <= 1 && Math.abs(measured.captionB) <= 1
      : Math.abs(chapter === 'Colours' ? measured.baselines : measured.caps) <= 1 && measured.under >= -1 && Math.abs(captionA.top - captionB.top) <= 1 });
  }
  return out;
}

// Pass a card ({row, card}) to measure only that card, brought to the row's margin: a caption in a
// sideways card row (the Logo row at 760 px and below, phones; decision 7) sits past the screen's edge at rest, where a
// screenshot has no ink for it. Without a card, such pairs come back as deferred. The card is
// brought in by moving the track (a paint-only shift, the layout and the line breaks unchanged), not
// by scrolling the row: Chromium's full-page capture draws a scrolled row at another scrollLeft
// (120 px at 390, whatever was set; 9 Dec 2026 probe), so the caption was missing again.
function markTextPairs(only) {
  // The card rows by their own classes: data-card-row, the tip-up's hook, went with the tip-up (owner,
  // 10 Dec 2026: "i liked more the old version with animations"). Same two rows, same order.
  const rows = [...document.querySelectorAll('.card-row, .colour-row')];
  // A row without a track (Colours) holds its cards directly.
  const cardsOf = row => [...(row.querySelector('.card-track') ?? row).children];
  let scope = document;
  if (only) {
    const row = rows[only.row];
    const card = cardsOf(row)[only.card];
    const margin = parseFloat(getComputedStyle(row).scrollPaddingLeft) || 0;
    row.scrollLeft = 0;
    // Only a sideways row has a track to slide; the Colours row never scrolls and has none.
    const track = row.querySelector('.card-track');
    if (track) {
      track.style.translate = '0 0';
      track.style.translate = `${-(card.getBoundingClientRect().left - row.getBoundingClientRect().left - margin)}px 0`;
    }
    scope = card;
  }
  const deferred = new Map();
  function inkArea(element) {
    const range = document.createRange();
    range.selectNodeContents(element);
    const { x, y, width, height } = range.getBoundingClientRect();
    return { x, y: y + scrollY, width, height };
  }
  const pairs = [];
  for (const heading of scope.querySelectorAll(only ? ':is(h1,h2,h3), .note-subject' : '.brand-folio :is(h1,h2,h3), .note-subject')) {
    if (!heading.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    let copy = heading.nextElementSibling;
    if (heading.parentElement.matches('.spec-title')) copy = heading.parentElement.nextElementSibling;
    if (copy?.matches('.clip-button')) copy = copy.nextElementSibling;
    if (copy?.matches('.cover-intro, .case-verdict, .booked-volume')) copy = copy.querySelector('p');
    if (!copy?.matches('p, .owner-line')) continue;
    const row = heading.closest('.card-row, .colour-row');
    if (row && !only) {
      const a = heading.getBoundingClientRect(), b = copy.getBoundingClientRect();
      if (Math.min(a.left, b.left) < 0 || Math.max(a.right, b.right) > innerWidth) {
        const place = { row: rows.indexOf(row), card: cardsOf(row).findIndex(card => card.contains(heading)) };
        deferred.set(place.row + ':' + place.card, place);
        continue;
      }
    }
    const title = inkArea(heading);
    const paragraph = inkArea(copy);
    if (paragraph.y < title.y + title.height * .4) continue; // Side-by-side introduction.
    // Two distinct colours isolate the glyphs from rules, controls and each other.
    heading.style.color = 'rgb(245, 0, 245)';
    copy.style.color = 'rgb(0, 250, 0)';
    pairs.push({ id: heading.id, label: heading.textContent.trim(), title, paragraph });
  }
  return { pairs, deferred: [...deferred.values()] };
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
const joins = [];
const order = [];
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
      await page.waitForFunction(() => !document.documentElement.classList.contains('loading'), null, { timeout: 10000 });
      for (const join of await page.evaluate(measureChapterJoins)) joins.push({ engine: engine.name(), width, ...join });
      for (const row of await page.evaluate(captionOrder)) order.push({ engine: engine.name(), width, ...row });
      // A screen reader meets the same order: in the accessibility tree each document's figure holds
      // its own caption, so its heading follows the document's (the figure's name is the caption).
      const inOrder = (tree, steps) => steps.every((text, i) => tree.includes(text) && (i === 0 || tree.indexOf(steps[i - 1]) < tree.indexOf(text)));
      const typeTree = await page.locator('#typefaces').ariaSnapshot(), colourTree = await page.locator('#colours').ariaSnapshot();
      order.push({ engine: engine.name(), width, chapter: 'accessibility tree',
        ok: inOrder(typeTree, ['- figure "Newsreader on the terms sheet', 'heading "Asia to Europe"', 'heading "Newsreader on the terms sheet"',
          '- figure "Switzer on the invoice', 'heading "Member invoice"', 'heading "Switzer on the invoice"'])
          && inOrder(colourTree, ['- figure "Why harbour navy', 'heading "Booking A17"', 'heading "Why harbour navy"',
            '- figure "Why amber', 'Your forwarding company', 'heading "Why amber"']) });
      const pairs = [];
      const measure = async marked => {
        const shot = await sharp(await page.screenshot({ fullPage: true })).removeAlpha().raw().toBuffer({ resolveWithObject: true });
        const scale = shot.info.width / width;
        for (const pair of marked) {
          const last = inkEdge(shot, scale, pair.title, true);
          const first = inkEdge(shot, scale, pair.paragraph, false);
          results.push({ engine: engine.name(), width, title: pair.label, gap: (first - last - 1) / scale, target: expectedGap(pair.id, width) });
          pairs.push(pair);
        }
      };
      const { pairs: inView, deferred } = await page.evaluate(markTextPairs, null);
      await measure(inView);
      // Each card that sat past the edge, with its row scrolled to it.
      for (const card of deferred) await measure((await page.evaluate(markTextPairs, card)).pairs);
      assert.ok(pairs.some(pair => pair.label === 'The k-square') && pairs.some(pair => pair.label === 'Type and small marks'));
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
await writeFile(join(out, 'heading-spacing.json'), JSON.stringify(results, null, 2));
await writeFile(join(out, 'column-alignment.json'), JSON.stringify(alignment, null, 2));
await writeFile(join(out, 'chapter-joins.json'), JSON.stringify(joins, null, 2));
const misses = results.filter(row => Math.abs(row.gap - row.target) > 2);
assert.deepEqual(alignment.filter(edge => Math.abs(edge.offset) > 1), [], 'Copy and specimens should share a column edge');
assert.deepEqual(joins.filter(row => row.change
  ? Math.abs(row.above - row.interval / 2) > 1.5 || Math.abs(row.below - row.interval / 2) > 1.5
  : Math.abs(row.gap - row.interval) > 1.5), [], 'Every chapter join is one interval, split evenly where the ground changes');
assert.deepEqual(order.filter(row => !row.ok), [], 'Each Type and Colours caption follows its own example');
// The heading gaps go last: Printed matter in Design reference still misses them (older work), and
// an earlier throw here hid every join, edge and caption-order result after it.
assert.deepEqual(misses, [], 'Check the opening headline interval and the k-square spacing for chapter headings');
console.log(`${results.length} rendered heading gaps passed in Chromium and WebKit.`);
console.log(`${alignment.length} column edges passed in Chromium and WebKit.`);
console.log(`${joins.length} chapter joins and ${order.length} caption orders passed in Chromium and WebKit.`);
