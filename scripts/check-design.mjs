#!/usr/bin/env node
// DESIGN.md "Build gates", as a project check. Run it after the awwwards audit, against the production
// build:
//   npm run build && npm run check:design            (or: node scripts/check-design.mjs [base-url])
// Base defaults to http://127.0.0.1:4400/ (node .claude/skills/awwwards/scripts/serve.mjs dist --port 4400).
// If nothing answers there, this script serves dist/ on that port itself. Exit 1 if any gate fails.
//
// Grown from the approved proof's tools (.shots/v2-direction/proof/tools/measure.mjs, contrast.mjs,
// states.mjs): the same getBoundingClientRect locks, the same "worst pixel behind the text" contrast,
// the same primaries counted per screen going down and up, the same jumps measured at 150 ms.
//
// The gates, in DESIGN.md's order. It fails when:
//   G1  a viewport, scrolled down or up, shows more than one visible primary button (also counted
//       with JavaScript off, going down);
//   G2  at 320 px a button label clips or a link wraps;
//   G3  a split head's last baselines, or a plate's top and foot locks, differ by more than 0.5 px at
//       1024, 1157, 1280 and 1440 (with the other exact locks DESIGN.md names: the cloth stage on the name
//       H2's cap line, the portal's title and diagram alignment, the footer's centre line and
//       shared baseline, and the K08 plate on the who H2 once it exists);
//   G4  the hero's stern is more than 1 px off the right text edge at 1024, 1157, 1280, 1440 or 1920;
//   G5  any text is closer than 96 px to the edge at 1440 or 24 px at 390, or the page scrolls sideways
//       anywhere from 320 to 2560;
//   G6  any text measures under 4.5:1 against the worst pixel behind it (hero: dusk and lit takes,
//       and eight frames of the film M0 while it is wired; the footer on K11's water);
//   G7  more than one amber element is visible at rest in a viewport;
//   G8  after a jump to any section, a revealable element in view is still hidden at 150 ms;
//   G9  reduced motion leaves anything translated, or no-JS leaves anything hidden.
//
// Options: --only G1,G6 (run some gates), --shots <dir> (save a screenshot of every failing screen).
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { svgContrast } from './svg-contrast.mjs';
import { visibleAmber } from './amber-spots.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const opt = (k) => { const i = argv.indexOf(k); return i > -1 ? argv[i + 1] : undefined; };
const base = argv.find((a, i) => /^https?:/.test(a) && !String(argv[i - 1]).startsWith('--')) || 'http://127.0.0.1:4400/';
const only = opt('--only') ? new Set(opt('--only').toUpperCase().split(',')) : null;
const shots = opt('--shots');
if (shots) fs.mkdirSync(shots, { recursive: true });
const run = (g) => !only || only.has(g);

// ---------------------------------------------------------------------------------------------------
// Server: use the one on the base URL, or serve dist/ ourselves.
let server = null;
try { await fetch(base, { signal: AbortSignal.timeout(2000) }); } catch {
  const { serve } = await import(path.join(root, '.claude/skills/awwwards/scripts/serve.mjs'));
  if (!fs.existsSync(path.join(root, 'dist'))) { console.error('No dist/. Run npm run build first.'); process.exit(1); }
  server = await serve(path.join(root, 'dist'), +new URL(base).port || 4400);
  console.log(`serving dist/ at ${base}`);
}

const args = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const browser = await chromium.launch({ args });
const results = [];
const gate = (id, name, pass, detail) => { results.push({ id, name, pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'} ${id} ${name}${detail ? `\n       ${detail.split('\n').join('\n       ')}` : ''}`); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const DESK = [[1440, 900], [1280, 720], [1024, 768]];
const ALL = [[1440, 900], [1280, 720], [1024, 768], [390, 844], [320, 640]];

// Helpers installed in the page after each load (one copy of each measuring rule).
function install() {
  const visible = (el) => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
  const alphaOf = (el) => { let a = 1; for (let e = el; e; e = e.parentElement) a *= +getComputedStyle(e).opacity; return a; };
  const who = (el) => {
    const sec = el.closest('section[id], header, footer');
    const tag = el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
    return `${sec ? (sec.id ? '#' + sec.id : sec.tagName.toLowerCase()) : 'page'} ${tag}`;
  };
  // Every visible run of text, as its line boxes (viewport px), with its colour and effective opacity.
  const texts = () => {
    const out = [];
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.data.trim() ? 1 : 2) });
    for (let n; (n = tw.nextNode());) {
      const el = n.parentElement;
      if (!el || el.closest('script, style, noscript, template, [hidden], .vh, .skip')) continue;
      if (!visible(el)) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      const rects = [...r.getClientRects()].filter((b) => b.width > 1 && b.height > 1).map((b) => ({ x: b.left, y: b.top, w: b.width, h: b.height }));
      if (!rects.length) continue;
      const cs = getComputedStyle(el);
      const svg = el instanceof SVGElement;
      const stroked = svg && cs.fill === 'none';
      const color = svg ? (stroked ? cs.stroke : cs.fill) : (cs.webkitTextFillColor || cs.color);
      if (color === 'none') continue;
      const paintOpacity = svg ? Number(stroked ? cs.strokeOpacity : cs.fillOpacity) : 1;
      out.push({ who: who(el), text: n.data.trim().slice(0, 48), color, alpha: alphaOf(el) * paintOpacity, rects, svg });
    }
    // A select shows its chosen option's text: measured from its content edge, at its font's width.
    const ctx = document.createElement('canvas').getContext('2d');
    for (const s of document.querySelectorAll('select')) {
      if (!visible(s)) continue;
      const cs = getComputedStyle(s), b = s.getBoundingClientRect(), fs = parseFloat(cs.fontSize);
      const t = s.options[s.selectedIndex]?.text || '';
      ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const x = b.left + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft);
      out.push({ who: who(s), text: t.slice(0, 48), color: cs.color, alpha: alphaOf(s), rects: [{ x, y: b.top + b.height / 2 - fs * 0.6, w: ctx.measureText(t).width, h: fs * 1.2 }] });
    }
    return out;
  };
  const primaries = () => [...document.querySelectorAll('.btn, #buying-pool .portal-link, #buying-pool .pool-command')].filter((b) => {
    if (b.matches('.pool-command') && b.closest('.buying-pool')?.matches('[data-loaded], :not([data-enhanced]):has(input[value="pool"]:checked)')) return false;
    const nav = b.closest('.nav');
    if (nav && nav.getBoundingClientRect().bottom <= 0.5) return false;
    const r = b.getBoundingClientRect();
    return visible(b) && alphaOf(b) > 0.05 && r.width > 0 && r.bottom > 0 && r.top < innerHeight;
  }).map((b) => who(b));
  const hiddenReveals = () => [...document.querySelectorAll('[data-reveal], [data-enter]')].filter((e) => {
    const r = e.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight && r.height > 0 && +getComputedStyle(e).opacity < 0.99;
  }).map((e) => who(e));
  const revealAll = () => document.querySelectorAll('[data-reveal]').forEach((e) => e.classList.add('in', 'now'));
  const R = (s) => { const e = typeof s === 'string' ? document.querySelector(s) : s; if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left, y: b.top + scrollY, r: b.right, b: b.bottom + scrollY, w: b.width, h: b.height }; };
  window.__cd = { visible, alphaOf, who, texts, primaries, hiddenReveals, revealAll, R };
}
const open = async (page, url, { settle = 600 } = {}) => {
  await page.goto('about:blank');
  await page.goto(url, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(install);
  if (settle) await wait(settle);
};
const newPage = async (w, h, ctxOpts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...ctxOpts });
  const page = await ctx.newPage();
  page.__errors = [];
  page.on('pageerror', (e) => page.__errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' && !/GPU stall|ReadPixels/.test(m.text())) page.__errors.push(m.text()); });
  return { ctx, page };
};
// Visit the whole page once so lazy pictures load and the cloth is built and has arrived.
const walk = async (page, h, ms = 350) => {
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += h) { await page.evaluate((yy) => scrollTo(0, yy), y); await wait(ms); }
  await page.evaluate(() => scrollTo(0, 0)); await wait(ms);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 15000 }).catch(() => {});
};

