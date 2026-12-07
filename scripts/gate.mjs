#!/usr/bin/env node
// Puts the built site behind the password page (owner, 2026-12-07: "gate it until it is fully done").
// Runs after `npm run build` (and after the audit) in the deploy workflow:
//   KONTORSHIP_GATE_PASSWORD=... node scripts/gate.mjs dist
// Without KONTORSHIP_GATE_PASSWORD it does nothing to the pages: it removes the gate template and
// publishes a /sw.js that retires the gate's worker in browsers that used the preview.
//
// With it, every .html file in the build is replaced by the password page (src/gate/Gate.astro, built
// to dist/gate/index.html) carrying the original file, gzipped and encrypted with AES-256-GCM under a
// key derived from the password (PBKDF2-SHA-256). Each file is decrypted again here and compared with
// the original before anything is written. Then /sw.js is added, robots.txt closes the site to
// crawlers, the sitemaps go, and the template is removed.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.resolve(process.argv[2] || 'dist');
const password = process.env.KONTORSHIP_GATE_PASSWORD || '';
const template = path.join(dist, 'gate', 'index.html');
const PLACE = '"__KONTORSHIP_GATE__"';
// The salt is not secret. It is fixed so that a key a reader already holds keeps working from one
// deploy to the next while the password stays the same.
const SALT = crypto.createHash('sha256').update('kontorship-gate-v1').digest().subarray(0, 16);
const ITERATIONS = 600000;

if (!fs.existsSync(dist)) { console.error(`gate: no build at ${dist}`); process.exit(1); }

if (!password) {
  fs.rmSync(path.join(dist, 'gate'), { recursive: true, force: true });
  // Retire the gate's worker in browsers that used the preview.
  fs.copyFileSync(path.join(root, 'src/gate/sw-retire.js'), path.join(dist, 'sw.js'));
  console.log('gate: no password set, the site is published without the gate (sw.js retires the old worker)');
  process.exit(0);
}
if (!fs.existsSync(template)) { console.error('gate: dist/gate/index.html is missing: build with KONTORSHIP_GATE_PASSWORD set, so astro.config.mjs adds the page'); process.exit(1); }
const gate = fs.readFileSync(template, 'utf8');
if (gate.split(PLACE).length !== 2) { console.error('gate: the template must hold the placeholder exactly once'); process.exit(1); }

const key = crypto.pbkdf2Sync(password.normalize('NFC'), SALT, ITERATIONS, 32, 'sha256');

const pages = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) { if (p !== path.join(dist, 'gate')) walk(p); }
    else if (entry.name.endsWith('.html')) pages.push(p);
  }
};
walk(dist);
if (!pages.length) { console.error('gate: no pages found'); process.exit(1); }

let before = 0, after = 0;
const out = [];
for (const file of pages) {
  const plain = fs.readFileSync(file);
  const zipped = zlib.gzipSync(plain, { level: 9 });
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const sealed = Buffer.concat([cipher.update(zipped), cipher.final(), cipher.getAuthTag()]);
  // The same check the browser makes: decrypt, unzip, and get the original file back.
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(sealed.subarray(sealed.length - 16));
  const back = zlib.gunzipSync(Buffer.concat([decipher.update(sealed.subarray(0, sealed.length - 16)), decipher.final()]));
  if (!back.equals(plain)) { console.error(`gate: ${path.relative(dist, file)} does not decrypt to itself`); process.exit(1); }
  const payload = JSON.stringify({ s: SALT.toString('base64'), i: ITERATIONS, v: iv.toString('base64'), c: sealed.toString('base64') });
  const page = gate.replace(PLACE, payload);
  out.push([file, page]);
  before += plain.length; after += page.length;
}
for (const [file, page] of out) fs.writeFileSync(file, page);

fs.rmSync(path.join(dist, 'gate'), { recursive: true, force: true });
fs.copyFileSync(path.join(root, 'src/gate/sw.js'), path.join(dist, 'sw.js'));
fs.writeFileSync(path.join(dist, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
for (const f of fs.readdirSync(dist)) if (/^sitemap.*\.xml$/.test(f)) fs.rmSync(path.join(dist, f));

// Nothing readable may be left: every page carries the gate and none carries its own text.
const left = [];
for (const file of pages) {
  const text = fs.readFileSync(file, 'utf8');
  if (!text.includes('id="k-gate"') || text.includes(PLACE)) left.push(path.relative(dist, file));
}
if (left.length) { console.error(`gate: not gated: ${left.join(', ')}`); process.exit(1); }

console.log(`gate: ${pages.length} pages behind the password (${pages.map((p) => '/' + path.relative(dist, p).replace(/index\.html$/, '')).join(' ')})`);
console.log(`gate: ${Math.round(before / 1024)} KB of pages became ${Math.round(after / 1024)} KB; sw.js added, robots.txt closed, sitemaps removed`);
