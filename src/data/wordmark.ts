// The frame every inline wordmark is drawn in, shared by the Wordmark component, the opening that
// lands on it (Loader) and the construction plate on Brand (IdentityProof).
//
// brand/kontorship-wordmark.svg keeps the outline's own box, 4,944 × 904 units (DESIGN.md). Two
// curves touch that box: the bowl of the p on the right and the dot of the i at the top. Chrome
// puts an inline SVG's box on whole device pixels, so in the tight box both curves always end
// exactly on a pixel edge and draw as straight cuts at every size (owner, 2026-12-08: "the edge of
// the p seems cut like the mask is still there in the end of the animation"). The frame adds a
// little room on those two sides only, so the curves end between pixels as the o's do. The k's
// stem on the left and the p's stem at the bottom are straight and keep their crisp edges. At a
// given CSS width the ink is 0.6% narrower than the element (123.3 px in a 124 px wordmark).
import raw from '../../brand/kontorship-wordmark.svg?raw';

const [, , width, height] = (raw.match(/viewBox="([^"]+)"/)?.[1] ?? '0 0 4944 904').split(/\s+/).map(Number);

/** The outline's own box, in its units. */
export const wordmarkOutline = { width, height };

const RIGHT = 28; // units of room after the p's bowl
const TOP = 16; // units of room above the dot of the i

/** The drawing frame, in outline units. */
export const wordmarkFrame = { x: 0, y: -TOP, width: width + RIGHT, height: height + TOP };

export const wordmarkViewBox = `${wordmarkFrame.x} ${wordmarkFrame.y} ${wordmarkFrame.width} ${wordmarkFrame.height}`;