// Colour maths (WCAG 2).
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const L = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const rgb = (s) => s.match(/[\d.]+/g).slice(0, 3).map(Number);

// ===================================================================================================
// G1 and G7: one primary per screen (down and up) and one amber at rest per screen, at five sizes.
if (run('G1') || run('G7')) {
  const g1 = [], g7 = [];
  for (const [w, h] of ALL) {
    const { ctx, page } = await newPage(w, h);
    await open(page, base, { settle: 3200 });
    const H = await page.evaluate(() => document.documentElement.scrollHeight);
    const step = Math.round(h / 2);
    const down = [], up = [], amber = [];
    const ys = []; for (let y = 0; y < H - h + step; y += step) ys.push(Math.min(y, H - h));
    for (const y of ys) {
      await page.evaluate((yy) => scrollTo(0, yy), y); await wait(800);
      const p = await page.evaluate(() => __cd.primaries());
      down.push(p.length);
      if (p.length > 1) g1.push(`${w}x${h} down at y ${y}: ${p.join(', ')}`);
      if (run('G7')) {
        // At rest: wait out reveals and the light, then count lamps on the screen.
        await wait(1400);
        // Keep the UI over the pictures and leave out the light baked into the artwork.
        const style = await page.addStyleTag({ content: '.pic :is(img, video), .pic::after { visibility: hidden !important; }' }); await wait(60);
        const bare = await page.screenshot();
        const spots = await visibleAmber(page, bare);
        await style.evaluate((s) => s.remove());
        const shot = shots ? await page.screenshot() : null;
        amber.push(spots.length);
        if (spots.length > 1) {
          g7.push(`${w}x${h} at y ${y}: ${spots.length} amber spots ${spots.map((s) => `[${s.x},${s.y} ${s.w}x${s.h}]`).join(' ')}`);
          if (shots) await sharp(shot).toFile(path.join(shots, `G7-${w}x${h}-y${y}.png`));
        }
      }
    }
    for (const y of [...ys].reverse()) {
      await page.evaluate((yy) => scrollTo(0, yy), y); await wait(800);
      const p = await page.evaluate(() => __cd.primaries());
      up.push(p.length);
      if (p.length > 1) { g1.push(`${w}x${h} up at y ${y}: ${p.join(', ')}`); if (shots) await page.screenshot({ path: path.join(shots, `G1-${w}x${h}-up-y${y}.png`) }); }
    }
    console.log(`  ${w}x${h}: primaries down ${down.join('')} up ${up.join('')}${run('G7') ? ` | amber spots ${amber.join('')}` : ''}${page.__errors.length ? ` | errors: ${page.__errors.join(' | ')}` : ''}`);
    const pool = page.locator('#buying-pool:has(.diagram-field) input[value="pool"]');
    if (run('G1') && await pool.count()) {
      await open(page, new URL('#how', base).href);
      const returnNav = async () => {
        await page.evaluate(() => scrollBy(0, 20)); await wait(100);
        await page.evaluate(() => scrollBy(0, -24)); await wait(300);
      };
      await page.locator('#buying-pool .pool-command').scrollIntoViewIfNeeded();
      await returnNav();
      const available = await page.evaluate(() => __cd.primaries());
      if (available.length !== 1 || !available[0].includes('pool-command'))
        g1.push(`${w}x${h} before pooling after scrolling up: ${available.join(', ')}`);
      await pool.check();
      await page.locator('#buying-pool .portal-link').scrollIntoViewIfNeeded();
      await returnNav();
      const active = await page.evaluate(() => __cd.primaries());
      if (active.length !== 1 || !active[0].includes('portal-link'))
        g1.push(`${w}x${h} with a pooled booking after scrolling up: ${active.join(', ')}`);
    }
    await ctx.close();
  }
  // The same count with JavaScript off (the nav cannot hand over then), going down the page.
  if (run('G1')) {
    for (const [w, h] of [[1440, 900], [390, 844], [320, 640]]) {
      const { ctx, page } = await newPage(w, h, { javaScriptEnabled: false });
      await page.goto(base, { waitUntil: 'load' }); await wait(300);
      await page.evaluate(install);
      const H = await page.evaluate(() => document.documentElement.scrollHeight);
      const seen = [];
      for (let y = 0; y < H; y += Math.round(h / 2)) {
        await page.evaluate((yy) => scrollTo(0, yy), y); await wait(120);
        const p = await page.evaluate(() => __cd.primaries());
        seen.push(p.length);
        if (p.length > 1) g1.push(`${w}x${h} without JavaScript at y ${y}: ${p.join(', ')}`);
      }
      console.log(`  ${w}x${h} without JavaScript: primaries down ${seen.join('')}`);
      await ctx.close();
    }
    gate('G1', 'at most one primary button per screen, down and up (and without JavaScript)', !g1.length, g1.join('\n'));
  }
  if (run('G7')) gate('G7', 'at most one amber element at rest per screen', !g7.length, g7.join('\n'));
}

