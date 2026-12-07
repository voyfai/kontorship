import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { svgContrast } from './svg-contrast.mjs';

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 720, height: 600 }, reducedMotion: 'reduce' });
  await page.setContent(`<style>body{margin:0;background:white}text{font:24px monospace}</style>
    <svg width="720" height="600" xmlns="http://www.w3.org/2000/svg">
      <rect width="720" height="600" fill="white"/>
      <text class="white-on-white" x="20" y="32" fill="white">Invisible ink</text>
      <text class="rotated-low" x="20" y="77" transform="rotate(12 20 77)" fill="#aaa">Weak ink</text>
      <path d="M12 119H250v101H12z" fill="black"/>
      <g transform="translate(100 190) rotate(-17)">
        <rect x="-3" y="-24" width="124" height="29" fill="white"/>
        <text class="rotated-high">Good ink</text>
      </g>
      <g transform="translate(365 110)">
        <text class="covered" fill="white">All covered</text>
        <rect x="-3" y="-30" width="165" height="40" fill="#333"/>
      </g>
      <g transform="translate(365 165)">
        <text class="partial-low" fill="#aaa">Partial</text>
        <rect x="-2" y="-28" width="93" height="35" fill="#333"/>
      </g>
      <g transform="translate(365 220)">
        <text class="partial-high">Partial</text>
        <rect x="-2" y="-28" width="93" height="35"/>
      </g>
      <g transform="translate(20 287)" opacity=".35"><text class="translucent">Fine type</text></g>
      <text class="nested-high" x="20" y="340">Pass <tspan class="nested-low" fill="#aaa">Fail</tspan></text>
      <text class="stroke-only" x="20" y="390" fill="none" stroke="#aaa" stroke-width=".9">Outline</text>
      <g transform="translate(20 440)">
        <text class="overprinted">Watermark</text>
        <rect x="-1" y="-28" width="170" height="35" fill="white" fill-opacity=".7"/>
      </g>
    </svg>`);
  const expected = {
    'white-on-white': 1, 'rotated-low': 2.323, 'rotated-high': 21, covered: null,
    'partial-low': 2.323, 'partial-high': 21, translucent: 2.435,
    'nested-high': 21, 'nested-low': 2.323, 'stroke-only': 2.323, overprinted: 2.11,
  };
  const runs = await svgContrast(page);
  for (const [label, expectedRatio] of Object.entries(expected)) {
    const run = runs.find(row => row.class === label);
    assert.ok(run, label);
    if (expectedRatio === null) {
      assert.equal(run.pixels, 0, label);
      assert.equal(run.contrast, null, label);
    } else {
      assert.ok(run.pixels > 0, label);
      assert.ok(Math.abs(run.contrast - expectedRatio) < .1, `${label}: expected ${expectedRatio}, measured ${run.contrast}`);
    }
  }
  console.log(`${runs.length} contrast controls passed`);
} finally {
  await browser.close();
}
