import sharp from 'sharp';

// Amber at rest, by pixels: lamplight hue with high saturation, on a shot with the pictures' takes
// hidden (lamplight in the pictures is separate from the page's UI accents). The
// cloth is a canvas, not a picture, so its selvedge counts. Pixels are binned in 6 px cells, and cells
// within 12 px of each other are one spot.
function amberSpots(data, info) {
  const { width: W, height: H, channels: C } = info;
  const cell = 6, cw = Math.ceil(W / cell), ch = Math.ceil(H / cell), n = new Uint16Array(cw * ch);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * C, r = data[i], g = data[i + 1], b = data[i + 2];
    if (r < 150 || r < g || g < b) continue;
    const s = (r - b) / r; if (s < 0.5) continue;
    const hue = 60 * ((g - b) / (r - b)); if (hue < 24 || hue > 52) continue;
    n[((y / cell) | 0) * cw + ((x / cell) | 0)]++;
  }
  const on = (i) => n[i] >= 3, seen = new Uint8Array(cw * ch), spots = [];
  for (let i = 0; i < n.length; i++) {
    if (!on(i) || seen[i]) continue;
    const st = [i]; seen[i] = 1; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    while (st.length) {
      const j = st.pop(), cx = j % cw, cy = (j / cw) | 0;
      x0 = Math.min(x0, cx); x1 = Math.max(x1, cx); y0 = Math.min(y0, cy); y1 = Math.max(y1, cy);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const nx = cx + dx, ny = cy + dy, k = ny * cw + nx;
        if (nx >= 0 && ny >= 0 && nx < cw && ny < ch && on(k) && !seen[k]) { seen[k] = 1; st.push(k); }
      }
    }
    spots.push({ x: x0 * cell, y: y0 * cell, w: (x1 - x0 + 1) * cell, h: (y1 - y0 + 1) * cell });
  }
  return spots;
}

// A curved thread can leave the viewport and return, yielding two disconnected
// crops of one accent. Recover only the clipped rows, then count the components
// that actually reach the original viewport. A break inside the thread still fails.
export async function visibleAmber(page, bare) {
  const { data, info } = await sharp(bare).raw().toBuffer({ resolveWithObject: true });
  const spots = amberSpots(data, info);
  if (spots.length < 2) return spots;
  const cloth = await page.locator('.cloth__stage').first().boundingBox();
  if (!cloth) return spots;
  const onCloth = spots.filter(s => s.x < cloth.x + cloth.width && s.x + s.w > cloth.x);
  const top = cloth.y < 0 && cloth.y + cloth.height > 0 && onCloth.filter(s => s.y === 0).length > 1;
  const bottom = cloth.y < info.height && cloth.y + cloth.height > info.height
    && onCloth.filter(s => s.y + s.h >= info.height).length > 1;
  if (!top && !bottom) return spots;

  const { scrollY, maxY } = await page.evaluate(() => ({
    scrollY: window.scrollY, maxY: document.documentElement.scrollHeight - innerHeight
  }));
  // Extend by whole sampling cells so the original grid stays registered.
  const extent = n => Math.min(48, Math.max(0, Math.floor(n / 6) * 6));
  const above = top ? extent(scrollY) : 0;
  const below = bottom ? extent(maxY - scrollY) : 0;
  if (!above && !below) return spots;
  const navigate = y => page.evaluate(async yy => {
    scrollTo(0, yy);
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  }, y);
  const rows = async (y, start, height) => {
    await navigate(y);
    return sharp(await page.screenshot()).extract({ left: 0, top: start, width: info.width, height }).raw().toBuffer();
  };
  // Keep the original viewport pixels, including its nav. Pinning the nav to
  // the supplemental strip would paint a second header over offscreen fabric.
  const nav = await page.addStyleTag({ content: '.nav { visibility: hidden !important; }' });
  try {
    const extended = [];
    if (above) extended.push(await rows(scrollY - above, 0, above));
    extended.push(data);
    if (below) extended.push(await rows(scrollY + below, info.height - below, below));
    return amberSpots(Buffer.concat(extended), { ...info, height: above + info.height + below })
      .filter(s => s.y + s.h > above && s.y < above + info.height)
      .map(s => ({ ...s, y: s.y - above }));
  } finally {
    await navigate(scrollY);
    await nav.evaluate(s => s.remove());
  }
}