// ===================================================================================================
// G2: at 320 px, no button label clips and no link wraps (also in the sent panel).
if (run('G2')) {
  const bad = [];
  const { ctx, page } = await newPage(320, 640);
  await open(page, base, { settle: 800 });
  await walk(page, 640);
  // the nav as it returns on the way up
  await page.evaluate(() => scrollTo(0, 2000)); await wait(500); await page.evaluate(() => scrollTo(0, 1800)); await wait(700);
  const check = () => page.evaluate(() => {
    // Lines of text: the line boxes of the element's text nodes (not its child elements' boxes).
    const lines = (el) => {
      const tops = [], tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.data.trim() && !n.parentElement.closest('.vh') ? 1 : 2) });
      for (let n; (n = tw.nextNode());) { const r = document.createRange(); r.selectNodeContents(n); for (const b of r.getClientRects()) { if (b.width < 1) continue; if (!tops.some((t) => Math.abs(t - b.top) < 3)) tops.push(b.top); } }
      return tops.length;
    };
    const out = [], seen = [];
    for (const el of document.querySelectorAll('a, button')) {
      if (!el.textContent.trim() || el.closest('[hidden]')) continue;
      if (!__cd.visible(el)) continue;
      const b = el.getBoundingClientRect();
      const label = el.matches('.btn, .tlink') ? el.querySelector('span') || el : el;
      const lb = label.getBoundingClientRect();
      const clips = el.scrollWidth > el.clientWidth + 0.5 || lb.right > b.right + 0.5 || lb.left < b.left - 0.5;
      const n = lines(label);
      seen.push(`${el.textContent.trim().slice(0, 28)}:${n}`);
      if (clips || n > 1) out.push(`${__cd.who(el)} "${el.textContent.trim().slice(0, 40)}" ${clips ? 'clips' : ''} ${n > 1 ? `wraps onto ${n} lines` : ''}`);
    }
    return { out, n: seen.length };
  });
  const a = await check();
  bad.push(...a.out);
  // the sent panel: fill the form validly and send
  const sent = await page.evaluate(() => !!document.getElementById('apply-form'));
  let n2 = 0, prim = [];
  if (sent) {
    await page.fill('#f-name', 'Test Person'); await page.fill('#f-company', 'Test Forwarding'); await page.fill('#f-email', 'test@example.com');
    await page.selectOption('#f-country', { index: 1 });
    await page.click('[data-submit]'); await wait(700);
    const b = await check(); bad.push(...b.out.map((s) => 'sent panel: ' + s)); n2 = b.n;
    prim = await page.evaluate(() => __cd.primaries());
    if (prim.length !== 1) bad.push(`sent panel: ${prim.length} primaries in view (${prim.join(', ')})`);
  }
  console.log(`  320x640: ${a.n} buttons and links checked on the page, ${n2} with the sent panel open (primaries there: ${prim.length})`);
  await ctx.close();
  gate('G2', 'at 320 px no button label clips and no link wraps', !bad.length, bad.join('\n'));
}

