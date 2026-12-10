// Controls keep their size when their state changes, and nothing beside them moves.
// node scripts/check-steady-controls.mjs <base> <outdir> [--gate <base of a build gated by scripts/gate.mjs>]
//   e.g. node scripts/check-steady-controls.mjs http://127.0.0.1:4792 .shots/steady-controls
//
// Owner, 10 Dec 2026, on the Brand Name tour: "this jumps while clicking play, fix it and make sure it
// doesn't happen anywhere else". The toggle was as wide as its word, so each swap between Pause, Play
// and Replay resized the four city segments sharing its row. A sweep of every control on the site found
// the same fault in other forms: words swapped in place (the clip toggles and receipt, the booking's
// button and caption, the password page's Enter and Opening), panels of different heights taken in and
// out of layout (the Brand record views, Member gains under reduced motion), a button taken out of the
// header, form reasons pushing the button the reader just pressed, and a scrollbar gutter turned on only
// while a Brand sheet is open.
//
// Each control below lists its states. In one task, so nothing else runs between them, the check puts
// the control in each state and reads its box and its neighbours' boxes, at every width where the rows
// change shape, in Chromium and WebKit, with transitions held so each state is read as it ends. Then it
// presses the real controls and reads them again. A change of half a pixel or more fails.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { chromium, webkit } from 'playwright';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > -1 ? process.argv[i + 1] : d; };
const positional = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && !(all[i - 1] || '').startsWith('--'));
const base = (positional[0] || 'http://127.0.0.1:4792').replace(/\/$/, '');
const out = resolve(positional[1] || '.shots/steady-controls');
const gate = arg('gate', '')?.replace(/\/$/, '');
await mkdir(out, { recursive: true });
const report = [];
const failures = [];
const TOLERANCE = 0.5;
// The Name row changes shape at 1023/1024 (six columns), 848 and 761 (the toggle above the row) and
// 760 (phones); 1440 and 1280 are the review sizes, 390 and 320 the phone ones.
const WIDTHS = [1440, 1280, 1024, 1023, 900, 848, 761, 390, 320];
// Member gains sit side by side from 1000 px; "Time to pay" changed the row's height up to 1266 px.
const GAIN_WIDTHS = [1440, 1280, 1266, 1157, 1100, 1024, 1000];

const BOOKING = { label: '[data-label-start]', reset: '[data-label-end]', slot: '[data-slot-start]', received: '[data-slot-end]' };
const booking = (name, { pooled, received }) => ({ name, changes: [
  [BOOKING.label, 'hidden', pooled], [BOOKING.reset, 'hidden', !pooled], ['.play-booking', 'class:can-reset', pooled],
  [BOOKING.slot, 'hidden', received], [BOOKING.received, 'hidden', !received], [':scope', 'class:has-receipt', received],
] });
const nav = (name, zone) => ({ name, changes: [['#nav', 'class:has-cta', true],
  ...['at-form', 'at-joining-action', 'at-buying-action'].map(z => ['#nav', `class:${z}`, z === zone])] });

