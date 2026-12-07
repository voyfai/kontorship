// Render the unprinted wool once for the reduced-motion and no-JavaScript editions.
// The same four city entries are typeset on this still and on the live mesh by ClothStage.
// Run `node scripts/cloth-still.mjs` after changing the cloth material or aperture.
import sharp from 'sharp';
import { rolldown } from 'rolldown';
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';

const root = fileURLToPath(new URL('../', import.meta.url));
const outDir = root + 'src/assets/cloth/';
mkdirSync(outDir, { recursive: true });

const bundle = await rolldown({ input: root + 'src/scripts/cloth.ts', cwd: root, logLevel: 'silent' });
const { output } = await bundle.generate({ format: 'iife', name: 'ClothEngine', minify: true });

// Production apertures at 1440 × 900 and 390 × 844. The four pin centres use the
// same insets and width-to-height ratios as ClothStage's wide and narrow editions.
const kinds = {
  desk: { file: 'c1-register-desktop-take1.webp', w: 614.34375, h: 614.34375 / 1.37, x: 7, y: 30, cells: 40, maps: 2048, dpr: 2.56 },
  phone: { file: 'c1-register-phone-take1.webp', w: 310.8125, h: 310.8125 / .88, x: 6, y: 28, cells: 28, maps: 1024, dpr: 3.3 },
};
const backend = process.platform === 'darwin'
  ? ['--use-angle=metal', '--ignore-gpu-blocklist']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const browser = await chromium.launch({ args: backend });
const frames = {};
for (const [name, k] of Object.entries(kinds)) {
  const posts = [k.x, k.y, k.w - k.x, k.y, k.x, k.h - k.y, k.w - k.x, k.h - k.y];
  const span = posts[2] - posts[0];
  const bleed = Math.round(Math.max(32, (64 * span) / 576)); // as name-cloth.ts
  const page = await browser.newPage({ viewport: { width: 400, height: 400 } });
  await page.setContent(`<!doctype html><body style="margin:0"><script>${output[0].code}</script>`);
  const data = await page.evaluate(({ k, posts, bleed }) => {
    const c = ClothEngine.createCloth({ cells: k.cells, maps: k.maps, preserve: true });
    if (!c) throw new Error('WebGL 2 is not available');
    document.body.appendChild(c.canvas);
    c.stage({ width: k.w, height: k.h, bleed, posts, dpr: k.dpr });
    c.breathe = false;
    c.lay('held');
    c.prepare(1e9);
    c.lamp = 1;
    c.draw();
    return { url: c.canvas.toDataURL('image/png'), width: c.canvas.width, height: c.canvas.height };
  }, { k, posts, bleed });
  await sharp(Buffer.from(data.url.split(',')[1], 'base64')).webp({ lossless: true, effort: 6 }).toFile(outDir + k.file);
  const W = k.w + 2 * bleed, H = k.h + 2 * bleed;
  // Where the posts stand in the file, as shares of its width and height.
  const u0 = (posts[0] + bleed) / W, u1 = (posts[2] + bleed) / W;
  const v0 = (posts[1] + bleed) / H, v1 = (posts[5] + bleed) / H;
  frames[name] = { file: k.file, width: data.width, height: data.height, bleed, u0: +u0.toFixed(5), du: +(u1 - u0).toFixed(5), v0: +v0.toFixed(5), dv: +(v1 - v0).toFixed(5) };
  console.log(name, `${data.width}x${data.height}`);
  await page.close();
}
await browser.close();
writeFileSync(outDir + 'c1-register-take1.json', JSON.stringify(frames, null, 2) + '\n');
console.log('wrote', Object.values(frames).map((f) => f.file).join(', '), 'and c1-register-take1.json');