// ===================================================================================================
// G3 and G4: measure the layout at four desktop widths and the stern up to 1920.
if (run('G3') || run('G4')) {
  const g3 = [], g4 = [], log3 = [], log4 = [];
  for (const [w, h] of [...DESK, [1157, 780], [900, 768], [1920, 1080]]) {
    const { ctx, page } = await newPage(w, h);
    await open(page, base, { settle: 800 });
    await page.evaluate(() => __cd.revealAll()); await wait(300);
    const m = await page.evaluate(() => {
      const { R } = __cd;
      const locks = {};
      const d = (a, b, ka, kb) => (a && b ? +(a[ka] - b[kb]).toFixed(2) : null);
      locks['problem split head (last baselines)'] = d(R('#problem-h'), R('.problem .head > .lead'), 'b', 'b');
      locks['problem plate top / first pain cap'] = d(R('.problem .plate'), R('.problem .pains > li:first-child .s'), 'y', 'y');
      locks['problem plate foot / statement baseline'] = d(R('.problem .plate'), R('.problem .statement'), 'b', 'b');
      locks['name stage top / H2 cap line'] = d(R('.name .cloth__stage'), R('#name-h'), 'y', 'y');
      const nightEnd = R('.how__night'), spread = R('.pool-spread');
      const gainsChapter = R('#member-gains'), gainsHeading = R('#member-gains .gains-heading'), gainsEnd = R('#member-gains .gains');
      const gainsGround = getComputedStyle(document.querySelector('#member-gains')).backgroundColor;
      const headingGround = getComputedStyle(document.querySelector('#member-gains .gains-heading')).backgroundColor;
      locks['Member gains heading shares chapter ground'] = Number(headingGround !== gainsGround && headingGround !== 'rgba(0, 0, 0, 0)');
      const portalStart = R('#member-portal'), portalTitle = R('#portal-h'), portalSpread = R('#member-portal > .wrap');
      const spacingTokens = getComputedStyle(document.documentElement);
      const interval = parseFloat(spacingTokens.getPropertyValue('--s-sec'));
      const photoInterval = parseFloat(spacingTokens.getPropertyValue('--s-melt'));
      const scaleStatement = R('#scale-statement');
      const challengeSpread = R('#problem > .spread');
      const quay = R('#quay');
      const quayGround = document.querySelector('.how > .band-ground');
      if (scaleStatement && challengeSpread && quay && quayGround) {
        const craneTip = parseFloat(getComputedStyle(quayGround).getPropertyValue('--crane-tip')) / 100;
        const above = scaleStatement.y - challengeSpread.b;
        const below = quay.y + quay.h * craneTip - scaleStatement.b;
        locks['scale statement / crane spacing'] = +(below - above).toFixed(2);
      }
      const harbour = document.querySelector('#harbour');
      const formAction = R('#apply [data-submit]');
      if (harbour && formAction) {
        locks['form action / harbour'] = +(R(harbour).y - formAction.b
          - parseFloat(getComputedStyle(harbour).marginBlockStart)).toFixed(2);
      }
      for (const [from, to, spacing = interval] of [
        ['#top', '#problem > .head', photoInterval],
        ['.pool-spread', '#portal-h'],
        ['#member-portal > .wrap', '#member-gains .gains-heading'],
        ['#member-gains .gains', '#not > .wrap'],
        ['#not > .wrap', '#name > .wrap'],
        ['#name > .wrap', '#who > .wrap'],
        ['#who > .wrap', '#joining > .wrap'],
        ['#joining > .wrap', '#apply > .wrap'],
      ]) {
        const distance = d(R(to), R(from), 'y', 'b');
        locks[`chapter interval to ${to}`] = distance === null ? null : +(distance - spacing).toFixed(2);
      }
      const halfInterval = interval / 2;
      locks['buying spread to colour edge'] = nightEnd.b - spread.b - halfInterval;
      locks['colour edge to portal title'] = portalTitle.y - portalStart.y - halfInterval;
      locks['portal contents to colour edge'] = portalStart.b - portalSpread.b - halfInterval;
      locks['colour edge to Member gains heading'] = gainsHeading.y - gainsChapter.y - halfInterval;
      locks['Member gains panels to colour edge'] = gainsChapter.b - gainsEnd.b - halfInterval;
      locks['Member gains title / panel left'] = d(R('#gains-h'), gainsEnd, 'x', 'x');
      if (document.querySelector('.portal-layout')) {
        locks['portal title / diagram top'] = d(R('#portal-h'), R('.portal-visual .index'), 'y', 'y');
        locks['portal title / launch table left'] = d(R('#portal-h'), R('.lanes ul'), 'x', 'x');
        locks['buying title / controls left'] = d(R('#how-h'), R('.plate-keys'), 'x', 'x');
        if (innerWidth >= 1100) {
          locks['buying title / gains title left'] = d(R('#how-h'), R('#gains-h'), 'x', 'x');
          locks['buying drawing / portal drawing left'] = d(R('.diagram-field'), R('.portal-visual'), 'x', 'x');
          locks['buying drawing / portal drawing right'] = d(R('.diagram-field'), R('.portal-visual'), 'r', 'r');
        }
      } else {
        locks['portal title / lanes title cap line'] = d(R('.portal h3'), R('.lanes h3'), 'y', 'y');
      }
      const gainsList = document.querySelector('.gains');
      const gains = [...gainsList.querySelectorAll('.gain')];
      const headings = gains.map(item => item.querySelector('h3'));
      const descriptions = gains.map(item => item.querySelector('p'));
      const typography = element => {
        const {fontFamily, fontSize, fontWeight, lineHeight, letterSpacing} = getComputedStyle(element);
        return [fontFamily, fontSize, fontWeight, lineHeight, letterSpacing].join('|');
      };
      const linesOf = node => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return [...range.getClientRects()];
      };
      locks['benefit headings use one type style'] = Number(new Set(headings.map(typography)).size !== 1);
      locks['benefit copy uses one type style'] = Number(new Set(descriptions.map(typography)).size !== 1);
      for (let i = 0; i < gains.length; i++) {
        if (innerWidth > 999) {
          locks[`benefit ${i + 1} heading baseline`] = linesOf(headings[i])[0].top - linesOf(headings[0])[0].top;
        } else {
          locks[`benefit ${i + 1} title aligned with first`] = d(R(headings[i]), R(headings[0]), 'x', 'x');
          if (getComputedStyle(descriptions[i]).display === 'none') continue;
        }
        locks[`benefit ${i + 1} heading and copy left`] = d(R(headings[i]), R(descriptions[i]), 'x', 'x');
        const preceding = innerWidth > 999 ? headings[i] : gains[i].querySelector('.gain-art');
        const gap = R(descriptions[i]).y - R(preceding).b;
        locks[`benefit ${i + 1} gap before copy`] = gap - parseFloat(getComputedStyle(descriptions[i]).marginBlockStart);
      }
      const creditBreak = gainsList.querySelector('p br');
      const credit = creditBreak && creditBreak.nextSibling;
      const previousLine = creditBreak && creditBreak.previousSibling;
      if (credit && previousLine && linesOf(credit).length) {
        locks['credit condition follows the body leading'] = linesOf(credit)[0].top - linesOf(previousLine).at(-1).top -
          parseFloat(getComputedStyle(creditBreak.parentElement).lineHeight);
      }

      const joiningSteps = [...document.querySelectorAll('#joining .step')];
      const stepHeadings = joiningSteps.map(step => step.querySelector('h3'));
      const stepCopy = joiningSteps.map(step => step.querySelector('p'));
      locks['joining headings use one type style'] = Number(new Set(stepHeadings.map(typography)).size !== 1);
      locks['joining descriptions use one type style'] = Number(new Set(stepCopy.map(typography)).size !== 1);
      const titleToCopy = Math.min(16, Math.max(12, innerWidth * .013));
      for (let i = 0; i < joiningSteps.length; i++) {
        const title = R(stepHeadings[i]), copy = R(stepCopy[i]);
        const number = R(joiningSteps[i].querySelector('.n'));
        const body = getComputedStyle(stepCopy[i]);
        locks[`joining step ${i + 1} shared left edge`] = copy.x - title.x;
        locks[`joining step ${i + 1} title-to-copy gap`] = copy.y - title.b - titleToCopy;
        locks[`joining step ${i + 1} first baseline`] = title.b - number.b -
          (linesOf(stepHeadings[i]).length - 1) * parseFloat(getComputedStyle(stepHeadings[i]).lineHeight);
        locks[`joining step ${i + 1} copy leading`] = parseFloat(body.lineHeight) - parseFloat(body.fontSize) * 1.45;
      }

      if (document.querySelector('.who__plate')) locks['who plate top / H2 cap line'] = d(R('.who__plate'), R('#who-h'), 'y', 'y');
      const marketLabels = [...document.querySelectorAll('.who__list a > span:first-child')].map(R);
      const marketGaps = marketLabels.slice(1).map((label, index) => label.y - marketLabels[index].b);
      if (marketGaps.length) {
        const smallestGap = Math.min(...marketGaps);
        locks['market label boxes stay clear'] = Math.min(0, smallestGap);
        locks['market label gaps match'] = Math.max(...marketGaps) - smallestGap;
      }
      const lk = R('.foot .lockup .mark') || R('.foot .lockup'), lg = R('.foot__legal');
      if (lk && lg) locks['footer lockup / legal centre line'] = +((lk.y + lk.b) / 2 - (lg.y + lg.b) / 2).toFixed(2);
      locks['footer line / copyright baseline'] = d(R('.foot__line'), R('.foot__copy'), 'b', 'b');
      const img = document.querySelector('#hero-pic img.dusk'), grid = document.querySelector('.hero__grid');
      const stern = +getComputedStyle(document.querySelector('.hero')).getPropertyValue('--stern');
      const ib = img.getBoundingClientRect(), gb = grid.getBoundingClientRect();
      return { locks, stern: { x: +(ib.left + ib.width * stern).toFixed(2), edge: +gb.right.toFixed(2) } };
    });
    if (w !== 1920) {
      for (const [k, v] of Object.entries(m.locks)) {
        if (v === null) { g3.push(`${w}: ${k}: element missing`); continue; }
        if (Math.abs(v) > 0.5) g3.push(`${w}: ${k} off by ${v} px`);
      }
      log3.push(`${w}: ${Object.entries(m.locks).map(([k, v]) => `${k} ${v === null ? 'missing' : +v.toFixed(2)}`).join(' | ')}`);
    }
    const miss = +(m.stern.x - m.stern.edge).toFixed(2);
    log4.push(`${w}: stern ${m.stern.x} vs edge ${m.stern.edge} (${miss})`);
    if (Math.abs(miss) > 1) g4.push(`${w}: stern ${m.stern.x}, right text edge ${m.stern.edge}, miss ${miss} px`);
    await ctx.close();
  }
  if (run('G3')) { console.log(`  locks in px:\n  ${log3.join('\n  ')}`); gate('G3', 'alignment within 0.5 px at 900, 1024, 1157, 1280 and 1440', !g3.length, g3.join('\n')); }
  if (run('G4')) { console.log(`  ${log4.join('\n  ')}`); gate('G4', 'hero stern within 1 px of the right text edge at 1024, 1157, 1280, 1440, 1920', !g4.length, g4.join('\n')); }
}