// Each control: its page, where it is (each: one per match), and how its states are made:
//   words   the data attributes holding the words it shows ([data-toggle-label], or its text)
//   radios  one state per radio
//   previews  one state per panel previewed
//   states  named lists of [selector, what, value]; what is text, hidden, checked, class:x or attr:x
// neighbours: boxes that must not change between the states (the control's own box is read too).
const CONTROLS = [
  { page: '/brand/', name: 'Name tour toggle', control: '#history [data-story-toggle]', words: ['play', 'pause', 'replay'],
    neighbours: ['#history .story-segment', '#history .story-bar', '#history .story-name', '#history .story-cities', '#history .split-nav'] },
  { page: '/brand/', name: 'Motion clip toggle', each: '[data-motion-clip]', control: '.clip-button', words: ['play', 'pause', 'replay'],
    neighbours: ['figcaption h3', 'figcaption p', 'figcaption', '.clip-legend > span'] },
  { page: '/brand/', name: 'Motion clip receipt', each: '[data-motion-clip]', optional: true, control: '[data-clip-receipt]', words: ['travel', 'arrival'],
    neighbours: ['.clip-legend', '.clip-legend > span', 'figcaption'] },
  { page: '/brand/', name: 'Booking button and caption', each: '[data-booking-proof]', control: '.play-booking',
    states: [booking('at the desk', { pooled: false, received: false }), booking('pooling', { pooled: true, received: false }),
      booking('received', { pooled: true, received: true })],
    neighbours: ['.receipt', '.art-captions > span', '.art-captions', '.proof-controls'] },
  { page: '/brand/', name: 'Record views', control: '#records .record-views', radios: '#records .record-views input',
    neighbours: ['#records .record-views label', '#records .record-body', '#records', '#records ~ *'] },
  { page: '/', name: 'Header application button', control: '#nav .nav__act',
    states: [nav('links', ''), nav('at the form', 'at-form'), nav('at the joining action', 'at-joining-action'), nav('at the buying action', 'at-buying-action')],
    neighbours: ['#nav .nav__act > *', '#nav .nav__sections summary', '#nav .nav__cta', '#nav .nav__link'] },
  { page: '/', name: 'Application form reasons', control: '#apply-form [data-submit]',
    states: [{ name: 'no reasons', changes: [['#apply-form .field__err', 'hidden', true], ['#apply-form .field', 'attr:data-bad', null]] },
      { name: 'four reasons', changes: [['#apply-form .field__err', 'hidden', false], ['#apply-form .field__err', 'text', 'Check this address.'],
        ['#apply-form .field:has(.field__err)', 'attr:data-bad', true]] }],
    neighbours: ['#apply-form .field', '#apply-form .form__end', '#apply-form', 'footer'] },
  ...['no-preference', 'reduce'].flatMap(motion => [
    { page: '/', motion, widths: GAIN_WIDTHS, name: `Member gains chosen (${motion} motion)`, control: '#member-gains .gains',
      radios: "#member-gains input[name='member-gain']", neighbours: ['#member-gains', '#member-gains + *'] },
    { page: '/', motion, widths: GAIN_WIDTHS, name: `Member gains previewed (${motion} motion)`, control: '#member-gains .gains',
      previews: { row: '#member-gains .gains', item: '#member-gains .gain' }, neighbours: ['#member-gains', '#member-gains + *'] },
  ]),
  // Read as laid out, before the page's step-back transform: the page behind an open sheet must not
  // reflow, with classic scrollbars (Windows, or a Mac set to show them) or hidden ones.
  ...['classic', 'default'].map(scrollbars => ({ page: '/brand/', engines: scrollbars === 'classic' ? ['chromium'] : undefined, scrollbars,
    layout: true, probe: true, name: `Page behind a Brand sheet (${scrollbars} scrollbars)`, control: 'main',
    states: [{ name: 'at rest', changes: [] }, { name: 'behind a sheet', changes: [['body', 'attr:data-page-back', true]] }],
    neighbours: ['[data-vw-probe]', '#history .case-pill', '#history .story-cities', 'main h2'] })),
];

async function settleOpening(page) {
  await page.waitForFunction(() => !document.documentElement.classList.contains('loading'), null, { timeout: 10000 });
  await page.evaluate(() => Promise.race([Promise.all(document.getAnimations()
    .filter(a => a.timeline === document.timeline && a.effect?.getComputedTiming().endTime !== Infinity)
    .map(a => a.finished.catch(() => {}))), new Promise(done => setTimeout(done, 6000))]));
}

