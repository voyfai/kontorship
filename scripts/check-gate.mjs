#!/usr/bin/env node
// Checks the password gate on a gated build (scripts/gate.mjs) served at --url.
//   node scripts/check-gate.mjs --url http://127.0.0.1:4770/ --password "<test password>" [--plain ../gate-plain] [--engines chromium,webkit,firefox]
// --plain is the same site built without the gate: unlocked pages must equal it byte for byte.
// Works against https://kontorship.com/ too (then leave out --plain, or point it at a matching build).
import { chromium, webkit, firefox } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > -1 ? process.argv[i + 1] : d; };
const base = arg('url', 'http://127.0.0.1:4770/');
const password = arg('password', '');
const plain = arg('plain', '');
const engines = arg('engines', 'chromium,webkit,firefox').split(',');
const PAGES = ['/', '/brand/', '/legal/'];
// Links straight to a Brand sheet (plan section 8; the gallery's is owed from Proof A). Kept out of
// PAGES: its --plain mapping would look for brand/?story=nameindex.html.
const DEEP = [['/brand/?story=name', 'story'], ['/brand/?view=gallery&item=2', 'gallery']];
let compared = 0;
// The same decryption the browser makes (scripts/gate.mjs), for pages the browser wrote in place.
import crypto from 'node:crypto';
import zlib from 'node:zlib';
const decrypt = (html) => {
  try {
    const d = JSON.parse(html.match(/<script type="application\/json" id="k-gate">([^<]*)<\/script>/)[1]);
    const key = crypto.pbkdf2Sync(password.normalize('NFC'), Buffer.from(d.s, 'base64'), d.i, 32, 'sha256');
    const sealed = Buffer.from(d.c, 'base64');
    const dec = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(d.v, 'base64'));
    dec.setAuthTag(sealed.subarray(sealed.length - 16));
    return zlib.gunzipSync(Buffer.concat([dec.update(sealed.subarray(0, sealed.length - 16)), dec.final()]));
  } catch { return null; }
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const say = (ok, name, detail) => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`); };
if (!password) { console.error('--password is required'); process.exit(2); }

// 1. Locked, from outside: every page and an unknown address answer with the gate, and nothing else.
for (const p of [...PAGES, '/no-such-page', ...DEEP.map(([deep]) => deep)]) {
  const res = await fetch(new URL(p, base));
  const html = await res.text();
  const gated = html.includes('id="k-gate"') && !/You do the hard work|buying alliance for independent/.test(html);
  say(gated, `locked: ${p} serves only the password page`, `status ${res.status}, ${html.length} bytes`);
}
const robots = await (await fetch(new URL('/robots.txt', base))).text();
say(/Disallow: \//.test(robots), 'robots.txt closes the site to crawlers');
const sitemap = await fetch(new URL('/sitemap-index.xml', base));
say(sitemap.status === 404, 'no sitemap while gated', `status ${sitemap.status}`);

const launchers = { chromium, webkit, firefox };
for (const name of engines) {
  for (const sw of ['allow', 'block']) {
    if (name === 'firefox' && sw === 'block') continue;
    const tag = `${name}${sw === 'block' ? ', no service worker' : ''}`;
    let browser;
    try { browser = await launchers[name].launch({ headless: true }); } catch (e) { say(false, `${tag}: launch`, e.message.split('\n')[0]); continue; }
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: sw });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    // The unknown address is meant to answer 404; that one response is not an error.
    page.on('console', (m) => { if (m.type() === 'error' && !(/status of 404/.test(m.text()) && /no-such-page/.test(m.location()?.url || ''))) errors.push(`${m.text()} at ${m.location()?.url || '?'}`); });
    try {
      await page.goto(base, { waitUntil: 'load' });
      await page.waitForFunction(() => !document.documentElement.classList.contains('k-checking'), null, { timeout: 5000 });
      const visible = await page.isVisible('#k-gate-pw');
      say(visible, `${tag}: the password page shows, field visible`);

      // Wrong password.
      await page.fill('#k-gate-pw', password + 'x');
      await page.press('#k-gate-pw', 'Enter');
      await page.waitForSelector('#k-gate-err:not([hidden])', { timeout: 8000 });
      const bad = await page.evaluate(() => ({ invalid: document.getElementById('k-gate-pw').getAttribute('aria-invalid'), focus: document.activeElement?.id, enabled: !document.querySelector('.gate__btn').disabled, label: document.querySelector('.gate__btn span').textContent }));
      say(bad.invalid === 'true' && bad.focus === 'k-gate-pw' && bad.enabled && bad.label === 'Enter', `${tag}: a wrong password is refused and the field is ready again`, JSON.stringify(bad));

      // Right password. The page that opens plays the opening (owner, 2026-12-07: "always show the
      // loader"): watch for it across the reload or the write in place, until the page is there.
      await page.fill('#k-gate-pw', password);
      await page.press('#k-gate-pw', 'Enter');
      let opened = false;
      for (const until = Date.now() + 15000; Date.now() < until && !opened;) {
        const s = await page.evaluate(() => ({ gate: !!document.getElementById('k-gate'), loading: document.documentElement.classList.contains('loading') && !!document.getElementById('loader') })).catch(() => null);
        if (s && !s.gate && s.loading) opened = true;
        else await sleep(30);
      }
      say(opened, `${tag}: the opening plays on the page the password opens`);
      await page.waitForFunction(() => !document.getElementById('k-gate') && document.querySelector('main'), null, { timeout: 15000 });
      await sleep(600);
      const home = await page.evaluate(() => ({ h1: document.querySelector('h1')?.textContent.trim().slice(0, 40), sw: !!navigator.serviceWorker?.controller, pic: !!document.getElementById('hero-pic') }));
      say(!!home.h1 && home.pic, `${tag}: the right password opens the home page`, `h1 "${home.h1}", ${home.sw ? 'served by the service worker' : 'written in place'}`);
      if (sw === 'allow' && name === 'chromium') say(home.sw, `${tag}: the page is served by the service worker`);

      // The film plays and ends lit, as on the site without the gate.
      const lit = await page.waitForFunction(() => { const c = document.getElementById('hero-pic').classList; return c.contains('film-ended') || (c.contains('is-lit') && !c.contains('is-film')); }, null, { timeout: 16000 }).then(() => true).catch(() => false);
      say(lit, `${tag}: the opening photograph lights`);

      // Every page opens without asking again. What the browser received for it must be the page
      // without the gate, byte for byte: taken from the navigation itself when the worker served it,
      // decrypted here when the browser was given the password page and wrote the page in place.
      for (const p of [...PAGES, '/no-such-page']) {
        const resp = await page.goto(new URL(p, base).href, { waitUntil: 'load' });
        await page.waitForFunction(() => !document.getElementById('k-gate'), null, { timeout: 3000 }).catch(() => {});
        await sleep(300);
        const st = await page.evaluate(() => ({ gate: !!document.getElementById('k-gate'), main: !!document.querySelector('main'), title: document.title }));
        let same = '';
        if (plain) {
          const file = path.join(plain, p === '/no-such-page' ? '404.html' : p === '/' ? 'index.html' : `${p.slice(1)}index.html`);
          const got = await resp.body();
          const expected = fs.readFileSync(file);
          const html = got.toString('utf8');
          const body = html.includes('id="k-gate"') ? decrypt(html) : got;
          compared++;
          if (body && body.equals(expected)) same = `, byte for byte the page without the gate (${html.includes('id="k-gate"') ? 'written in place' : 'from the worker'})`;
          else { same = ', DIFFERS from the page without the gate'; failed++; }
        }
        say(!st.gate && st.main, `${tag}: ${p} opens without asking again`, `"${st.title}"${same}`);
      }

      // A new visit from outside in the same browser: no password, and the loader greets it.
      const second = await ctx.newPage();
      await second.goto(base, { waitUntil: 'domcontentloaded' });
      // Where no worker runs, a new tab first waits for one (up to 9 s) before writing the page in place.
      if (sw === 'block') await second.waitForFunction(() => !document.getElementById('k-gate'), null, { timeout: 12000 }).catch(() => {});
      const arrival = await second.evaluate(() => ({ gate: !!document.getElementById('k-gate'), loading: document.documentElement.classList.contains('loading') }));
      await second.waitForLoadState('load');
      say(!arrival.gate && arrival.loading, `${tag}: a later visit opens without the password, and the opening plays`);
      await second.close();

      say(errors.length === 0, `${tag}: no page or console errors`, errors.slice(0, 3).join(' | '));
    } catch (e) {
      say(false, `${tag}: run`, e.message.split('\n')[0]);
    }
    await browser.close();
  }
}

// A link straight to a Brand sheet, from outside: the password is entered on that page, which keeps
// its address through the service worker's reload or the write in place. The opening plays first
// (owner, 2026-12-07: "always show the loader"), the sheet never opens while it covers the page,
// and once it has ended the sheet opens at that address. The arrival is a landing entry, so Escape
// closes the sheet in place, on Brand. A fresh browser for each, so no key is kept.
for (const name of engines) {
  for (const sw of ['allow', 'block']) {
    if (name === 'firefox' && sw === 'block') continue;
    for (const [deep, sheet] of DEEP) {
      const tag = `${name}${sw === 'block' ? ', no service worker' : ''}, ${deep}`;
      const selector = `dialog[data-sheet="${sheet}"]`;
      // The story sheet arrives with the Name chapter (Proof B build order). Until a build has its
      // dialog, its case is skipped and said so, and wakes up on its own once the dialog is there.
      if (plain && !fs.readFileSync(path.join(plain, 'brand', 'index.html'), 'utf8').includes(`data-sheet="${sheet}"`)) {
        console.log(`SKIP  ${tag}: this build has no ${selector} (--plain brand/index.html)`);
        continue;
      }
      let browser;
      try { browser = await launchers[name].launch({ headless: true }); } catch (e) { say(false, `${tag}: launch`, e.message.split('\n')[0]); continue; }
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: sw });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error') errors.push(`${m.text()} at ${m.location()?.url || '?'}`); });
      // What the browser received for each navigation: the password page, then (with the worker)
      // the page itself after the reload.
      const received = [];
      page.on('response', (r) => { if (r.request().isNavigationRequest() && r.frame() === page.mainFrame()) received.push(r); });
      try {
        await page.goto(new URL(deep, base).href, { waitUntil: 'load' });
        await page.waitForFunction(() => !document.documentElement.classList.contains('k-checking'), null, { timeout: 5000 });
        const query = deep.slice(deep.indexOf('?'));
        const asked = await page.evaluate(() => location.search);
        say(await page.isVisible('#k-gate-pw') && asked === query, `${tag}: the password page asks, at the same address`, asked);
        await page.fill('#k-gate-pw', password);
        await page.press('#k-gate-pw', 'Enter');
        let played = false, early = false;
        for (const until = Date.now() + 15000; Date.now() < until;) {
          const s = await page.evaluate((sel) => ({ gate: !!document.getElementById('k-gate'), loading: document.documentElement.classList.contains('loading'), open: !!document.querySelector(sel)?.open }), selector).catch(() => null);
          if (s && !s.gate && s.loading) played = true;
          if (s && s.open && s.loading) early = true;
          if (played && s && !s.loading) break;
          await sleep(30);
        }
        say(played, `${tag}: the opening plays on the page the password opens`);
        say(!early, `${tag}: the sheet waits for the opening to end`);
        await page.waitForFunction(() => !document.getElementById('k-gate') && document.querySelector('main') && !document.documentElement.classList.contains('loading'), null, { timeout: 15000 });
        if (!await page.evaluate((sel) => !!document.querySelector(sel), selector)) {
          console.log(`SKIP  ${tag}: the unlocked page has no ${selector}`);
          say(errors.length === 0, `${tag}: no page or console errors`, errors.slice(0, 3).join(' | '));
          await browser.close();
          continue;
        }
        const opened = await page.waitForFunction((sel) => document.querySelector(sel)?.open, selector, { timeout: 3000 }).then(() => true).catch(() => false);
        const at = await page.evaluate(() => ({ address: location.pathname + location.search, state: history.state?.brandSheet ?? null, sw: !!navigator.serviceWorker?.controller }));
        say(opened && at.address === deep && at.state === sheet, `${tag}: the ${sheet} sheet opens once the opening ends, at the same address`, `${at.address}, state ${at.state}, ${at.sw ? 'served by the service worker' : 'written in place'}`);
        if (plain) {
          const resp = received.at(-1);
          const got = resp ? await resp.body().catch(() => null) : null;
          const html = got ? got.toString('utf8') : '';
          const body = !got ? null : html.includes('id="k-gate"') ? decrypt(html) : got;
          compared++;
          say(!!body && body.equals(fs.readFileSync(path.join(plain, 'brand', 'index.html'))), `${tag}: byte for byte the Brand page without the gate`, html.includes('id="k-gate"') ? 'written in place' : 'from the worker');
        }
        await page.keyboard.press('Escape');
        const closed = await page.waitForFunction((sel) => !document.querySelector(sel)?.open && !document.body.dataset.pageBack, selector, { timeout: 3000 }).then(() => true).catch(() => false);
        const after = await page.evaluate(() => ({ path: location.pathname, search: location.search, main: !!document.querySelector('main'), gate: !!document.getElementById('k-gate') }));
        say(closed && after.path === '/brand/' && after.search === '' && after.main && !after.gate, `${tag}: Escape closes it in place, on Brand`, JSON.stringify(after));
        say(errors.length === 0, `${tag}: no page or console errors`, errors.slice(0, 3).join(' | '));
      } catch (e) {
        say(false, `${tag}: run`, e.message.split('\n')[0]);
      }
      await browser.close();
    }
  }
}

// A key from an older password: asked again, not stuck.
{
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(base, { waitUntil: 'load' });
  await page.evaluate(async () => { const c = await caches.open('kontorship-gate'); await c.put('/__kontorship-gate-key', new Response(btoa('x'.repeat(32)))); localStorage.setItem('kontorship-gate', btoa('x'.repeat(32))); });
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => !document.documentElement.classList.contains('k-checking'), null, { timeout: 6000 }).catch(() => {});
  const asked = await page.isVisible('#k-gate-pw');
  const gone = await page.evaluate(async () => !(await (await caches.open('kontorship-gate')).match('/__kontorship-gate-key')) && !localStorage.getItem('kontorship-gate'));
  say(asked && gone, 'phone: a key from an older password is dropped and the password asked again');
  await browser.close();
}

if (plain) say(compared > 0, 'pages were compared with the build without the gate', `${compared} comparisons`);
console.log(failed ? `${failed} checks failed` : 'all gate checks pass');
process.exit(failed ? 1 : 0);