// ===================================================================================================
// G5: text clearance from the edges at 1440 and 390; no sideways scroll from 320 to 2560.
if (run('G5')) {
  const bad = [], log = [];
  for (const [w, h, min] of [[1440, 900, 96], [390, 844, 24]]) {
    const { ctx, page } = await newPage(w, h);
    await open(page, base, { settle: 800 });
    await walk(page, h);
    await page.evaluate(() => __cd.revealAll());
    // the nav with its links and button, as it returns on the way up
    await page.evaluate(() => scrollTo(0, 2400)); await wait(500); await page.evaluate(() => scrollTo(0, 2200)); await wait(800);
    const r = await page.evaluate((min) => {
      let near = { d: 1e9 }; const close = [];
      for (const t of __cd.texts()) for (const b of t.rects) {
        const d = Math.min(b.x, innerWidth - (b.x + b.w));
        if (d < near.d) near = { d: +d.toFixed(2), who: t.who, text: t.text };
        if (d < min - 0.01) close.push(`${t.who} "${t.text}" ${d.toFixed(2)} px`);
      }
      return { near, close: [...new Set(close)] };
    }, min);
    log.push(`${w}: nearest text ${r.near.d} px (${r.near.who} "${r.near.text}")`);
    bad.push(...r.close.map((c) => `${w}: ${c}`));
    await ctx.close();
  }
  // sideways scroll: resize one live page through the widths, then fresh loads at the edges
  const widths = [320, 340, 359, 360, 375, 390, 414, 480, 600, 700, 760, 761, 800, 900, 1000, 1024, 1100, 1101, 1180, 1280, 1366, 1440, 1600, 1920, 2240, 2560];
  const { ctx, page } = await newPage(1440, 900);
  await open(page, base, { settle: 600 });
  await walk(page, 900, 250);
  const over = [];
  for (const w of widths) {
    await page.setViewportSize({ width: w, height: 900 }); await wait(250);
    const o = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (o > 0) over.push(`${w}: scrolls sideways by ${o} px`);
  }
  await ctx.close();
  for (const w of [320, 390, 761, 1024, 2560]) {
    const { ctx: c, page: p } = await newPage(w, 800);
    await open(p, base, { settle: 400 }); await walk(p, 800, 250);
    const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (o > 0) over.push(`${w} (fresh load): scrolls sideways by ${o} px`);
    await c.close();
  }
  console.log(`  ${log.join('\n  ')}\n  sideways scroll checked at ${widths.join(', ')} (resized) and 320, 390, 761, 1024, 2560 (fresh loads)`);
  bad.push(...over);
  gate('G5', 'text at least 96 px (1440) and 24 px (390) from the edge; no sideways scroll 320 to 2560', !bad.length, bad.join('\n'));
}