// Every state of one control, read in one task. Everything touched is put back as it was.
const measure = (page, spec) => page.evaluate(spec => {
  const r2 = v => Math.round(v * 100) / 100;
  const rect = el => { const r = el.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(r2); };
  const laid = el => { let x = 0, y = 0; for (let n = el; n && n !== document.body; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return [x, y, el.offsetWidth, el.offsetHeight].map(r2); };
  const box = spec.layout ? laid : rect;
  const held = document.createElement('style');
  held.textContent = '*, *::before, *::after { transition: none !important; }';
  document.head.append(held);
  let probe = null;
  if (spec.probe) {
    probe = document.createElement('div');
    probe.setAttribute('data-vw-probe', '');
    probe.style.cssText = 'position:absolute;top:0;left:0;width:100vw;height:1px;visibility:hidden;pointer-events:none';
    document.body.append(probe);
  }
  const scopes = spec.each ? [...document.querySelectorAll(spec.each)] : [document];
  const results = scopes.map((scope, i) => {
    const all = sel => sel === ':scope' ? [scope] : [...scope.querySelectorAll(sel)];
    const control = all(spec.control)[0];
    if (!control) return { i, skipped: spec.optional ? 'not here' : 'missing' };
    if (!control.getClientRects().length) return { i, skipped: 'hidden' };
    let states;
    if (spec.words) {
      const label = control.querySelector('[data-toggle-label]') ?? control.querySelector('span') ?? control;
      const words = [...new Set([label.textContent, ...spec.words.map(k => control.dataset[k])].filter(Boolean))];
      states = words.map(word => ({ name: word, changes: [[label, 'text', word]] }));
    } else if (spec.radios) {
      states = all(spec.radios).map(input => ({ name: input.value, changes: [[input, 'checked', true]] }));
    } else if (spec.previews) {
      const row = all(spec.previews.row)[0];
      states = [{ name: 'none', changes: [[row, 'attr:data-preview', null]] }, ...all(spec.previews.item).map((item, n) => ({
        name: `panel ${n + 1}`, changes: [[row, 'attr:data-preview', true], ...all(spec.previews.item).map(other => [other, 'class:is-preview', other === item])] }))];
    } else {
      states = spec.states.map(s => ({ name: s.name, changes: s.changes.flatMap(([sel, what, value]) => all(sel).map(el => [el, what, value])) }));
    }
    const read = (el, what) => what === 'text' ? el.textContent : what === 'hidden' ? el.hidden : what === 'checked' ? el.checked
      : what.startsWith('class:') ? el.classList.contains(what.slice(6)) : el.getAttribute(what.slice(5));
    const write = (el, what, v) => {
      if (what === 'text') el.textContent = v;
      else if (what === 'hidden') el.hidden = v;
      else if (what === 'checked') el.checked = v;
      else if (what.startsWith('class:')) el.classList.toggle(what.slice(6), !!v);
      else if (v === null || v === false) el.removeAttribute(what.slice(5));
      else el.setAttribute(what.slice(5), v === true ? '' : v);
    };
    const saved = [];
    for (const s of states) for (const [el, what] of s.changes) if (!saved.some(x => x[0] === el && x[1] === what)) saved.push([el, what, read(el, what)]);
    // A radio group is put back by checking its first choice last.
    const restore = () => [...saved].sort((a, b) => (a[1] === 'checked' && a[2]) - (b[1] === 'checked' && b[2])).forEach(([el, what, v]) => write(el, what, v));
    const neighbours = spec.neighbours.flatMap(sel => all(sel).map((el, n) => [`${sel}[${n}]`, el]));
    const readings = states.map(s => {
      restore();
      for (const [el, what, v] of s.changes) write(el, what, v);
      return { word: s.name, control: box(control), neighbours: Object.fromEntries(neighbours.map(([key, el]) => [key, box(el)])) };
    });
    restore();
    return { i, states: readings };
  });
  probe?.remove();
  held.remove();
  return results;
}, spec);

function compare(name, states) {
  const [first, ...rest] = states;
  let worst = { by: 0 };
  for (const state of rest) {
    const pairs = [['control', first.control, state.control], ...Object.keys(first.neighbours).map(k => [k, first.neighbours[k], state.neighbours[k]])];
    for (const [what, a, b] of pairs) {
      if (!b) continue;
      const by = Math.max(...a.map((v, j) => Math.abs(v - b[j])));
      if (by > worst.by) worst = { by: Math.round(by * 100) / 100, what, from: first.word, to: state.word, a, b };
    }
  }
  if (worst.by >= TOLERANCE) failures.push(`${name}: ${worst.what} moves ${worst.by} px from "${worst.from}" to "${worst.to}" (${worst.a} -> ${worst.b})`);
  return worst;
}

for (const [engine, type] of [['chromium', chromium], ['webkit', webkit]]) {
  const groups = new Map();
  for (const spec of CONTROLS.filter(c => !c.engines || c.engines.includes(engine))) {
    const key = [spec.page, spec.motion || 'no-preference', spec.scrollbars || 'default'].join(' ');
    groups.set(key, [...(groups.get(key) || []), spec]);
  }
  const browsers = {};
  const launch = async scrollbars => browsers[scrollbars] ??= await type.launch(scrollbars === 'classic' ? { ignoreDefaultArgs: ['--hide-scrollbars'] } : {});
  try {
    for (const specs of groups.values()) {
      const { page: path, motion = 'no-preference', scrollbars = 'default' } = specs[0];
      const browser = await launch(scrollbars);
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: motion });
      const page = await context.newPage();
      await page.goto(base + path);
      await settleOpening(page);
      if (scrollbars === 'classic' && await page.evaluate(() => innerWidth - document.documentElement.clientWidth) === 0) {
        for (const spec of specs) report.push({ name: `${engine} ${spec.name}`, skipped: 'no classic scrollbar in this browser' });
        await context.close();
        continue;
      }
      for (const width of [...new Set(specs.flatMap(s => s.widths || WIDTHS))].sort((a, b) => b - a)) {
        await page.setViewportSize({ width, height: width < 761 ? 844 : 900 });
        await page.waitForTimeout(250);
        for (const spec of specs.filter(s => (s.widths || WIDTHS).includes(width))) {
          // Bring the control into view so lazy parts above it have painted and its row has its size.
          await page.evaluate(sel => document.querySelector(sel)?.scrollIntoView({ block: 'center' }), spec.each ? `${spec.each} ${spec.control}` : spec.control);
          await page.waitForTimeout(150);
          for (const result of await measure(page, spec)) {
            const name = `${engine} ${width} ${spec.name}${spec.each ? ' ' + (result.i + 1) : ''}`;
            if (result.skipped) { if (result.skipped !== 'not here') report.push({ name, skipped: result.skipped }); continue; }
            report.push({ name, words: result.states.map(s => s.word), worst: compare(name, result.states) });
          }
        }
      }
      await context.close();
    }

    const browser = await launch('default');
    // The real controls, pressed, at a desktop and a phone width: the Name toggle from Pause (or Replay,
    // if the pass has ended) to its next word, and the booking from the desk to its receipt.
    for (const [width, height] of [[1440, 900], [390, 844]]) {
      const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 761 });
      const page = await context.newPage();
      await page.goto(base + '/brand/');
      await settleOpening(page);
      const toggle = page.locator('#history [data-story-toggle]');
      await page.evaluate(() => document.querySelector('#history .cloth__stage').scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(300);
      if (await toggle.isHidden()) report.push({ name: `${engine} ${width} Name toggle pressed`, skipped: 'hidden' });
      else {
        const read = () => page.evaluate(() => {
          const box = el => { const r = el.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(v => Math.round(v * 100) / 100); };
          const toggle = document.querySelector('#history [data-story-toggle]');
          return { word: (toggle.querySelector('[data-toggle-label]') ?? toggle.querySelector('span')).textContent, control: box(toggle),
            neighbours: Object.fromEntries([...document.querySelectorAll('#history .story-segment')].map((el, i) => [`segment ${i}`, box(el)])) };
        });
        const before = await read();
        await toggle.focus();
        await page.keyboard.press('Enter');
        await page.waitForTimeout(400);
        const after = await read();
        assert.notEqual(after.word, before.word, `${engine} ${width}: pressing the Name toggle changes its word`);
        report.push({ name: `${engine} ${width} Name toggle pressed`, words: [before.word, after.word], worst: compare(`${engine} ${width} Name toggle pressed`, [before, after]) });
      }

      const action = page.locator('[data-booking-proof] .play-booking');
      await action.scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      const readBooking = word => page.evaluate(word => {
        const box = el => { const r = el.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(v => Math.round(v * 100) / 100); };
        const proof = document.querySelector('[data-booking-proof]');
        return { word, control: box(proof.querySelector('.play-booking')),
          neighbours: Object.fromEntries([...proof.querySelectorAll('.art-captions > span, .pool-destination > :not(svg)')].map((el, i) => [`caption ${i}`, box(el)])) };
      }, word);
      const desk = await readBooking('at the desk');
      if (width < 761) await action.tap(); else await action.click();
      await page.locator('[data-booking-proof].has-receipt').waitFor({ timeout: 5000 });
      await page.waitForTimeout(200);
      const received = await readBooking('received');
      report.push({ name: `${engine} ${width} Booking pressed`, words: [desk.word, received.word], worst: compare(`${engine} ${width} Booking pressed`, [desk, received]) });
      await context.close();
    }

    // The password page, on a gated build: a wrong password, then a second try. While the password is
    // checked the button reads Opening; it must keep its width, and on the second try its place too.
    if (gate) {
      for (const [width, height] of [[1440, 900], [390, 844]]) {
        const context = await browser.newContext({ viewport: { width, height } });
        const page = await context.newPage();
        await page.goto(gate + '/');
        const input = page.locator('#k-gate-pw');
        await input.waitFor({ state: 'visible', timeout: 10000 });
        // The button as each frame is painted: read by a ResizeObserver, which runs after every frame
        // callback and layout and before paint (a frame callback can run before the gate's own, which
        // hides and shows its reason within one frame, and read a state that is never painted). A
        // one-pixel box resized in every frame makes the observer run in every frame.
        const watch = () => page.evaluate(() => {
          const btn = document.querySelector('.gate__btn');
          const beat = document.createElement('div');
          beat.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;visibility:hidden;pointer-events:none';
          document.body.append(beat);
          window.__steady = [];
          const seen = new ResizeObserver(() => { const r = btn.getBoundingClientRect(); window.__steady.push({ word: btn.textContent.trim(), box: [r.x, r.y, r.width, r.height].map(v => Math.round(v * 100) / 100) }); });
          seen.observe(beat);
          let flip = false;
          const tick = () => { flip = !flip; beat.style.width = flip ? '2px' : '1px'; window.__steadyFrame = requestAnimationFrame(tick); };
          tick();
          // Whether the label ever read something else, noted as it changes, whatever the frame rate.
          window.__steadyWas = btn.textContent.trim();
          window.__steadyChanged = false;
          const label = new MutationObserver(() => { if (btn.textContent.trim() !== window.__steadyWas) window.__steadyChanged = true; });
          label.observe(btn, { subtree: true, childList: true, characterData: true });
          window.__steadyStop = () => { cancelAnimationFrame(window.__steadyFrame); seen.disconnect(); label.disconnect(); beat.remove(); };
        });
        const frames = () => page.evaluate(() => { window.__steadyStop(); return window.__steady; });
        // The password has been checked once the button has read Opening and come back to its word, and
        // the reason is on screen again.
        const answered = async () => {
          await page.waitForFunction(() => { const btn = document.querySelector('.gate__btn'); return window.__steadyChanged && !btn.disabled && btn.textContent.trim() === window.__steadyWas; }, null, { timeout: 30000 });
          await page.locator('#k-gate-err:not([hidden])').waitFor({ timeout: 5000 });
          await page.waitForTimeout(200);
        };
        await input.fill('not the password');
        await watch();
        await input.press('Enter');
        await answered();
        const first = await frames();
        const widths = first.map(f => f.box[2]);
        const grew = Math.round((Math.max(...widths) - Math.min(...widths)) * 100) / 100;
        const words = [...new Set(first.map(f => f.word))];
        if (grew >= TOLERANCE) failures.push(`${engine} ${width} Password button: its width changes ${grew} px between ${words.join(' and ')} on the first try`);
        report.push({ name: `${engine} ${width} Password button, first try`, words, worst: { by: grew, what: 'width' } });

        await watch();
        await input.press('Enter');
        await answered();
        const second = await frames();
        const states = second.map(f => ({ word: f.word, control: f.box, neighbours: {} }));
        const name = `${engine} ${width} Password button, second try`;
        report.push({ name, words: [...new Set(second.map(f => f.word))], frames: second.length, worst: compare(name, states) });
        await context.close();
      }
    }
  } finally {
    for (const b of Object.values(browsers)) await b.close();
  }
}

await writeFile(join(out, 'steady-controls.json'), JSON.stringify({ base, gate, failures, report }, null, 1));
const measured = report.filter(r => r.worst).length;
const skipped = report.filter(r => r.skipped);
console.log(`${measured} control states measured, ${skipped.length} skipped (${[...new Set(skipped.map(s => s.skipped))].join(', ') || 'none'}), ${failures.length} failures`);
for (const failure of failures) console.log('FAIL ' + failure);
if (!gate) console.log('NOTE: the password page was not checked (pass --gate <base of a gated build>)');
assert.equal(failures.length, 0, 'controls keep their size when their state changes');
console.log('PASS: every control keeps its box, and nothing beside it moves, in every state');
