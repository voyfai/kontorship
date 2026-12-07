import sharp from 'sharp';

const luminance = (r, g, b) => {
  const linear = byte => {
    const channel = byte / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
};
const intersects = (a, b) => a.x < b.right && b.x < a.right && a.y < b.bottom && b.y < a.bottom;

// A DOM box is only a conservative crop. Two independent ink colours determine whether this
// particular glyph alters the final composited pixel. Keep every nonzero byte difference, including
// thin exposed slivers. The background shot removes only this run; neighbouring text stays printed.
export async function svgContrast(page, selector = 'svg text, svg tspan, svg textPath', { scriptless = false } = {}) {
  const nodes = await page.evaluateHandle(sel => [...document.querySelectorAll(sel)], selector);
  try {
    const items = await nodes.evaluate(elements => {
      const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const items = [];
      for (const [id, el] of elements.entries()) {
        const text = [...el.childNodes].filter(n => n.nodeType === Node.TEXT_NODE).map(n => n.textContent).join('').trim();
        if (!text || el.closest('defs, symbol, clipPath, mask, pattern')) continue;
        const cs = getComputedStyle(el);
        const prop = cs.fill === 'none' ? 'stroke' : 'fill';
        const paint = cs.getPropertyValue(prop);
        if (paint === 'none') continue;
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) continue;
        const transform = prop === 'stroke' ? el.getScreenCTM() : null;
        const scale = transform ? Math.max(Math.hypot(transform.a, transform.b), Math.hypot(transform.c, transform.d)) : 1;
        const strokeMargin = prop === 'stroke' ? Math.ceil(parseFloat(cs.strokeWidth) * scale / 2) : 0;
        const pad = 2 + strokeMargin;
        const x = Math.max(0, Math.floor(rect.left) - pad), y = Math.max(0, Math.floor(rect.top) - pad);
        const right = Math.min(innerWidth, Math.ceil(rect.right) + pad), bottom = Math.min(innerHeight, Math.ceil(rect.bottom) + pad);
        if (right <= x || bottom <= y) continue;
        if (!CSS.supports('color', paint)) throw Error('Unsupported SVG paint for contrast: ' + paint);
        ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = paint; ctx.fillRect(0, 0, 1, 1);
        const rgba = [...ctx.getImageData(0, 0, 1, 1).data];
        const colorAlpha = rgba[3] / 255;
        const alpha = colorAlpha * Number(cs.getPropertyValue(prop + '-opacity'));
        const sec = el.closest('section[id], header, footer');
        items.push({ id, text, prop, rgb: rgba.slice(0, 3), colorAlpha, alpha, cssVisible: el.checkVisibility({checkOpacity:true, checkVisibilityCSS:true}), rect: { x, y, right, bottom }, reserve: {x:x-rect.width*.12, y:y-rect.height*.12, right:right+rect.width*.12, bottom:bottom+rect.height*.12},
          who: (sec?.id ? '#' + sec.id : sec?.localName || 'page') + ' ' + el.localName,
          class: el.getAttribute('class') || '', member: el.closest('[data-member]')?.getAttribute('data-member') || null });
      }
      return items;
    });
    const groups = [];
    for (const item of items) {
      if (!item.cssVisible || item.alpha === 0) { item.pixels = 0; item.contrast = null; item.worst = null; continue; }
      let group = groups.find(g => g.every(other => !intersects(item.reserve, other.reserve)));
      if (!group) groups.push(group = []);
      group.push(item);
    }
    for (const group of groups) {
      const left = Math.min(...group.map(t => t.rect.x)), top = Math.min(...group.map(t => t.rect.y));
      const width = Math.max(...group.map(t => t.rect.right)) - left, height = Math.max(...group.map(t => t.rect.bottom)) - top;
      // Freeze each nested tspan/textPath's inherited paint so a parent's probes cannot alter its ink.
      const saved = await nodes.evaluateHandle((els, group) => {
        const saved = new Map(), filters = new Map();
        for (const { id, prop, rgb, alpha } of group) {
          const el = els[id]; saved.set(el, el.getAttribute('style'));
          // Measure the settled ink. Diagnostic black and white must not start the
          // element's own colour transition between the two coverage samples.
          el.style.setProperty('transition', 'none', 'important');
          // A flat sample in the glyph's own layer keeps any tint, texture or overprint above it.
          // Mask it with the real black/white glyph below so antialiasing cannot lower the ratio.
          const ns = 'http://www.w3.org/2000/svg';
          const f = document.createElementNS(ns, 'filter'), flood = document.createElementNS(ns, 'feFlood');
          f.id = 'g6-flat-' + id; while (document.getElementById(f.id)) f.id += 'x';
          f.setAttribute('color-interpolation-filters', 'sRGB');
          f.setAttribute('x', '-10%'); f.setAttribute('y', '-10%'); f.setAttribute('width', '120%'); f.setAttribute('height', '120%');
          flood.setAttribute('flood-color', 'rgb(' + rgb.join(' ') + ')'); flood.setAttribute('flood-opacity', String(alpha));
          f.append(flood); el.ownerSVGElement.prepend(f); filters.set(id,f);
          const descendants = [...el.querySelectorAll('tspan, textPath, a')].map(e => {
            const s = getComputedStyle(e); return [e, s.getPropertyValue(prop), s.getPropertyValue(prop + '-opacity')];
          });
          for (const [e, paint, opacity] of descendants) {
            saved.set(e, e.getAttribute('style'));
            e.style.setProperty(prop, paint, 'important'); e.style.setProperty(prop + '-opacity', opacity, 'important');
          }
        }
        return { saved, filters };
      }, group);
      const shot = async mode => {
        await page.evaluate(({ els, state, group, mode }) => {
          for (const { id, prop, colorAlpha } of group) {
            const el = els[id], s = el.style;
            if (mode === 'background') s.setProperty(prop + '-opacity', '0', 'important');
            else if (mode === 'solid') {
              const existing = getComputedStyle(el).filter;
              s.setProperty('filter', 'url(#' + state.filters.get(id).id + ')' + (existing === 'none' ? '' : ' ' + existing), 'important');
            } else s.setProperty(prop, `rgb(${mode === 'white' ? '255 255 255' : '0 0 0'} / ${colorAlpha})`, 'important');
          }
        }, { els: nodes, state: saved, group, mode });
        // WebKit suppresses in-page timers when JavaScript is disabled. Let its compositor
        // paint from outside the document before reading the same pixels in that mode.
        if (scriptless) await page.waitForTimeout(50);
        else await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
        return sharp(await page.screenshot({ scale: 'css' })).extract({left, top, width, height}).removeAlpha().raw().toBuffer();
      };
      try {
        // An identical colour must yield the identical raster on a reverse pass. Scrolling and tiled
        // gradient fills can otherwise introduce transient one-byte changes unrelated to glyph ink.
        let black = await shot('black'), white = await shot('white');
        let stable = false;
        for (let attempt = 0; attempt < 3 && !stable; attempt++) {
          const repeatBlack = await shot('black'), repeatWhite = await shot('white');
          stable = group.every(({ rect }) => {
            for (let y = rect.y; y < rect.bottom; y++) {
              const j = ((y - top) * width + rect.x - left) * 3, end = j + (rect.right - rect.x) * 3;
              if (!black.subarray(j, end).equals(repeatBlack.subarray(j, end)) ||
                  !white.subarray(j, end).equals(repeatWhite.subarray(j, end))) return false;
            }
            return true;
          });
          black = repeatBlack; white = repeatWhite;
        }
        if (!stable) throw Error('SVG glyph probes did not repeat on a stationary frame: ' + group.map(x => x.text).join(', '));
        const bg = await shot('background'), solid = await shot('solid');
        for (const t of group) {
          let worst = Infinity, at = null, count = 0;
          for (let y = t.rect.y; y < t.rect.bottom; y++) for (let x = t.rect.x; x < t.rect.right; x++) {
            const i = ((y - top) * width + x - left) * 3;
            if (white[i] === black[i] && white[i + 1] === black[i + 1] && white[i + 2] === black[i + 2]) continue;
            count++;
            const paper = [bg[i], bg[i + 1], bg[i + 2]];
            const ink = [solid[i], solid[i + 1], solid[i + 2]];
            const a = luminance(...paper), b = luminance(...ink);
            const c = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
            if (c < worst) { worst = c; at = { x, y, paper, ink, coverageByte:Math.max(...paper.map((_,k)=>white[i+k]-black[i+k])) }; }
          }
          t.pixels = count; t.contrast = count ? worst : null; t.worst = at;
        }
      } finally {
        await saved.evaluate(({saved, filters}) => { for (const f of filters.values()) f.remove(); for (const [el, original] of saved) { if (original === null) el.removeAttribute('style'); else el.setAttribute('style', original); } });
        await saved.dispose();
      }
    }
    return items;
  } finally { await nodes.dispose(); }
}