// ===================================================================================================
// G6: every text against the worst pixel behind it, at five sizes; the hero in both takes.
if (run('G6')) {
  const bad = [], log = [];
  // Hide HTML glyphs for the background sample. The illustration remains part of that background.
  const HIDE = `
    *, *::before, *::after { -webkit-text-fill-color: transparent !important; text-shadow: none !important; text-decoration-color: transparent !important; caret-color: transparent !important; }
  `;
  const measure = (data, info, items, out, label) => {
    for (const t of items) {
      if (t.svg) continue;
      const [tr, tg, tb] = rgb(t.color);
      let worst = 99;
      for (const b of t.rects) {
        for (let y = Math.max(0, Math.floor(b.y)); y < Math.min(info.height, Math.ceil(b.y + b.h)); y++) {
          for (let x = Math.max(0, Math.floor(b.x)); x < Math.min(info.width, Math.ceil(b.x + b.w)); x++) {
            const i = (y * info.width + x) * info.channels, pr = data[i], pg = data[i + 1], pb = data[i + 2];
            const a = t.alpha; // translucent text is blended over the pixel it sits on
            const c = ratio(L(a * tr + (1 - a) * pr, a * tg + (1 - a) * pg, a * tb + (1 - a) * pb), L(pr, pg, pb));
            if (c < worst) worst = c;
          }
        }
      }
      const key = `${t.who} "${t.text}"`;
      if (!out.has(key) || out.get(key).c > worst) out.set(key, { c: worst, label });
    }
  };
  // A rotated or partly covered letter has a different painted outline from its DOM rectangle.
  async function measurePrintedText(page, seen, label) {
    for (const run of await svgContrast(page)) {
      if (!run.pixels) continue;
      const key = `${run.who} "${run.text}"`;
      if (!seen.has(key) || seen.get(key).c > run.contrast) {
        seen.set(key, { c: run.contrast, label });
      }
    }
  }
  for (const [w, h] of ALL) {
    // Measure both registered stills. The film is checked separately, through its full cue.
    const { ctx, page } = await newPage(w, h, { reducedMotion: 'reduce' });
    await open(page, base, { settle: 600 });
    await walk(page, h, 500);
    await page.evaluate(() => __cd.revealAll());
    await page.waitForFunction(() => document.querySelector('#hero-pic')?.classList.contains('is-lit'), null, { timeout: 10000 }).catch(() => {});
    await wait(2800);
    const seen = new Map();
    const H = await page.evaluate(() => document.documentElement.scrollHeight);
    const step = Math.round(h / 2);
    for (let y = 0; y < H; y += step) {
      await page.evaluate((yy) => scrollTo(0, yy), y); await wait(450);
      const items = (await page.evaluate(() => __cd.texts())).map((t) => ({ ...t, rects: t.rects.filter((b) => b.y >= 0 && b.y + b.h <= h) })).filter((t) => t.rects.length);
      const style = await page.addStyleTag({ content: HIDE }); await wait(60);
      const shot = await page.screenshot();
      await style.evaluate((s) => s.remove());
      const { data, info } = await sharp(shot).raw().toBuffer({ resolveWithObject: true });
      measure(data, info, items, seen, y === 0 ? 'lit' : `y ${y}`);
      if (items.some(t => t.svg)) await measurePrintedText(page, seen, `y ${y}`);
    }
    // Measure the extra labels revealed by each booking, pool and customer control.
    const desk = page.locator('#buying-pool[data-enhanced]');
    const deskControls = await desk.locator('button[data-pool-part], [data-pool-part] input[type="radio"]').all();
    if (await desk.count() && deskControls.length !== 3) bad.push(`${w}x${h}: expected three buying controls, found ${deskControls.length}`);
    for (const control of deskControls) {
      await control.scrollIntoViewIfNeeded();
      const label = await control.evaluate(el => {
        if (!(el instanceof HTMLButtonElement || el instanceof HTMLInputElement)) throw Error('Expected a buying control');
        el.click();
        return el.closest('[data-pool-part]').getAttribute('data-pool-part');
      });
      await wait(500);
      await measurePrintedText(page, seen, label);
    }
    // the nav on solid paper, as it returns
    await page.evaluate(() => scrollTo(0, 2400)); await wait(400); await page.evaluate(() => scrollTo(0, 2250)); await wait(900);
    {
      const items = (await page.evaluate(() => __cd.texts())).filter((t) => t.who.startsWith('header'));
      const style = await page.addStyleTag({ content: HIDE }); await wait(60);
      const shot = await page.screenshot(); await style.evaluate((s) => s.remove());
      const { data, info } = await sharp(shot).raw().toBuffer({ resolveWithObject: true });
      measure(data, info, items, seen, 'nav');
      if (items.some(t => t.svg)) await measurePrintedText(page, seen, 'nav');
    }
    // the hero's dusk take
    await page.evaluate(() => scrollTo(0, 0)); await wait(500);
    await page.evaluate(() => document.querySelectorAll('#hero-pic img.lit').forEach((i) => { i.style.transition = 'none'; i.style.opacity = '0'; }));
    await wait(150);
    {
      const items = (await page.evaluate(() => __cd.texts())).map((t) => ({ ...t, rects: t.rects.filter((b) => b.y >= 0 && b.y + b.h <= h) })).filter((t) => t.rects.length);
      const style = await page.addStyleTag({ content: HIDE }); await wait(60);
      const shot = await page.screenshot(); await style.evaluate((s) => s.remove());
      const { data, info } = await sharp(shot).raw().toBuffer({ resolveWithObject: true });
      measure(data, info, items, seen, 'dusk');
      if (items.some(t => t.svg)) await measurePrintedText(page, seen, 'dusk');
    }
    // The film M0, while it is wired into the hero: text over eight frames of the cue, start to end
    // (it starts on the dusk still and holds on the lit one; the frames between are new pixels).
    const film = await page.evaluate(() => {
      const v = document.querySelector('#hero-pic video.film');
      if (!v) return null;
      return matchMedia('(max-width: 760px)').matches ? v.dataset.phoneWebm : v.dataset.desktopWebm;
    });
    if (film) {
      const ok = await page.evaluate((src) => new Promise((done) => {
        const el = document.querySelector('#hero-pic'), v = el.querySelector('video.film');
        v.muted = true; v.preload = 'auto'; v.src = src; v.hidden = false; el.classList.add('is-film');
        if (v.readyState >= 2) return done(true);
        v.addEventListener('loadeddata', () => done(true), { once: true });
        v.addEventListener('error', () => done(false), { once: true });
        setTimeout(() => done(false), 15000);
      }), film);
      if (!ok) bad.push(`${w}x${h}: the film ${film} did not load, so its frames were not measured`);
      else {
        const dur = await page.evaluate(() => document.querySelector('#hero-pic video.film').duration);
        for (const f of [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1]) {
          const t = Math.max(0, Math.min(dur - 0.04, f * dur));
          await page.evaluate((t) => new Promise((r) => {
            const v = document.querySelector('#hero-pic video.film');
            v.addEventListener('seeked', () => requestAnimationFrame(() => requestAnimationFrame(r)), { once: true });
            v.currentTime = t;
          }), t);
          const items = (await page.evaluate(() => __cd.texts())).map((x) => ({ ...x, rects: x.rects.filter((b) => b.y >= 0 && b.y + b.h <= h) })).filter((x) => x.rects.length);
          const style = await page.addStyleTag({ content: HIDE }); await wait(60);
          const shot = await page.screenshot(); await style.evaluate((s) => s.remove());
          const { data, info } = await sharp(shot).raw().toBuffer({ resolveWithObject: true });
          measure(data, info, items, seen, `film ${t.toFixed(2)} s`);
          if (items.some(t => t.svg)) await measurePrintedText(page, seen, `film ${t.toFixed(2)} s`);
        }
      }
    }
    const all = [...seen.entries()].sort((a, b) => a[1].c - b[1].c);
    log.push(`${w}x${h}: ${all.length} text runs; lowest ${all.slice(0, 3).map(([k, v]) => `${v.c.toFixed(2)}:1 ${k} (${v.label})`).join('; ')}`);
    for (const [k, v] of all) if (v.c < 4.5) bad.push(`${w}x${h}: ${k} ${v.c.toFixed(2)}:1 (${v.label})`);
    await ctx.close();
  }
  console.log(`  ${log.join('\n  ')}`);
  gate('G6', 'every text at least 4.5:1 against the worst pixel behind it', !bad.length, bad.join('\n'));
}

// ===================================================================================================
// G8: after a jump to any section (fresh load with the hash, a hash change from the top and from the
// foot, and every in-page link), nothing revealable in view is still hidden at 150 ms.
if (run('G8')) {
  const bad = [], ids = ['top', 'problem', 'how', 'buying-pool', 'member-gains', 'member-portal', 'not', 'name', 'cloth', 'who', 'joining', 'apply'];
  let cases = 0;
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const { ctx, page } = await newPage(w, h);
    for (const id of ids.slice(1)) {
      await open(page, base + '#' + id, { settle: 0 }); await wait(150); cases++;
      const a = await page.evaluate(() => __cd.hiddenReveals());
      if (a.length) bad.push(`${w}: fresh load #${id}: ${a.length} hidden (${[...new Set(a)].join(', ')})`);
    }
    for (const from of ['top', 'foot']) {
      for (const id of ids) {
        await open(page, base, { settle: 500 });
        if (from === 'foot') { await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await wait(700); }
        await page.evaluate((id) => { location.hash = '#' + id; }, id); await wait(150); cases++;
        const a = await page.evaluate(() => __cd.hiddenReveals());
        if (a.length) bad.push(`${w}: hash change from the ${from} to #${id}: ${a.length} hidden (${[...new Set(a)].join(', ')})`);
      }
    }
    // every in-page link, clicked where a visitor would click it
    await open(page, base, { settle: 500 });
    const links = await page.evaluate(() => [...document.querySelectorAll('main a[href*="#"], .nav a[href*="#"]')].map((a, i) => (a.dataset.cdi = i, { i, href: a.getAttribute('href'), who: __cd.who(a) })));
    for (const l of links) {
      await open(page, base, { settle: 400 });
      await page.evaluate(() => document.querySelectorAll('main a[href*="#"], .nav a[href*="#"]').forEach((a, i) => (a.dataset.cdi = i)));
      const inNav = l.who.startsWith('header');
      if (inNav) {
        if (w <= 760 && !/apply/.test(l.href)) continue; // phones show the nav button only
        await page.evaluate(() => scrollTo(0, 2400)); await wait(500); await page.evaluate(() => scrollTo(0, 2250)); await wait(900);
      } else {
        await page.evaluate((i) => { const a = document.querySelector(`[data-cdi="${i}"]`); scrollTo(0, a.getBoundingClientRect().top + scrollY - innerHeight / 2); }, l.i); await wait(1600);
      }
      const ok = await page.evaluate((i) => { const a = document.querySelector(`[data-cdi="${i}"]`); const r = a.getBoundingClientRect(); if (!__cd.visible(a) || r.bottom < 0 || r.top > innerHeight) return false; a.click(); return true; }, l.i);
      if (!ok) continue;
      await wait(150); cases++;
      const a = await page.evaluate(() => __cd.hiddenReveals());
      if (a.length) bad.push(`${w}: click ${l.who} (${l.href}): ${a.length} hidden (${[...new Set(a)].join(', ')})`);
    }
    await ctx.close();
  }
  console.log(`  ${cases} jumps checked at 1440x900 and 390x844`);
  gate('G8', 'nothing revealable in view still hidden 150 ms after a jump', !bad.length, bad.join('\n'));
}

