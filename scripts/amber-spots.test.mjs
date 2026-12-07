import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { visibleAmber } from './amber-spots.mjs';

// Keep a real interruption and a second lamp distinguishable from the two
// visible ends of a continuous thread that curves outside the viewport.
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 720, height: 220 } });
  const fixtures = [
    { gap: false, lamp: false, expected: 1 },
    { gap: true, lamp: false, expected: 2 },
    { gap: false, lamp: true, expected: 2 },
  ];
  for (const edge of ['top', 'bottom']) {
    const curve = edge === 'top' ? 'M28 92Q299 2 568 92' : 'M28 34Q299 124 568 34';
    const y = edge === 'top' ? 367 : 130;
    for (const { gap, lamp, expected } of fixtures) {
      await page.setContent(`<style>
        * { margin: 0 }
        body { height: 1300px; background: #1f2a36 }
        .cloth__stage { position: absolute; top: 300px; left: 45px; width: 600px; height: 135px }
        i { position: absolute; left: 650px; width: 10px; height: 10px; background: #e8a020 }
      </style>
      <div class="cloth__stage"><svg width="600" height="135">
        <path fill="none" stroke="#e8a020" stroke-width="4" d="${curve}"/>
        ${gap ? '<rect x="260" width="70" height="130" fill="#1f2a36"/>' : ''}
      </svg></div>
      ${lamp ? '<i style="top:' + (y + 104) + 'px"></i>' : ''}`);
      await page.evaluate(top => scrollTo(0, top), y);
      const spots = await visibleAmber(page, await page.screenshot());
      assert.equal(spots.length, expected, JSON.stringify({ edge, gap, lamp, spots }));
      assert.equal(await page.evaluate(() => scrollY), y);
    }
  }
  console.log('Six clipped-thread, broken-thread and separate-lamp checks passed.');
} finally {
  await browser.close();
}