// ===================================================================================================
// G9: reduced motion translates nothing; without JavaScript nothing is hidden.
if (run('G9')) {
  const bad = [], log = [];
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const { ctx, page } = await newPage(w, h, { reducedMotion: 'reduce' });
    await page.addInitScript(() => {
      // Every transform transition or animation that starts, even between two samples, with its length.
      window.__moves = [];
      const note = (e) => {
        const a = e.target.getAnimations().find((x) => (e.propertyName ? x.transitionProperty === e.propertyName : x.animationName === e.animationName));
        const dur = a?.effect?.getComputedTiming().duration || 0;
        const kf = a?.effect?.getKeyframes?.() || [];
        const moves = e.propertyName ? /transform|translate/.test(e.propertyName) : kf.some((k) => k.transform && k.transform !== 'none');
        if (moves && dur > 20) window.__moves.push(`${e.target.tagName.toLowerCase()}.${String(e.target.className).slice(0, 40)} ${e.type.replace('start', '')} of ${e.propertyName || e.animationName} (${Math.round(dur)} ms)`);
      };
      addEventListener('transitionstart', note, true); addEventListener('animationstart', note, true);
    });
    await open(page, base, { settle: 300 });
    const H = await page.evaluate(() => document.documentElement.scrollHeight);
    const moved = new Set();
    for (let y = 0; y < H; y += Math.round(h / 2)) {
      await page.evaluate((yy) => scrollTo(0, yy), y); await wait(300);
      const r = await page.evaluate(() => {
        const out = [];
        for (const e of document.querySelectorAll('[data-reveal], [data-enter]')) {
          const b = e.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) continue;
          const m = new DOMMatrixReadOnly(getComputedStyle(e).transform === 'none' ? undefined : getComputedStyle(e).transform);
          if (Math.abs(m.m41) > 0.01 || Math.abs(m.m42) > 0.01) out.push(`${__cd.who(e)} translated ${m.m41},${m.m42}`);
        }
        for (const a of document.getAnimations()) {
          const kf = a.effect?.getKeyframes?.() || [];
          const props = a.transitionProperty ? [a.transitionProperty] : kf.flatMap((k) => Object.keys(k));
          const dur = a.effect?.getComputedTiming?.().duration || 0;
          if (props.some((p) => /transform|translate/.test(p)) && dur > 20) {
            const moves = kf.some((k) => k.transform && k.transform !== 'none' && !/^matrix\(1, 0, 0, 1, 0, 0\)$/.test(k.transform)) || !!a.transitionProperty;
            if (moves) out.push(`${__cd.who(a.effect.target)} ${a.transitionProperty ? 'transition' : 'animation'} of ${props.join('/')} (${Math.round(dur)} ms)`);
          }
        }
        return out;
      });
      r.forEach((x) => moved.add(x));
    }
    (await page.evaluate(() => window.__moves)).forEach((x) => moved.add(x));
    const still = await page.evaluate(() => ({ canvas: !!document.querySelector('.cloth canvas'), lit: document.querySelector('#hero-pic')?.classList.contains('is-lit') }));
    log.push(`${w}x${h} reduced motion: cloth canvas ${still.canvas ? 'present' : 'absent (still shown)'}, hero lit ${still.lit}`);
    bad.push(...[...moved].map((m) => `${w}x${h} reduced motion: ${m}`));
    await ctx.close();
  }
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const { ctx, page } = await newPage(w, h, { javaScriptEnabled: false });
    await page.goto(base, { waitUntil: 'load' }); await wait(400);
    await page.locator('.cloth__still').scrollIntoViewIfNeeded();
    await page.locator('.cloth__still img').evaluate(img => img.decode().catch(() => {}));
    const r = await page.evaluate(() => {
      const out = [];
      const photo = document.querySelector('.cloth__still img');
      const surface = photo?.parentElement;
      const visibility = { checkOpacity: true, checkVisibilityCSS: true };
      const paintedOnSurface = !!photo?.currentSrc && !!surface &&
        getComputedStyle(surface).backgroundImage === `url("${photo.currentSrc}")`;
      const still = !!photo?.naturalWidth && surface.checkVisibility(visibility) &&
        (photo.checkVisibility(visibility) || paintedOnSurface);
      // Check each printed city and each user-selectable booking label in its visible state below.
      const meant = '.pic img.lit, .cloth__ink, .field__err, .form__msg, .sent, [data-submit], .vh, .skip, .need__phone';
      for (const e of document.querySelectorAll('body *')) {
        // Safari's decorative image loader may be hidden when its decoded photo is painted on the picture.
        if (e === photo && still && paintedOnSurface) continue;
        if (e.closest('script, style, noscript, template, [hidden], svg [display="none"]') || e.matches(meant) || e.closest(meant)) continue;
        // A ruled or hatched plate has intentionally translucent, non-content ink.
        // Its accessible label, captions, controls and each printed word are still checked.
        if (e.closest('svg[role="img"][aria-label]') && e.closest('[aria-hidden="true"]') &&
          e.matches('path, rect, line, circle, polyline, polygon, ellipse, use')) continue;
        // The digital figure reserves room for every caption, including its inactive ones.
        // Exercise the initial state and each radio's associated description below.
        if (e.matches('#buying-pool :is(.route-label, .docked-route), #buying-pool:has(.diagram-field) .pool-reading span[id^="desk-note-"]') ||
          e.closest('#buying-pool:has(.diagram-field) .portal-link')) continue;
        // Check the native Member gains controls and their alternate explanations below.
        if (e.closest('#member-gains :is(.gain-copy, [aria-hidden="true"], input[type="radio"])')) continue;
        const s = getComputedStyle(e);
        if (s.display === 'none') { if (e.matches('[data-reveal], [data-enter], p, h1, h2, h3, li, img, picture, figure, section')) out.push(`${e.tagName.toLowerCase()}.${e.className} display none`); continue; }
        if (+s.opacity < 1 || s.visibility === 'hidden') out.push(`${e.tagName.toLowerCase()}.${String(e.className).slice(0, 40)} opacity ${s.opacity} visibility ${s.visibility}`);
        if (e.matches('[data-reveal], [data-enter]') && s.transform !== 'none') out.push(`${e.tagName.toLowerCase()}.${e.className} transform ${s.transform}`);
      }
      const nav = [...document.querySelectorAll('.nav__act > *')].map((e) => getComputedStyle(e).visibility === 'visible' && getComputedStyle(e).display !== 'none');
      return { out, nav: nav.filter(Boolean).length + '/' + nav.length, still };
    });
    log.push(`${w}x${h} no JavaScript: nav items shown ${r.nav}, cloth still ${r.still ? 'present' : 'missing'}`);
    bad.push(...r.out.map((m) => `${w}x${h} no JS: ${m}`));
    if (!r.still) bad.push(`${w}x${h} no JS: the cloth still is missing`);
    const stations = page.locator('.cloth__stage').getByRole('radio');
    const count = await stations.count();
    if (count !== 4 || await stations.filter({ visible: true }).count() !== 4) {
      bad.push(`${w}x${h} no JS: expected four visible historical city controls`);
    }
    const selected = page.locator('.cloth__posts input:checked');
    if (await selected.getAttribute('value') !== 'london') bad.push(`${w}x${h} no JS: London must be printed at rest`);
    for (const station of await stations.all()) {
      await station.check();
      const read = await station.evaluate(input => {
        const description = document.getElementById(input.getAttribute('aria-describedby') ?? '')?.textContent.trim();
        const label = input.getAttribute('aria-label');
        const choices = [...document.querySelectorAll('[data-print]')].filter(el => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }));
        const face = choices[0] && [...choices[0].querySelectorAll('svg')].find(el => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }));
        const words = face && [...face.querySelectorAll('text')].filter(el => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })).map(el => el.textContent.trim()).join(' ');
        const selection = choices.map(el => el.getAttribute('data-print'));
        const readable = selection.length === 1 && selection[0] === input.value && label &&
          description && words?.includes(label) && words.includes(description);
        return { readable, selection, words };
      });
      if (!read.readable) bad.push(`${w}x${h} no JS: ${await station.getAttribute('value')} showed ${read.selection.join(', ')} with text "${read.words ?? ''}"`);
    }
    log.push(`${w}x${h} checked ${count} city selections and their printed histories without JavaScript`);
    const gains = page.locator('#member-gains .gains');
    const gainOptions = gains.getByRole('radio');
    if (await gainOptions.count() !== 4) bad.push(`${w}x${h} no JS: expected four Member gains controls`);
    for (const option of await gainOptions.all()) {
      await option.check();
      const read = await option.evaluate(async input => {
        const group = input.closest('.gains');
        await Promise.allSettled(group.getAnimations({subtree:true}).map(animation=>animation.finished));
        const descriptions = [...group.querySelectorAll('.gain-copy')].filter(note=>note.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}));
        return descriptions.length === 1 && descriptions[0].id === input.getAttribute('aria-describedby') && !!descriptions[0].textContent.trim();
      });
      if (!read) bad.push(`${w}x${h} no JS: the ${await option.getAttribute('value')} panel did not show its own description`);
    }
    log.push(`${w}x${h} checked all four Member gains explanations without JavaScript`);
    const desk = page.locator('#buying-pool');
    if (await desk.locator('.diagram-field').count()) {
      const inputs = desk.getByRole('radio');
      if (await inputs.count() !== 3 || await inputs.filter({visible:true}).count() !== 3)
        bad.push(`${w}x${h} no JS: expected three visible booking controls`);
      const visibleNotes = desk.locator('.pool-reading span[id^="desk-note-"]:visible');
      if (await visibleNotes.count() || !await desk.locator('.rest-note').isVisible() ||
        !await desk.locator('.ownership-note').isVisible() || await desk.locator('.portal-link').isVisible())
        bad.push(`${w}x${h} no JS: expected the opening buying explanation alone`);
      for (const [part, label] of [['booking','.route-label'], ['pool','.negotiated-label'], ['customers','.retained-label']]) {
        const control = desk.locator('input[value="' + part + '"]');
        await control.check();
        await wait(300);
        const noteId = part === 'customers' ? 'pool-customer-ownership' : 'desk-note-' + part;
        const note = desk.locator(`[id="${noteId}"]`);
        const drawing = desk.locator(label);
        const legible = await drawing.evaluate(el => el.checkVisibility({checkOpacity:true, checkVisibilityCSS:true}) && el.textContent.trim());
        const description = part === 'booking' ? `${noteId} booking-route-detail` : noteId;
        if (await visibleNotes.count() !== Number(part === 'booking') || await note.count() !== 1 ||
          await note.isVisible() !== (part !== 'pool') || !await desk.locator('.ownership-note').isVisible() ||
          await control.getAttribute('aria-describedby') !== description || !legible)
          bad.push(`${w}x${h} no JS: expected the ${part} description, an in-view ownership caption and a legible drawing label`);
        if (await desk.locator('.rest-note').isVisible() !== (part === 'customers'))
          bad.push(`${w}x${h} no JS: the pooling explanation is out of place while inspecting ${part}`);
        if (await desk.locator('.portal-link').isVisible() !== (part === 'pool'))
          bad.push(`${w}x${h} no JS: the link to the pooled booking does not match ${part}`);
        const frame = desk.locator('path.booking-frame, .booking-frame path').first();
        if (await frame.count()) {
          const visible = await frame.evaluate(async el => {
            await Promise.allSettled(el.getAnimations().map(animation => animation.finished));
            return el.checkVisibility({checkOpacity:true, checkVisibilityCSS:true});
          });
          if (visible !== (part === 'booking')) bad.push(`${w}x${h} no JS: booking selection frame in the wrong state for ${part}`);
        }
      }
      await desk.locator('input[value="pool"]').check();
      const route = await desk.locator('.route-label').textContent();
      const docked = desk.locator('.docked-route');
      if (!await docked.isVisible() || await docked.textContent() !== route)
        bad.push(`${w}x${h} no JS: expected the inspected route beside the pooled container`);
      await desk.locator('.portal-link').click();
      await page.waitForURL(/#member-portal$/);
      const shipmentRoute = page.locator('#member-portal .shipment-route:visible');
      if (!await shipmentRoute.isVisible() || await shipmentRoute.textContent() !== route)
        bad.push(`${w}x${h} no JS: the Shipments callout does not carry the booking route`);
      log.push(`${w}x${h} checked all three booking controls, their captions and their printed labels without JavaScript`);
    }
    await ctx.close();
  }
  console.log(`  ${log.join('\n  ')}`);
  gate('G9', 'reduced motion translates nothing; no JavaScript hides nothing', !bad.length, bad.join('\n'));
}

await browser.close();
if (server) server.close();
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length} of ${results.length} gates pass${failed.length ? `; failing: ${failed.map((r) => r.id).join(', ')}` : ''}`);
process.exit(failed.length ? 1 : 0);
