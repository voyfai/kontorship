// "Held at four points", round 3 (.shots/v2-cloth/a3-final; round 2 was .shots/v2-cloth/a2-held). A
// proof fork of src/scripts/cloth.ts.
// Round 3: the deeper sag is the default (the middle about 20 px above the paper, 12 px of draw-in at
// 1440); a soft rest shadow from a steeper shadow light; all four corners' folds read in the light; a
// pull gathers the cloth towards the lit post as a broad swelling; a quieter nap with a faint lustre; a
// soft, irregular line where the cloth leaves the paper; a press the light can see; a wake whose shade
// side never outweighs its lit side; the cloth's edge legible against the paper; the corner tips on
// their points.
// One length of undyed, fulled wool broadcloth, taken up from the paper by four short posts and hanging
// between them, seen from directly above. Positions: XPBD in small steps (five substeps at a fixed 60 Hz),
// with stretch, shear and bend constraints, the corners pinned to the posts, and one-sided, compliant
// long-range attachments from each post. Drawn with OGL on WebGL 2.
// - Held, not stretched: the cloth is cut to hang. Its rest lengths and its long-range attachments are
//   measured on its held shape (a soft belly between the posts, the edges drawn in between them), so at
//   rest every constraint agrees and gravity presses the cloth onto that shape: it hangs without jitter
//   and falls asleep.
// - The arrival: the posts start drawn 12 % in and down at the paper, where the cloth lies in three soft
//   folds along one bias. They rise over the first 60 % and move out over all of it; the rest lengths and
//   the attachments move from the lying shape to the held one, corners first and the middle last, and the
//   solver carries the cloth along with its own weight and give.
// - The material is baked once on the GPU (no texture files, no tile): a plain weave under a felted nap,
//   slubs at low contrast, heathered fibres. Three clean cut edges; a fibre halo only at 2x.
// - The light: one warm key low from the upper left, a warm fill bounced from the paper. One contact
//   shadow from a steeper light, kept within a few px of the cloth and inside the stage.
//
// Units are the stage's CSS pixels; x right, y down, z up towards the viewer. Distances are given at the
// 1440 reference, where the posts stand 576 px apart, and scale with the cloth (s).
import { Renderer, Geometry, Program, Mesh, RenderTarget, Texture, Triangle } from 'ogl';

// Lab builds only (the shipped bundle is built with this false, and its lab code is dropped).
// The lab build (.shots/v2-cloth) sets this true for its measuring hooks; the site never ships them.
const __LAB__ = false;

export interface Stage {
  width: number;
  height: number;
  bleed: number;
  /** The four post points as seen on screen, stage px, [x, y] x 4: Bergen, Novgorod, London, Bruges. */
  posts: ArrayLike<number>;
  dpr: number;
}
export interface Cloth {
  readonly canvas: HTMLCanvasElement;
  stage(s: Stage): void;
  lay(state: 'held' | 'slack'): void;
  prepare(n: number): boolean;
  /** The arrival, 0 (lying on the paper, the posts drawn in and down) to 1 (held), in time. */
  arrival: number;
  takeUp: number;
  imprint(matrix: HTMLCanvasElement): void;
  lamp: number;
  /** How far each post is pulled, 0 to 1, in the posts' order (out along its diagonal and up). */
  readonly lift: Float32Array;
  breathe: boolean;
  air(x: number, y: number, vx: number, vy: number): void;
  /** A press on the cloth (stage px); false lets go. */
  press(x: number, y: number, on: boolean): void;
  frame(dt: number): boolean;
  draw(): void;
  points(out: Float32Array): void;
  destroy(): void;
}

// ---- The cloth's constants, at the 1440 reference ----
const REF = 576;
const LIFT = 7; // a pulled post rises 7 px
const PULL = 8; // and its point moves 8 px out along its diagonal (on screen)
const DRAWN = 0.88; // the posts start 12 % in
const RISE = 0.6; // and rise over the first 60 % of the arrival
const SUB = 5;
const H = 1 / 60;
const THICK = 1.1; // half the cloth's thickness
// Under its own weight the held cloth settles a little past the shape it is cut to (measured: the middle
// 1.1 px lower, the edges 0.9 px further in), so it is cut that much shallower.
const SETTLE_Z = 1.15;
const SETTLE_IN = 0.9;
const MATERIAL = {
  gravity: 2900,
  damp: 0.075,
  grip: 0.55,
  stretch: 0,
  shear: 1e-5,
  bend: 2.5e-4, // wool has body: folds stay broad and round
  lra: 0.5, // the long-range attachments give: the share of a violation taken up each substep
  post: 52, // the posts' heads stand this high above the paper
  belly: 20, // the middle hangs this high above the paper
  drawIn: 11.55, // and the edges draw in this far between the posts, as seen (px; about 12 measured)
  edge: 0.58, // an edge's middle sags this share of the middle's sag
  relief: 1.45, // how much deeper the light sees the resting drape than it is
  dyn: 1.3, // and what moves on it (a swell, the wake, a press, a pull)
  draught: 2900, // px/s², against gravity's 2900: a swell lifts the middle a few px off its attachments
  swellLight: 0.75, // how much a passing swell eases the held belly and the folds, for the light
  air: 4300,
  airR: 0.16, // the wake's radius against the cloth's width
  wakeLight: 1.45, // how much the wake eases the drape and the folds the light sees, as a swell does
  fall: 150, // 1/s: air under a lifted cloth slows its fall back (it settles in about 900 ms)
  dent: 4.6, // a press sinks the cloth about 6 px deep (the rest is its own weight)
  dentR: 0.09, // over this radius against the cloth's width
  pressLight: 0.75, // and the light sees the dent it asks for (as the wake's light gain), never deeper than 6 px
  wakeShade: 0.45, // under the wake, the light's shade side gives this share of what its lit side gains
  slack: 78, // lying: how far below the paper the slack would hang (drives when each part leaves it)
  peel: 7, // px: how soft the line is where the cloth leaves the paper while it is taken up
  peelNoise: 1.2, // how uneven that line runs
  peelBow: 14, // and how much it bows near the posts
  shadow: 1, // the rest shadow's strength (1: its darkest about 5 % below the paper)
};
export type Material = typeof MATERIAL;
const CAM = 2.4;
// The key: 15 degrees up, from the upper left. The shadow is drawn from a much higher, softer light (66
// degrees, from the same side), so a held cloth throws a short, soft penumbra past its edges away from
// the light, within 16 px of the cloth, and never a long evening shadow across the page.
const SHADOW_EL = 66;

const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const lin = (hex: number) => [16, 8, 0].map((b) => Math.pow(((hex >> b) & 255) / 255, 2.2));
// cubic-bezier(.45, 0, .25, 1), the light's curve (tokens.css --ease-light)
const LIGHT = (x: number) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const cx = 1.35, bx = 3 * (0.25 - 0.45) - cx, ax = 1 - cx - bx;
  let t = x;
  for (let i = 0; i < 8; i++) {
    const f = ((ax * t + bx) * t + cx) * t - x;
    const d = (3 * ax * t + 2 * bx) * t + cx;
    if (Math.abs(f) < 1e-6 || !d) break;
    t -= f / d;
  }
  return t * t * (3 - 2 * t);
};
const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// The excess length in the warp and weft settles differently at each pin. The
// shoulders open into the cloth and peter out at different distances around the
// hanging middle. Coordinates and heights are fractions of the cut piece.
const HELD_SHOULDERS = [
  { dx: .30, dy: .954, bow: -.47, reach: .86, width: .173, height: .069, flank: 1 },
  { dx: .92, dy: .392, bow: .34, reach: .54, width: .113, height: .047, flank: 1 },
  { dx: .92, dy: .392, bow: .29, reach: .72, width: .156, height: .040, flank: -1 },
  { dx: .27, dy: .963, bow: -.40, reach: .86, width: .161, height: .068, flank: -1 },
];
function heldRelief(u: number, v: number) {
  const across = (u - .49 + .34 * (v - .55)) / .41;
  const down = (v - .55 - .17 * (u - .49)) / .235;
  let height = -.030 * Math.exp(-across * across - down * down);
  for (let c = 0; c < HELD_SHOULDERS.length; c++) {
    const fold = HELD_SHOULDERS[c];
    const x = c & 1 ? 1 - u : u, y = c & 2 ? 1 - v : v;
    const r = x * fold.dx + y * fold.dy;
    if (r <= 0 || r >= fold.reach) continue;
    const width = .034 + fold.width * r;
    const q = (y * fold.dx - x * fold.dy - fold.bow * r * r) / width;
    const heightAtR = fold.height * smooth(0, .225, r) * (1 - smooth(.44 * fold.reach, fold.reach, r));
    const flank = (q - fold.flank * 1.22) / 1.3;
    height += heightAtR * (Math.exp(-q * q) - .40 * Math.exp(-flank * flank));
  }
  return height;
}

// ---- The material bake: two maps over the whole cloth, made once on the GPU ----
const NOISE = /* glsl */ `
uint hsh(uint x) { x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; x ^= x >> 16; return x; }
float h1(int a) { return float(hsh(uint(a) * 747796405u + 2891336453u)) / 4294967295.0; }
float h2(ivec2 c) { return float(hsh(uint(c.x) * 1597334677u ^ hsh(uint(c.y) + 3812015801u))) / 4294967295.0; }
float vn(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  ivec2 c = ivec2(i);
  float a = h2(c), b = h2(c + ivec2(1, 0)), d = h2(c + ivec2(0, 1)), e = h2(c + ivec2(1, 1));
  return mix(mix(a, b, f.x), mix(d, e, f.x), f.y);
}
float vn1(float x, int seed) {
  float i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(h1(int(i) * 7919 + seed), h1((int(i) + 1) * 7919 + seed), f);
}
`;
// The held folds (shared by the fold bake and the cloth): three soft folds run in from each corner,
// fanning round its diagonal, and fade towards the middle. Needs uSize, uFoldA and uFoldB.
const FOLDS = /* glsl */ `
vec2 cornerAt(int c) { return vec2(c == 1 || c == 3 ? uSize.x : 0.0, c >= 2 ? uSize.y : 0.0); }
float ridge(vec2 m, vec2 o, float ang, float len, float w0, float wk, float bow) {
  vec2 d = vec2(cos(ang), sin(ang));
  vec2 q = m - o;
  float r = dot(q, d);
  if (r <= 0.0 || r >= len) return 0.0;
  float x = dot(q, vec2(-d.y, d.x)) - bow * r * r / len;
  float w = w0 + wk * r;
  float g = smoothstep(0.0, 0.1 * len, r) * pow(1.0 - r / len, 1.6);
  return g * exp(-x * x / (w * w));
}`;
const FOLDREST = /* glsl */ `
float foldRest(vec2 m) {
  float h = 0.0;
  for (int i = 0; i < 12; i++) {
    vec2 o = cornerAt(int(uFoldB[i].y));
    if (distance(m, o) > uFoldA[i].y) continue;
    h += uFoldB[i].x * ridge(m, o, uFoldA[i].x, uFoldA[i].y, uFoldA[i].z, uFoldA[i].w, uFoldB[i].z);
  }
  return h;
}`;
// The fold bake: slope (rg), the shade folds cast towards the key (b) and the folds' curvature (a), once
// per cloth size, into a half-float map, so the cloth reads it with one look instead of working the folds
// out every frame. The curvature lets every fan read, whichever way it runs: the fill from the paper
// reaches less into a fold's valleys and more onto its crest. The north-west and south-east fans run
// along the key, so the key alone hardly sees them.
const foldBakeFrag = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
in vec2 vUv;
uniform vec2 uSize;
uniform vec4 uFoldA[12];
uniform vec4 uFoldB[12];
uniform vec2 uKeyXY;
uniform float uKeyTan;
out vec4 oFold;
${FOLDS}
${FOLDREST}
void main() {
  vec2 m = vUv * uSize;
  float f0 = foldRest(m);
  float gx = (foldRest(m + vec2(0.4, 0.0)) - foldRest(m - vec2(0.4, 0.0))) / 0.8;
  float gy = (foldRest(m + vec2(0.0, 0.4)) - foldRest(m - vec2(0.0, 0.4))) / 0.8;
  float occ = max(foldRest(m + uKeyXY * 4.0) - f0 - 4.0 * uKeyTan, foldRest(m + uKeyXY * 9.0) - f0 - 9.0 * uKeyTan);
  float e = 3.0;
  float lap = (foldRest(m + vec2(e, 0.0)) + foldRest(m - vec2(e, 0.0)) + foldRest(m + vec2(0.0, e)) + foldRest(m - vec2(0.0, e)) - 4.0 * f0) / (e * e);
  oFold = vec4(gx, gy, smoothstep(0.0, 1.2, occ), lap);
}`;

// Round 3 (the notes live here, out of the shader text, so they cost the bundle nothing): the nap is
// quiet at the scale of a fingertip (the 3 to 15 px grain at about half of round 2's, and its tone at a
// quarter), with a micro-nap under 1 px that only a 2x screen resolves, and no surface strokes (the
// fibres are cropped). The yarns are pushed about at short range and the warp is all but even, so no row
// or column runs straight for long and nothing beats against the screen's grid at 1x as streaks. The
// cavity channel keeps the crevices between yarns and fibres and only a little of the nap's broad grain,
// or the grain would read as blotches in the fill.
// The material at one point p (reference px). A plain weave (yarns 1.75 px apart, round, a little uneven,
// the weft slubbed at low contrast) under a fulled nap: felted clumps from 2 to 30 px and short surface
// fibres lying every which way, mostly along the weft, so the weave is only hinted at 1x and resolves
// softly at 2x. Albedo: undyed wool from more than one fleece, heathered.
const bakeFrag = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
in vec2 vUv;
uniform vec2 uSize; // the cloth, reference px
uniform float uTex; // texels per reference px
layout(location = 0) out vec4 oAlb;
layout(location = 1) out vec4 oNrm;
const float P = 1.75; // yarn pitch, px
${NOISE}
void main() {
  vec2 p = vUv * uSize;
  // Yarns are never quite straight or evenly spaced.
  vec2 q = p;
  q.y += (vn(vec2(p.x / 70.0, p.y / 19.0)) - 0.5) * 0.9 + (vn(vec2(p.x / 4.2, p.y / 3.1)) - 0.5) * 0.5;
  q.x += (vn(vec2(p.x / 23.0, p.y / 95.0)) - 0.5) * 0.7 + (vn(vec2(p.x / 2.9, p.y / 4.0)) - 0.5) * 0.6;
  q /= P;
  ivec2 c = ivec2(floor(q));
  vec2 f = fract(q);
  int j = c.y, i = c.x;
  // The weft: slubs thicken it here and there (half round 1's contrast).
  float slub = (max(0.0, vn1(p.x / 13.0, j * 31 + 7) - 0.58) * 2.4 + max(0.0, vn1(p.x / 41.0, j * 17 + 3) - 0.66) * 1.6) * 0.5;
  float tw = 0.78 + 0.08 * h1(j * 13 + 5) + slub * 0.5;
  float tp = 0.80 + 0.025 * h1(i * 29 + 11);
  float aw = (f.y - 0.5) * 2.0 / min(1.15, tw);
  float weftA = sqrt(max(0.0, 1.0 - aw * aw));
  float ap = (f.x - 0.5) * 2.0 / min(1.15, tp);
  float warpA = sqrt(max(0.0, 1.0 - ap * ap));
  float weftZ = weftA * (0.55 + 0.45 * cos(3.14159265 * (q.x - float(j) - 1.0))) * (0.85 + slub * 0.6);
  float warpZ = warpA * (0.55 + 0.45 * cos(3.14159265 * (q.y - float(i))));
  bool weftUp = weftZ >= warpZ;
  float hw = max(weftZ, warpZ);
  // The fulled nap: a dense, felted grain, cropped and pressed.
  float n1 = vn(p / 1.7 + 3.3) - 0.5, n2 = vn(p / 3.5 + 9.1) - 0.5, n3 = vn(p / 7.2 + 1.7) - 0.5;
  float n4 = vn(p / 14.0 + 5.3) - 0.5, n5 = vn(p / 29.0) - 0.5;
  float grain = n1 * 0.17 + n2 * 0.11 + n3 * 0.09 + n4 * 0.06 + n5 * 0.07;
  float micro = vn(p / 0.85 + 17.0) - 0.5;
  float fulled = 0.72 + 0.12 * (vn(p / 37.0) - 0.5);
  // Height in px: the weave about 0.3 px proud, mostly felted over; the nap about 0.5 px.
  float h = hw * 0.42 * (1.0 - 0.7 * fulled) + grain * 2.1 * fulled + micro * 0.22;
  // Tone: weft rows, fulling clouds, a fine heather along the weft, the grain's own tone.
  float rowT = (h1(j * 13 + 1) - 0.5) * 0.016 + (vn1(p.x / 160.0, j * 5 + 9) - 0.5) * 0.006;
  float cloud = (vn(p / 90.0) - 0.5) * 0.018 + (vn(p / 45.0 + 4.0) - 0.5) * 0.006 + (vn(p / 20.0) - 0.5) * 0.006;
  float t = (weftUp ? rowT : 0.0) * (1.0 - 0.5 * fulled) + cloud - slub * 0.009 + grain * 0.025;
  float dark = smoothstep(0.82, 0.96, vn(vec2(p.x / 1.3, p.y / 0.62) + 41.0)) * (0.5 + 0.5 * h1(j));
  float light = smoothstep(0.80, 0.95, vn(vec2(p.x / 1.2, p.y / 0.6) + 77.0));
  vec2 g = vec2(dFdx(h), dFdy(h)) * uTex;
  vec3 n = normalize(vec3(-g, 1.0));
  oAlb = vec4(0.5 + t * 2.0, dark, light, 1.0);
  oNrm = vec4(n.xy * 0.5 + 0.5, clamp(0.5 + h - grain * 1.6 * fulled, 0.0, 1.0), 1.0);
}`;

const quadVert = /* glsl */ `#version 300 es
in vec2 position;
in vec2 uv;
out vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }`;

const VIEW = /* glsl */ `
uniform vec4 uView;
uniform vec3 uEye;
vec4 place(vec2 p, float depth) {
  vec2 c = (p - uView.xy) / uView.zw;
  return vec4(c.x * 2.0 - 1.0, 1.0 - c.y * 2.0, depth, 1.0);
}`;

// uTip: how far each corner's tip reaches past its post's point (stage px), so the multisampled tip,
// whose last px is only partly covered, ends on the point.
// Height and analytic slopes of the bias folds in cloth coordinates. Keeping the light
// continuous between the solver vertices is particularly visible on a phone.
const BIAS_FOLD = /* glsl */ `
vec3 roll(float dist, vec2 gradient, float width, float height, float heightY, float widthY) {
  float t = dist / width;
  float gaussian = exp(-t*t);
  float value = height * gaussian;
  vec2 slope = -2.0 * t * value * (gradient - vec2(0., t * widthY)) / width;
  return vec3(value, slope.x, slope.y + heightY * gaussian);
}
vec3 biasFold(vec2 uv) {
  const float pi = 3.14159265;
  float x = uv.x, y = uv.y;
  float along = sin(pi*y), dy = pi*cos(pi*y);
  float ax = sin(pi*x), dx = pi*cos(pi*x);
  vec2 pull = vec2(uTension.y+uTension.w-uTension.x-uTension.z, uTension.z+uTension.w-uTension.x-uTension.y);
  float force = dot(pull,vec2(.17,-.14));
  float axis = .94-.84*y-.12*along-.042*sin(2.*pi*y);
  float axisY = -.84-.12*dy-.084*pi*cos(2.*pi*y);
  float dist = x-axis+ax*along*force+.072*uTakeUp*along;
  vec2 grad = vec2(1.+dx*along*force, -axisY+dy*(ax*force+.072*uTakeUp));
  float width = .051+.093*along;
  vec3 shape = roll(dist, grad, width, .011+.061*along, .061*dy, .093*dy);
  shape += roll(dist-.75*width, grad-vec2(0.,.75*.093*dy), .041+.053*along, -.020*along, -.020*dy, .053*dy);
  shape += roll(dist-.19*along-.064*(1.-y), grad-vec2(0.,.19*dy-.064), .044+.042*along, .026*along, .026*dy, .042*dy);
  float travel = x-(uTakeUp*1.40-.2);
  float u = clamp((travel+.18)/.34,0.,1.);
  float spread = .14+.86*u*u*(3.-2.*u);
  float spreadX = .86*6.*u*(1.-u)/.34;
  shape = spread*shape+vec3(0.,spreadX*shape.x,0.);
  shape += roll(x-uTakeUp+.045*along,vec2(1.,.045*dy),.125,.032*sin(pi*uTakeUp)*along,.032*sin(pi*uTakeUp)*dy,0.);
  float b = clamp((ax+along)*1.30,0.,1.);
  float edge = b*b*(3.-2.*b);
  vec2 edgeGrad = 6.*b*(1.-b)*1.30*vec2(dx,dy);
  shape = shape*edge+vec3(0.,shape.x*edgeGrad);
  float span = min(uSize.x,uSize.y);
  return shape * vec3(span,span/uSize.x,span/uSize.y);
}`;

// The rows next to each horizontal edge share its shallow arc. The ends stay
// on their pins, including when one pin is lifted. The middle of the cut still
// carries its own weight.
const EDGE_TENSION = /* glsl */ `
uniform vec4 uEdgeTravel; // world y and z travel at the south and north midpoints
vec2 edgeTravel(vec2 uv) { return uv.y < 0.5 ? uEdgeTravel.zw : uEdgeTravel.xy; }
vec3 edgeCurve(vec2 uv) {
  float arc = 4.0 * uv.x * (1.0 - uv.x);
  float side = uv.y < 0.5 ? -1.0 : 1.0;
  float span = uv.y < 0.5 ? 1.0 - uv.y : uv.y;
  float t = clamp((span - 0.54) / 0.46, 0.0, 1.0);
  float weight = t * t * (3.0 - 2.0 * t);
  return vec3(arc * weight, 4.0 * (1.0 - 2.0 * uv.x) * weight, side * arc * 6.0 * t * (1.0 - t) / 0.46);
}`;

const clothVert = /* glsl */ `#version 300 es
in vec3 position;
in vec3 normal;
in vec2 uv;
in vec4 heldRelief;
in float ao;
in float sw;
${VIEW}
uniform float uTip;
uniform float uTakeUp;
uniform float uScale;
uniform vec2 uSupport; // surface of the paper and height of a head, in reference pixels
uniform vec2 uSize;
uniform vec4 uTension;
out vec3 vN;
out vec3 vP;
out vec2 vUv;
out float vAo;
out float vSw;
out float vDrapeShade;
${BIAS_FOLD}
${EDGE_TENSION}
void main() {
  vec3 pos = position;
  vec3 edge = edgeCurve(uv);
  vec2 travel = edgeTravel(uv);
  vec2 edgeMove = travel * edge.x;
  pos.yz += edgeMove;
  float load = smoothstep(0.0, 1.0, uTakeUp);
  pos.z += biasFold(uv).x * uScale;
  float height = heldRelief.x * load * uScale;
  float room = max(0.0, height > 0.0 ? uSupport.y * uScale - pos.z : pos.z - uSupport.x * uScale);
  pos.z += height * room / max(.0001, room + abs(height));
  float k = uEye.z / (uEye.z - pos.z);
  vec3 faceNormal = normalize(normal);
  if (faceNormal.z < 0.0) faceNormal = -faceNormal;
  vec2 edgeSlope = edge.yz / (uScale * uSize);
  faceNormal.xy -= edgeSlope * dot(faceNormal.yz, travel) / (1.0 + travel.x * edgeSlope.y);
  vN = faceNormal + vec3(-heldRelief.yz * load, 0.0);
  vDrapeShade = heldRelief.w * load;
  vP = position + vec3(0.0, edgeMove); vUv = uv; vAo = ao; vSw = sw;
  vec2 sp = uEye.xy + (pos.xy - uEye.xy) * k;
  vec2 cu = uv * 2.0 - 1.0;
  if (abs(cu.x) > 0.999 && abs(cu.y) > 0.999) sp += cu * (uTip * 0.70710678);
  gl_Position = place(sp, 0.5 - vP.z * 0.004);
}`;

// The light, shared by the cloth and its fibres. Round 3: broadcloth's faint lustre (its cropped,
// pressed face sends a little of the key back up where it turns towards the half-way direction, a broad
// soft lobe, so the light has something to slide on); and the lit side never reaches the paper, easing
// towards 97.5 % of it (linear), so the cloth's edge stays legible.
const LIGHT_GLSL = /* glsl */ `
uniform vec3 uKeyDir;
uniform vec3 uKey;   // warm key, linear
uniform vec3 uFill;  // warm fill bounced from the paper, linear
uniform vec3 uPaper;
uniform float uWrap;
uniform float uLustre;
vec3 shadeWool(vec3 n, vec3 alb, float cav, float fuzz) {
  float ndl = dot(n, uKeyDir);
  // Wool never goes grey or black on its shadow side: light scatters through the fibres (a soft floor).
  float diff = max(0.0, (ndl + uWrap) / (1.0 + uWrap));
  diff = diff + 0.12 * (1.0 - smoothstep(-0.4, 0.15, ndl)) * smoothstep(-0.9, -0.2, ndl);
  float flatD = (uKeyDir.z + uWrap) / (1.0 + uWrap);
  float sky = 0.6 + 0.4 * n.z;
  // Wool's halo: fibres on slopes turned from the eye scatter the key (sheen at grazing view).
  float rim = pow(1.0 - clamp(n.z, 0.0, 1.0), 1.6) * max(0.0, ndl + 0.35) * fuzz;
  // Broadcloth's faint lustre: a broad, soft lobe about the half-way direction.
  vec3 hv = normalize(uKeyDir + vec3(0.0, 0.0, 1.0));
  float lus = uLustre * (pow(max(0.0, dot(n, hv)), 10.0) - pow(hv.z, 10.0));
  vec3 norm = uKey * flatD + uFill;
  vec3 lit = (uKey * (diff + rim + lus) + uFill * sky) / norm;
  // In shade the wool keeps its warmth: the fill is the paper's own light, scattered in the fibres.
  float l = dot(lit, vec3(0.333));
  vec3 c = alb * lit;
  c *= mix(vec3(1.0), vec3(1.012, 1.0, 0.975), clamp(1.0 - l, 0.0, 1.0));
  // Cavity: between the yarns a little shade, over them a little light; on average the wool's own tone.
  return c * (1.0 + 0.12 * (cav - 0.45));
}
vec3 ceilPaper(vec3 c) {
  vec3 x = c / uPaper;
  x = mix(x, 0.9 + 0.075 * (1.0 - exp(-(x - 0.9) / 0.075)), step(0.9, x));
  return x * uPaper;
}`;

// The cloth. Round 3:
// - A pulled post's tension (foldLive): the cloth gathers towards it in one broad swelling, strongest
//   about a sixth of the way to the opposite post and gone by 60 % of the way, wide (about 50 px across
//   near the post, 140 px further in), so the light sees a swelling and never a line from corner to corner.
// - The fill sees the held folds' curvature: a little less light in their valleys, a little more on their
//   crests, so every fan reads, also the two that run along the key; near the posts only, so the fans
//   read where they gather and fade well before the middle and the four never meet as an X. The valleys
//   are shaded after the paper ceiling, so they read as well on the lit side of the belly.
// - At 1x one screen px takes in many more fibres than at 2x, so the raking key sees the nap's relief
//   averaged out: quieter at 1x, resolving at 2x as in round 2.
// - The east edge and the selvedge turn down a little over their last few px (in shade), so the edge
//   stays legible against the paper on the lit side of the belly.
const clothFrag = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
in vec3 vN;
in vec3 vP;
in vec2 vUv;
in float vAo;
in float vSw;
in float vDrapeShade;
uniform sampler2D tPrint;
uniform sampler2D tAlb;
uniform sampler2D tNrm;
uniform vec2 uSize;  // the cloth's own size, reference px
uniform float uS;    // screen px per reference px
uniform vec3 uWool;
uniform vec3 uDark;
uniform vec3 uLightF;
uniform vec3 uList;
uniform float uLamp;
uniform float uTakeUp;
uniform float uBump;
uniform float uRelief;
uniform vec4 uFoldA[12]; // angle, length, width at the corner, widening per px
uniform vec4 uFoldB[12]; // height, corner, bow, -
uniform vec4 uTension;   // each post's pull, 0 to 1
uniform vec4 uFan;       // each corner's folds: 1 at rest, deeper at a lit post, relaxed at the others
uniform float uHeld;     // 0 lying, 1 held
uniform float uSwellLight;
uniform sampler2D tFold; // the held folds, baked: slope, shade and curvature
uniform bool uLive;      // a post pulled: work out its swelling
uniform float uCavity;
uniform float uHeather;
uniform float uSwellH;
uniform vec4 uPress; // a press: x, y (stage px), radius (px), the depth the light adds (px)
uniform float uBumpK;
uniform float uLodBias;
${LIGHT_GLSL}
out vec4 color;
const float P = 1.75;
${FOLDS}
${BIAS_FOLD}
float foldLive(vec2 m) {
  float h = 0.0;
  for (int c = 0; c < 4; c++) {
    if (uTension[c] < 0.01) continue;
    vec2 o = cornerAt(c);
    vec2 e = cornerAt(3 - c) - o;
    float L = length(e);
    vec2 d = e / L;
    vec2 q = m - o;
    float r = dot(q, d);
    if (r <= 0.0) continue;
    float x = dot(q, vec2(-d.y, d.x));
    float t = r / L;
    float env = smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.24, 0.84, t));
    float w = 24.0 + 0.3 * r;
    h += uSwellH * (c == 3 ? 1.32 : 1.12) * uTension[c] * env * exp(-x * x / (w * w));
  }
  return h;
}
void main() {
  vec3 n0 = normalize(vN);
  if (n0.z < 0.0) n0 = -n0;
  vec2 slope = biasFold(vUv).yz;
  n0 = normalize(n0 + vec3(-1.06*slope, 0.));
  vec2 m = vUv * uSize; // reference px on the cloth
  float dl = m.x, dr = uSize.x - m.x, dt = m.y, db = uSize.y - m.y;
  // ---- Three clean cut edges and the selvedge: the cloth ends at its mesh (multisampled), so its
  // corners reach the posts' points ----
  float aa = 0.7 / uS;
  float a = 1.0;
  // ---- The surface ----
  vec4 A = texture(tAlb, vUv, uLodBias);
  vec4 Nm = texture(tNrm, vUv, uLodBias);
  vec3 dp1 = dFdx(vP), dp2 = dFdy(vP);
  vec2 du1 = dFdx(m), du2 = dFdy(m);
  vec3 p2 = cross(dp2, n0), p1 = cross(n0, dp1);
  vec3 T = p2 * du1.x + p1 * du2.x;
  vec3 B = p2 * du1.y + p1 * du2.y;
  float inv = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-12));
  vec2 t = Nm.xy * 2.0 - 1.0;
  // The held folds, baked. Each corner's fan is scaled on its own: a lit post's deepens and the others
  // relax, so the tension visibly moves to it; a passing swell eases them where it lifts the cloth.
  vec4 Fm = texture(tFold, vUv);
  vec4 dc = vec4(distance(m, cornerAt(0)), distance(m, cornerAt(1)), distance(m, cornerAt(2)), distance(m, cornerAt(3)));
  vec4 wc = 1.0 / (dc * dc * dc * dc + 1.0);
  float fan = dot(wc, uFan) / dot(wc, vec4(1.0));
  float keep = uHeld * fan * (1.0 - uSwellLight * vSw);
  float gx = Fm.x * keep, gy = Fm.y * keep, occ = Fm.z * keep;
  if (uLive) {
    float l0 = foldLive(m);
    gx += (foldLive(m + vec2(2.0, 0.0)) - l0) / 2.0;
    gy += (foldLive(m + vec2(0.0, 2.0)) - l0) / 2.0;
  }
  // The fill sees the folds' curvature (near the posts only), so every fan reads.
  float near = 1.0 - smoothstep(0.12, 0.42, min(min(dc.x, dc.y), min(dc.z, dc.w)) / length(uSize));
  float cavity = clamp(uCavity * Fm.w * keep * near, -0.05, 0.16);
  float fshade = (1.0 - 0.2 * occ) * (1.0 - min(cavity, 0.0));
  // At 1x a screen px averages more fibres: the nap's relief is quieter than at 2x.
  float bump = uBump * (uBumpK >= 0.0 ? uBumpK : mix(0.55, 1.0, smoothstep(1.2, 1.9, uS)));
  vec3 dent = vec3(0.0);
  if (uPress.w > 0.0) {
    vec2 q = vP.xy - uPress.xy;
    float r2 = uPress.z * uPress.z;
    dent.xy = -2.0 * q / r2 * uPress.w * exp(-dot(q, q) / r2);
  }
  vec3 n = normalize(n0 + dent + (T * inv * (t.x * bump - gx * uRelief) + B * inv * (t.y * bump - gy * uRelief)));
  // Albedo: the wool's own tone, its rows and clouds, heather fibres.
  vec3 alb = uWool * (1.0 + (A.r - 0.5) * 1.14);
  alb = mix(alb, uDark, A.g * uHeather);
  alb = mix(alb, uLightF, A.b * uHeather);
  // The selvedge: a denser band along the lower edge, and the amber thread 2 px wide, 3 px in, passing
  // over and under the weft (beaded at 2x, continuous at 1x).
  float sv = smoothstep(7.0, 5.0, db);
  float over = 0.5 + 0.5 * cos(3.14159265 * (m.x / P + float(int(floor(db / P)))));
  // The thread never thins below 3 device px (on a small phone the cloth is drawn at 40 % and a
  // 2 px thread would break into beads), and it is beaded only where it is drawn large enough to read
  // as woven (2x and up); smaller, it is one continuous lamp line.
  float halfW = max(1.0, 1.5 / uS);
  float list = smoothstep(3.6 - halfW - aa, 3.6 - halfW + aa, db) * (1.0 - smoothstep(3.6 + halfW - aa, 3.6 + halfW + aa, db));
  float bead = smoothstep(1.2, 2.2, uS);
  vec3 amber = uList * mix(1.0 - 0.26 * bead, 1.0, smoothstep(0.2, 0.6, over));
  alb = mix(alb, alb * 0.97, sv);
  alb = mix(alb, mix(alb * .88, amber, uLamp), list);
  float cav = mix(Nm.z, 0.75, sv * 0.5);
  vec3 c = shadeWool(n, alb, cav, 1.0);
  c *= (1.0 - vAo) * fshade * (1.0 - vDrapeShade);
  // The cut edge's thickness: lit along the north and west, in shade along the east and the selvedge,
  // where the cloth also turns down over its last few px.
  float rimN = 1.0 - smoothstep(0.0, 0.9, dt);
  float rimW = 1.0 - smoothstep(0.0, 0.9, dl);
  float rimE = 1.0 - smoothstep(0.0, 1.6, dr);
  float rimS = 1.0 - smoothstep(0.0, 1.5, db);
  float turnE = 1.0 - smoothstep(0.0, 6.0, dr), turnS = 1.0 - smoothstep(0.0, 5.0, db);
  c *= 1.0 + 0.04 * max(rimN, rimW) - 0.12 * rimE - 0.12 * rimS - 0.065 * max(turnE, turnS);
  // Indigo pigment takes into the nap. It follows the very same UVs as the yarns,
  // picking up a little more wool on the lit face of each fold.
  float impression = texture(tPrint, vUv).a;
  float grain = clamp(.992 + (A.r - .5) * .035 - A.b * .009, .965, .998);
  vec3 pigment = vec3(.010, .022, .038) * (.79 + .38 * clamp(c.g, 0., 1.));
  c = mix(c, pigment, impression * grain);
  c = ceilPaper(c);
  c *= 1.0 - max(cavity, 0.0);
  color = vec4(pow(c, vec3(1.0 / 2.2)) * a, a);
}`;

// Fibres: a soft halo along the three cut edges, drawn only at 2x. Thin ribbons, lit like the wool.
const fibreVert = /* glsl */ `#version 300 es
in vec3 position;
in vec3 normal;
in float alpha;
${VIEW}
out float vA;
out vec3 vN;
void main() {
  float k = uEye.z / (uEye.z - position.z);
  vA = alpha;
  vN = normal;
  gl_Position = place(uEye.xy + (position.xy - uEye.xy) * k, 0.5 - position.z * 0.004 - 0.0005);
}`;
const fibreFrag = /* glsl */ `#version 300 es
precision highp float;
in float vA;
in vec3 vN;
uniform vec3 uWool;
${LIGHT_GLSL}
out vec4 color;
void main() {
  vec3 c = shadeWool(normalize(vN), uWool * 0.97, 0.85, 1.4);
  c = ceilPaper(c);
  color = vec4(pow(c, vec3(1.0 / 2.2)) * vA, vA);
}`;

const shadowVert = /* glsl */ `#version 300 es
in vec3 position;
in vec2 uv;
${VIEW}
${EDGE_TENSION}
uniform float uRun;
out float vZ;
void main() {
  vec2 edgeMove = edgeTravel(uv) * edgeCurve(uv).x;
  vZ = position.z + edgeMove.y;
  gl_Position = place(position.xy + vec2(0.0, edgeMove.x) + vec2(uRun) * vZ, 0.0);
}`;
// Two layers: the contact (r), tight under cloth that lies on the paper, and the rest shadow (g), the
// cloth's own outline thrown a little away from the light, which fades out over the posts' last height
// (the corners stand too high to darken the paper under a soft light).
const shadowFrag = /* glsl */ `#version 300 es
precision highp float;
in float vZ;
uniform vec3 uFall;
out vec4 color;
void main() {
  color = vec4(exp(-vZ / uFall.x), 1.0 - smoothstep(uFall.y, uFall.z, vZ), 0.0, 1.0);
}`;
const blurFrag = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D tMap;
uniform vec2 uStep;
uniform vec2 uReach;
out vec4 color;
void main() {
  float wt[4] = float[4](0.2270, 0.1945, 0.1216, 0.0540);
  float r = texture(tMap, vUv).r * wt[0];
  float g = texture(tMap, vUv).g * wt[0];
  for (int i = 1; i < 4; i++) {
    vec2 a = uStep * uReach.x * float(i), b = uStep * uReach.y * float(i);
    r += (texture(tMap, vUv + a).r + texture(tMap, vUv - a).r) * wt[i];
    g += (texture(tMap, vUv + b).g + texture(tMap, vUv - b).g) * wt[i];
  }
  color = vec4(r / 0.9252, g / 0.9252, 0.0, 1.0);
}`;
// The shadow on the paper: at most 10 % darker than the paper (the rest shadow about 5 % at its
// darkest), and kept inside the stage (it fades out over the last px before the stage's edge).
const shadeFrag = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D tMap;
uniform vec3 uTint;
uniform vec3 uDark;
uniform vec4 uClip;  // the stage in the canvas's uv: x0, y0, x1, y1
uniform vec2 uFeather;
out vec4 color;
void main() {
  vec2 s = texture(tMap, vUv).rg;
  float a = min(s.r * uDark.x + s.g * uDark.y, uDark.z);
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  a *= smoothstep(uClip.x, uClip.x + uFeather.x, uv.x) * smoothstep(uClip.z, uClip.z - uFeather.x, uv.x)
     * smoothstep(uClip.y, uClip.y + uFeather.y, uv.y) * smoothstep(uClip.w, uClip.w - uFeather.y, uv.y);
  color = vec4(uTint * a, a);
}`;

export function createCloth(o: {
  cells: number;
  preserve?: boolean;
  onLost?: () => void;
  tune?: Partial<Material>;
  /** Texels across the baked material map (2048 on desktop, 1024 on phones); the fold map is half. */
  maps?: number;
  look?: Record<string, number>;
}): Cloth | null {
  const M = { ...MATERIAL, ...o.tune };
  const LOOK = { keyEl: 20, wrap: 0.17, key: 0.88, fill: 0.78, bump: 0.7, frelief: 1.35, fold: 1.0, fan: 1.0, along: 1.5, spread: 1.3, cavity: 1.3, lustre: 0.055, heather: 0.27, swell: 1.0, shade: 0.055, shFade0: 30, shFade1: 62, shBlur: 2.2, shEl: SHADOW_EL, fanLit: 1.3, fanRelax: 0.6, pullDyn: 1.2, bumpK: -1, lodBias: 0, ...o.look };
  const SOFT = [M.stretch, M.shear, M.bend];
  const POST = M.post;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const attrs = { alpha: true, antialias: true, premultipliedAlpha: true, depth: true, preserveDrawingBuffer: !!o.preserve };
  const probeGl = canvas.getContext('webgl2', attrs) as WebGL2RenderingContext | null;
  // No WebGL 2 or no half-float targets: the still.
  if (!probeGl || !probeGl.getExtension('EXT_color_buffer_float')) return null;
  let renderer: Renderer;
  try {
    renderer = new Renderer({ canvas, ...attrs, webgl: 2, dpr: 1, autoClear: false });
  } catch {
    return null;
  }
  const gl = renderer.gl as unknown as WebGL2RenderingContext & typeof renderer.gl;
  gl.clearColor(0, 0, 0, 0);

  // ---- The particles ----
  const N = o.cells, S = N + 1, COUNT = S * S;
  const P = new Float32Array(COUNT * 3);
  const O = new Float32Array(COUNT * 3);
  const V = new Float32Array(COUNT * 3);
  const F = new Float32Array(COUNT);
  const Wt = new Float32Array(COUNT).fill(1);
  const NRM = new Float32Array(COUNT * 3);
  const AO = new Float32Array(COUNT);
  const SW = new Float32Array(COUNT); // a passing swell, 0 to 1, for the light
  const UV = new Float32Array(COUNT * 2);
  const heldField = new Float32Array(COUNT * 4);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    UV[(j * S + i) * 2] = i / N;
    UV[(j * S + i) * 2 + 1] = j / N;
  }
  const CORNER = [0, N, N * S, N * S + N];
  const topR = CORNER[1] * 3, topC0 = Math.floor(N / 2) * 3, topC1 = Math.ceil(N / 2) * 3;
  const hemL = CORNER[2] * 3, hemR = CORNER[3] * 3;
  const hemC0 = hemL + topC0, hemC1 = hemL + topC1;
  for (const c of CORNER) Wt[c] = 0;

  const ca: number[] = [], cb: number[] = [], ck: number[] = [];
  const link = (a: number, b: number, kind: number) => { ca.push(a); cb.push(b); ck.push(kind); };
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const k = j * S + i;
    if (i < N) link(k, k + 1, 0);
    if (j < N) link(k, k + S, 0);
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * S + i;
    link(k, k + S + 1, 1);
    link(k + 1, k + S, 1);
  }
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const k = j * S + i;
    if (i < N - 1) link(k, k + 2, 2);
    if (j < N - 1) link(k, k + 2 * S, 2);
  }
  const NC = ca.length;
  const CA = Uint16Array.from(ca), CB = Uint16Array.from(cb), CK = Uint8Array.from(ck);
  const REST = new Float32Array(NC), AT = new Float32Array(NC);
  const MAXD = new Float32Array(COUNT * 4); // each particle's longest reach from each post
  const RK = new Float32Array(COUNT * 4); // its distance from each post, over the diagonal
  const GIVE = new Float32Array(COUNT * 4);
  const TGT = new Float32Array(COUNT * 3); // the drape the constraints are measured on (held, or the arrival's)
  const HELD = new Float32Array(COUNT * 3); // the held shape
  const PD = new Float32Array(COUNT); // a press's dent under each particle, px
  const WK = new Float32Array(COUNT); // the wake's push on each particle
  const WM = new Float32Array(COUNT); // the wake's memory on each particle, 0 to 1 (it fades as the cloth settles)
  let wakeOn = false;
  const hs = H / SUB;
  for (let c = 0; c < NC; c++) AT[c] = SOFT[CK[c]] / (hs * hs);

  // ---- The scene ----
  const index = new Uint16Array(N * N * 6);
  let t = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = j * S + i, b = a + 1, c = a + S, d = c + 1;
    if ((i + j) & 1) { index[t++] = a; index[t++] = c; index[t++] = d; index[t++] = a; index[t++] = d; index[t++] = b; }
    else { index[t++] = a; index[t++] = c; index[t++] = b; index[t++] = b; index[t++] = c; index[t++] = d; }
  }
  const geometry = new Geometry(gl, {
    position: { size: 3, data: P, usage: gl.DYNAMIC_DRAW },
    normal: { size: 3, data: NRM, usage: gl.DYNAMIC_DRAW },
    ao: { size: 1, data: AO, usage: gl.DYNAMIC_DRAW },
    sw: { size: 1, data: SW, usage: gl.DYNAMIC_DRAW },
    uv: { size: 2, data: UV },
    heldRelief: { size: 4, data: heldField },
    index: { data: index },
  });

  // The material maps, baked once.
  const MAPS = o.maps ?? 2048;
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const bakeRT = new RenderTarget(gl, { width: MAPS, height: MAPS, color: 2, depth: false, minFilter: gl.LINEAR, wrapS: gl.CLAMP_TO_EDGE, wrapT: gl.CLAMP_TO_EDGE });
  const tri = new Triangle(gl);
  // The held folds' map: half-float, half the material's texels across (the folds are smooth).
  const FOLDMAP = MAPS / 2;
  const foldRT = new RenderTarget(gl, { width: FOLDMAP, height: FOLDMAP, depth: false, type: gl.HALF_FLOAT, format: gl.RGBA, internalFormat: gl.RGBA16F, minFilter: gl.LINEAR, wrapS: gl.CLAMP_TO_EDGE, wrapT: gl.CLAMP_TO_EDGE });
  const bakeU = { uSize: { value: [REF, REF] }, uTex: { value: MAPS / REF } };
  const bake = new Mesh(gl, { geometry: tri, program: new Program(gl, { vertex: quadVert, fragment: bakeFrag, uniforms: bakeU, depthTest: false, depthWrite: false }) });
  let baked = '';
  let bakeMs = 0;
  const bakeMaps = (w: number, h: number) => {
    const key = `${w.toFixed(1)}x${h.toFixed(1)}`;
    if (key === baked) return;
    baked = key;
    const t0 = performance.now();
    bakeU.uSize.value = [w, h];
    bakeU.uTex.value = MAPS / Math.max(w, h);
    renderer.render({ scene: bake, target: bakeRT, clear: true });
    foldBakeU.uSize.value = [w, h];
    renderer.render({ scene: foldBake, target: foldRT, clear: true });
    for (const tex of [...bakeRT.textures, foldRT.texture]) {
      renderer.activeTexture(0);
      gl.bindTexture(gl.TEXTURE_2D, tex.texture);
      renderer.state.textureUnits[0] = tex.id;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      tex.minFilter = tex.state.minFilter = gl.LINEAR_MIPMAP_LINEAR;
      gl.generateMipmap(gl.TEXTURE_2D);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    }
    if (__LAB__) { gl.finish(); bakeMs = performance.now() - t0; }
  };

  const view = { uView: { value: [0, 0, 1, 1] }, uEye: { value: [0, 0, 1000] } };
  const el = (LOOK.keyEl * Math.PI) / 180;
  const keyDir = [-Math.cos(el) / Math.SQRT2, -Math.cos(el) / Math.SQRT2, Math.sin(el)];
  const light = {
    uKeyDir: { value: keyDir },
    uKey: { value: [1.0 * LOOK.key, 0.86 * LOOK.key, 0.68 * LOOK.key] }, // about 3400 K
    uFill: { value: [1.0 * LOOK.fill, 0.965 * LOOK.fill, 0.91 * LOOK.fill] }, // bounced off the paper: warm, like it
    uPaper: { value: lin(0xf3efe6) },
    uWrap: { value: LOOK.wrap },
    uLustre: { value: LOOK.lustre },
    uWool: { value: lin(0xddd2bf) },
  };
  const inkMap = new Texture(gl, {
    image: document.createElement('canvas'), flipY: false, generateMipmaps: false,
    minFilter: gl.LINEAR, magFilter: gl.LINEAR,
  });
  const clothU = {
    tPrint: { value: inkMap },
    uTakeUp: {value: 0}, uLamp: {value: 1}, uScale: {value: 1}, uSupport: { value: [THICK, POST] },
    uEdgeTravel: { value: [0, 0, 0, 0] },
    ...view,
    ...light,
    tAlb: { value: bakeRT.textures[0] },
    tNrm: { value: bakeRT.textures[1] },
    uSize: { value: [REF, REF] },
    uS: { value: 1 },
    uDark: { value: lin(0xb3a28c) }, // brown-grey fleece fibres
    uLightF: { value: lin(0xf1ebdf) },
    uList: { value: lin(0xe8a020) },
    uBump: { value: LOOK.bump },
    uRelief: { value: LOOK.frelief },
    uFoldA: { value: new Array(48).fill(0) as number[] },
    uFoldB: { value: new Array(48).fill(0) as number[] },
    uTension: { value: new Float32Array(4) },
    uFan: { value: new Float32Array([1, 1, 1, 1]) },
    uHeld: { value: 1 },
    uSwellLight: { value: M.swellLight },
    uKeyXY: { value: [-Math.SQRT1_2, -Math.SQRT1_2] },
    uKeyTan: { value: Math.tan(el) },
    tFold: { value: foldRT.texture },
    uLive: { value: false },
    uCavity: { value: LOOK.cavity },
    uHeather: { value: LOOK.heather },
    uSwellH: { value: LOOK.swell * 4.5 },
    uTip: { value: 1.0 },
    uPress: { value: [0, 0, 1, 0] },
    // (the still is rendered at 2.4x and shown at every density, mostly downsampled, so it takes the 1x
    // relief and reads the material as a 1x screen does: o.look.bumpK and o.look.lodBias)
    uBumpK: { value: LOOK.bumpK },
    uLodBias: { value: LOOK.lodBias },
  };
  const foldBakeU = { uSize: { value: [REF, REF] }, uFoldA: clothU.uFoldA, uFoldB: clothU.uFoldB, uKeyXY: clothU.uKeyXY, uKeyTan: clothU.uKeyTan };
  const foldBake = new Mesh(gl, { geometry: tri, program: new Program(gl, { vertex: quadVert, fragment: foldBakeFrag, uniforms: foldBakeU, depthTest: false, depthWrite: false }) });
  // The held folds, three a corner, laid out once per cloth size (reference px).
  const layFolds = (w: number, h: number) => {
    const r = rng(1669);
    const hd = Math.hypot(w, h) / 2;
    const A = clothU.uFoldA.value, B = clothU.uFoldB.value;
    for (let c = 0; c < 4; c++) {
      const ox = c & 1 ? w : 0, oy = c & 2 ? h : 0;
      const diag = Math.atan2(h / 2 - oy, w / 2 - ox);
      // (round 3: the middle fold reaches 62 % of the way to the middle, not 80 %, so the fans of two
      // opposite posts never join into one line along the diagonal, at rest or as a swell eases them)
      [[-0.4, 0.46, 2.0], [0.02, 0.62, 3.0], [0.37, 0.44, 1.9]].forEach(([off, len, amp], k) => {
        const i = (c * 3 + k) * 4;
        A[i] = diag + off * LOOK.fan * (c === 0 || c === 3 ? LOOK.spread : 1) + (r() - 0.5) * 0.12;
        A[i + 1] = hd * len * (0.9 + r() * 0.2);
        A[i + 2] = 3.2;
        A[i + 3] = (k === 1 ? 0.07 : 0.06) + r() * 0.015;
        // (the north-west and south-east fans run along the key, so the light sees them less: a little
        // more depth there, and a little more again on the lit side of the belly, where the ceiling
        // eases the light, keeps all four posts' folds in the same voice)
        B[i] = amp * LOOK.fold * (c === 0 ? LOOK.along : c === 3 ? LOOK.along * 1.2 : 1) * (0.85 + r() * 0.3);
        B[i + 1] = c;
        B[i + 2] = (r() - 0.5) * 0.16;
      });
    }
  };
  const clothProgram = new Program(gl, { vertex: clothVert, fragment: clothFrag, uniforms: clothU, cullFace: false, depthTest: true, depthWrite: true, transparent: true });
  clothProgram.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  if (!gl.getProgramParameter(clothProgram.program, gl.LINK_STATUS)) return null;
  const cloth = new Mesh(gl, { geometry, program: clothProgram });

  // ---- The fibre halo: short soft hairs along the three cut edges (drawn only at 2x) ----
  type Hair = { edge: number; t: number; len: number; ang: number; curl: number; w: number; a: number; seg: number; inset: number };
  const hairs: Hair[] = [];
  {
    const r = rng(2026);
    // edge 0: north (j = 0), 1: west (i = 0), 2: east (i = N)
    for (let e = 0; e < 3; e++) {
      for (let h = 0; h < 320; h++) {
        const t0 = 0.015 + r() * 0.97;
        hairs.push({ edge: e, t: t0, len: 0.6 + r() * 1.8, ang: (r() - 0.5) * 2.4, curl: (r() - 0.5) * 1.6, w: 0.3 + r() * 0.25, a: 0.16 + r() * 0.22, seg: 3, inset: 0.6 + r() * 0.6 });
      }
    }
  }
  const HV = hairs.reduce((n, h) => n + (h.seg + 1) * 2, 0);
  const HP = new Float32Array(HV * 3), HN = new Float32Array(HV * 3), HA = new Float32Array(HV);
  const hIndex: number[] = [];
  {
    let v = 0;
    for (const h of hairs) {
      for (let s2 = 0; s2 < h.seg; s2++) {
        const a = v + s2 * 2;
        hIndex.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
      v += (h.seg + 1) * 2;
    }
  }
  const fibreGeo = new Geometry(gl, {
    position: { size: 3, data: HP, usage: gl.DYNAMIC_DRAW },
    normal: { size: 3, data: HN, usage: gl.DYNAMIC_DRAW },
    alpha: { size: 1, data: HA, usage: gl.DYNAMIC_DRAW },
    index: { data: Uint16Array.from(hIndex) },
  });
  const fibreU = { ...view, ...light };
  const fibreProgram = new Program(gl, { vertex: fibreVert, fragment: fibreFrag, uniforms: fibreU, cullFace: false, depthTest: true, depthWrite: false, transparent: true });
  fibreProgram.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const fibres = new Mesh(gl, { geometry: fibreGeo, program: fibreProgram });

  const shadowU = { ...view, uEdgeTravel: clothU.uEdgeTravel, uRun: { value: 1 / Math.tan((LOOK.shEl * Math.PI) / 180) / Math.SQRT2 }, uFall: { value: [3, 30, 62] } };
  const shadowProgram = new Program(gl, { vertex: shadowVert, fragment: shadowFrag, uniforms: shadowU, cullFace: false, depthTest: false, depthWrite: false });
  shadowProgram.setBlendFunc(gl.ONE, gl.ONE);
  shadowProgram.setBlendEquation(gl.MAX, gl.MAX);
  const shadowMesh = new Mesh(gl, { geometry, program: shadowProgram });
  const blurU = { tMap: { value: null as unknown }, uStep: { value: [0, 0] }, uReach: { value: [1, 4] } };
  const blur = new Mesh(gl, { geometry: tri, program: new Program(gl, { vertex: quadVert, fragment: blurFrag, uniforms: blurU, depthTest: false, depthWrite: false }) });
  // Ink-brown, never grey; at most 10 % darker than the paper where it is deepest.
  const shadeU = { tMap: { value: null as unknown }, uTint: { value: lin(0x3a2e22) }, uDark: { value: [0.11, LOOK.shade * M.shadow, 0.12] }, uClip: { value: [0, 0, 1, 1] }, uFeather: { value: [0.01, 0.01] } };
  const shadeProgram = new Program(gl, { vertex: quadVert, fragment: shadeFrag, uniforms: shadeU, transparent: true, depthTest: false, depthWrite: false });
  const shade = new Mesh(gl, { geometry: tri, program: shadeProgram });
  let rtA: RenderTarget | null = null, rtB: RenderTarget | null = null;

  let lost = false;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; o.onLost?.(); });

  // ---- Layout ----
  let s = 1, dpr = 1, D = 1;
  const station = new Float32Array(8); // the posts' points on screen at rest
  const pin = new Float32Array(12); // the posts' heads now (world), pulls included
  const pinFrom = new Float32Array(12);
  const anchor = new Float32Array(12); // the posts' heads unpulled: what the attachments measure from
  const mid = [0, 0];
  let restW = REF, restH = REF;
  let drawW = [0, 0]; // the edges' draw-in in the world (x for west and east, y for north and south)
  let stageBox = [0, 0, 1, 1];

  // The arrival's program: where the posts are, how high, how far the edges are drawn in, and how much
  // slack still lies on the paper, at time k (0 to 1).
  const spreadAt = (k: number) => DRAWN + (1 - DRAWN) * LIGHT(k);
  const postZ = (k: number) => (THICK + (POST - THICK) * LIGHT(Math.min(1, k / RISE))) * s;
  // A post's head (world) for a spread, a height and a pull: its point on screen is exactly where the
  // spread and the pull put it, whatever its height.
  const pinAt = (c: number, sp: number, z: number, pull: number, out: Float32Array, o3: number) => {
    const ox = station[c * 2] - mid[0], oy = station[c * 2 + 1] - mid[1];
    const l = Math.hypot(ox, oy) || 1;
    const k = (D - z) / D;
    out[o3] = mid[0] + (ox * sp + (ox / l) * pull) * k;
    out[o3 + 1] = mid[1] + (oy * sp + (oy / l) * pull) * k;
    out[o3 + 2] = z;
  };
  // The lying folds: three soft folds along one bias (south-west to north-east), a little uneven and
  // never parallel enough to read as a pattern. [offset across the bias, height px, width (uv), bow]
  const LYING = [[-0.2, 7.5, 0.058, 0.12, 0.0], [0.03, 10.5, 0.068, -0.1, 1.7], [0.235, 6.5, 0.052, 0.08, 3.1]];
  const lyingAt = (u: number, v: number) => {
    const c = (u + v - 1) / Math.SQRT2; // across the bias, towards the south-east
    const a = (u - v) / Math.SQRT2; // along it, towards the north-east
    let z = 0;
    for (let i = 0; i < LYING.length; i++) {
      const [off, ht, wd, bow, ph] = LYING[i];
      const x = c - off - bow * (a * a - 0.12) - 0.018 * Math.sin(a * 7 + ph);
      const reach = Math.SQRT1_2 - Math.abs(off) - 0.04;
      const env = Math.max(0, 1 - Math.pow(Math.abs(a + 0.06 * Math.sin(ph)) / reach, 2.5));
      // a fold is never even: it swells and thins along its length, and leans (its far side steeper)
      const amp = ht * env * (0.7 + 0.3 * Math.sin(a * 5.3 + ph * 1.9));
      const lean = x > 0 ? 1.25 : 0.85;
      const ww = wd * (0.8 + 0.25 * Math.sin(a * 4.1 + ph)) * lean;
      z += amp * Math.exp(-(x * x) / (ww * ww));
    }
    // the slack also lifts the cloth softly in broad, low swells between the folds
    z += 1.6 * (0.5 + 0.5 * Math.sin(u * 5.1 + 1.2) * Math.sin(v * 4.3 + 0.4));
    // flat at the edges
    const e = Math.min(u, v, 1 - u, 1 - v);
    return z * smooth(0, 0.08, e) * s;
  };
  // Where the cloth leaves the paper is never a circle: the line runs a little unevenly, and along the
  // folds' valleys first, so it follows the folds (their crests are already off the paper).
  const peelAt = (u: number, v: number) =>
    0.55 * Math.sin(u * 5.3 + 1.1) * Math.sin(v * 4.1 + 0.7) + 0.45 * Math.sin((u + 0.6 * v) * 3.7 + 2.3) * Math.cos((v - 0.4 * u) * 4.9 + 0.4);
  const tmpPins = new Float32Array(12);
  // The drape at arrival time k into out (world): the held shape when k is 1.
  const shapeAt = (k: number, out: Float32Array) => {
    const sp = spreadAt(k), zp = postZ(k);
    for (let c = 0; c < 4; c++) pinAt(c, sp, zp, 0, tmpPins, c * 3);
    const zb = (M.belly + SETTLE_Z) * s;
    const slack = M.slack * s * (1 - LIGHT(k));
    const din = smooth(0.3, 1, k);
    const e = M.edge;
    const floor = THICK * s;
    // How soft the take-off is: wide while the cloth is taken up, nothing once it is held.
    const W = M.peel * s * (1 - smooth(0.7, 1, k));
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const q = j * S + i, u = i / N, v = j / N;
      const x0 = tmpPins[0] + (tmpPins[3] - tmpPins[0]) * u, x1 = tmpPins[6] + (tmpPins[9] - tmpPins[6]) * u;
      const y0 = tmpPins[1] + (tmpPins[4] - tmpPins[1]) * u, y1 = tmpPins[7] + (tmpPins[10] - tmpPins[7]) * u;
      const su = Math.sin(Math.PI * u), sv = Math.sin(Math.PI * v);
      // The edges draw in between the posts, and the cloth inside them with it.
      const x = x0 + (x1 - x0) * v + drawW[0] * din * sv * (1 - 2 * u);
      const y = y0 + (y1 - y0) * v + drawW[1] * din * su * (1 - 2 * v);
      // Hanging: the belly (1 in the middle, e at an edge's middle, 0 at the posts).
      const B = e * (1 - (1 - su) * (1 - sv)) + (1 - e) * su * sv;
      const hang = zp - (zp - zb + slack) * B;
      if (W < 1e-3) {
        out[q * 3] = x; out[q * 3 + 1] = y; out[q * 3 + 2] = Math.max(hang, floor);
        continue;
      }
      // Lying: the folds on the paper.
      const F = lyingAt(u, v);
      // Taken up: the hanging cloth, eased onto the paper (never through it) over the take-off's width.
      const hx = (hang - floor) / (0.6 * W);
      const hs = floor + 0.6 * W * (hx > 20 ? hx : Math.log1p(Math.exp(hx)));
      // Which it is: a soft blend over the take-off, the line uneven and running along the valleys.
      // (and it bows: near each post the cloth leaves the paper along a curve, never along the straight
      // line that would fold the corner over like a dog-ear)
      const toPost = Math.min(Math.hypot(u, v), Math.hypot(1 - u, v), Math.hypot(u, 1 - v), Math.hypot(1 - u, 1 - v));
      const bow = Math.min((u - v) * (u - v), (u + v - 1) * (u + v - 1)) * (1 - smooth(0.12, 0.4, toPost));
      const lead = hang - floor + 0.6 * F + M.peelNoise * W * peelAt(u, v) - M.peelBow * W * bow;
      const wgt = smooth(-W, W, lead);
      out[q * 3] = x;
      out[q * 3 + 1] = y;
      out[q * 3 + 2] = floor + F + (hs - floor - F) * wgt;
    }
  };
  // Measure the constraints on a drape: rest lengths and each post's reach.
  let measuredAt = -1;
  const measure = (k: number) => {
    if (k === measuredAt) return;
    measuredAt = k;
    shapeAt(k, TGT);
    for (let c = 0; c < NC; c++) {
      const a = CA[c] * 3, b = CB[c] * 3;
      REST[c] = Math.hypot(TGT[b] - TGT[a], TGT[b + 1] - TGT[a + 1], TGT[b + 2] - TGT[a + 2]);
    }
    for (let c = 0; c < 4; c++) pinAt(c, spreadAt(k), postZ(k), 0, tmpPins, c * 3);
    for (let q = 0; q < COUNT; q++) for (let c = 0; c < 4; c++) {
      MAXD[q * 4 + c] = Math.hypot(TGT[q * 3] - tmpPins[c * 3], TGT[q * 3 + 1] - tmpPins[c * 3 + 1], TGT[q * 3 + 2] - tmpPins[c * 3 + 2]);
    }
  };

  const stage = (st: Stage) => {
    s = Math.abs(st.posts[2] - st.posts[0]) / REF;
    dpr = st.dpr;
    for (let i = 0; i < 8; i++) station[i] = st.posts[i];
    mid[0] = (st.posts[0] + st.posts[2] + st.posts[4] + st.posts[6]) / 4;
    mid[1] = (st.posts[1] + st.posts[3] + st.posts[5] + st.posts[7]) / 4;
    D = CAM * REF * s;
    view.uEye.value = [mid[0], mid[1], D];
    const spanW = ((st.posts[2] - st.posts[0]) + (st.posts[6] - st.posts[4])) / 2;
    const spanH = ((st.posts[5] - st.posts[1]) + (st.posts[7] - st.posts[3])) / 2;
    // The edges draw in by M.drawIn as seen: the sag's own perspective gives part of it, the cut the rest.
    const zp = POST * s, ze = zp - (zp - (M.belly + SETTLE_Z) * s) * M.edge;
    // (on a phone a little more than the span alone would give: 4 to 8 px at 390 for 6 to 12 at 1440)
    const want = (M.drawIn - SETTLE_IN) * (s < 1 ? s + (1 - s) * 0.2 : s);
    const persp = (r: number) => (r * (zp - ze)) / (D - ze);
    drawW = [Math.max(0, (want - persp(spanW / 2)) * (D - ze) / D), Math.max(0, (want - persp(spanH / 2)) * (D - ze) / D)];
    restW = spanW;
    restH = spanH;
    for (let q = 0; q < COUNT; q++) {
      const i = q % S, j = (q / S) | 0;
      for (let c = 0; c < 4; c++) {
        const ci = c & 1 ? N : 0, cj = c & 2 ? N : 0;
        RK[q * 4 + c] = Math.min(1, Math.hypot(i - ci, j - cj) / (N * Math.SQRT2));
      }
    }
    measuredAt = -1;
    shapeAt(1, HELD);
    measure(1);
    heldRest();
    // The cloth's own size in reference px: the maps are baked to it, so a yarn is the same yarn on
    // every screen.
    const w = spanW / s, h = spanH / s;
    // Sample the broad relief and its slopes once per layout. The existing
    // solver mesh carries them between frames; the yarn and corner puckers
    // keep their own, finer resolution in the existing material maps.
    const span = Math.min(w, h), step = .002;
    for (let p = 0; p < COUNT; p++) {
      const u = UV[2 * p], v = UV[2 * p + 1];
      const relief = heldRelief(u, v);
      // The perimeter stays on its existing cut edges, selvedge, halo and contact shadow.
      // The optical relief, like the smaller baked pin folds, carries out to the edge.
      const edge = Math.min(u, v, 1 - u, 1 - v);
      heldField[4 * p] = relief * span * smooth(0, .075, edge);
      heldField[4 * p + 1] = (heldRelief(u + step, v) - heldRelief(u - step, v)) * span / (2 * step * w);
      heldField[4 * p + 2] = (heldRelief(u, v + step) - heldRelief(u, v - step)) * span / (2 * step * h);
      // One soft horizon across the drape at a palm's width. The hollow next
      // to a shoulder sees less of the paper's bounced light.
      const ru = .075 * span / w, rv = .075 * span / h;
      const surround = (heldRelief(u + ru, v) + heldRelief(u - ru, v) +
        heldRelief(u, v + rv) + heldRelief(u, v - rv)) * .25;
      heldField[4 * p + 3] = Math.min(.09, Math.max(0, (surround - relief) * 4.5));
    }
    geometry.attributes.heldRelief.needsUpdate = true;
    clothU.uSize.value = [w, h];
    layFolds(w, h);
    bakeMaps(w, h);
    shadowU.uFall.value = [2.4 * s, LOOK.shFade0 * s, LOOK.shFade1 * s];
    const b = st.bleed;
    view.uView.value = [-b, -b, st.width + 2 * b, st.height + 2 * b];
    canvas.style.left = canvas.style.top = `${-b}px`;
    renderer.dpr = dpr;
    renderer.setSize(st.width + 2 * b, st.height + 2 * b);
    clothU.uS.value = s * dpr;
    clothU.uScale.value = s;
    const W2 = st.width + 2 * b, H2 = st.height + 2 * b;
    stageBox = [b / W2, b / H2, (b + st.width) / W2, (b + st.height) / H2];
    shadeU.uClip.value = stageBox;
    shadeU.uFeather.value = [5 / W2, 5 / H2];
    const qw = Math.max(1, Math.ceil(gl.drawingBufferWidth / 4)), qh = Math.max(1, Math.ceil(gl.drawingBufferHeight / 4));
    if (!rtA || rtA.width !== qw || rtA.height !== qh) {
      const opts = { width: qw, height: qh, depth: false, minFilter: gl.LINEAR, magFilter: gl.LINEAR };
      rtA = new RenderTarget(gl, opts);
      rtB = new RenderTarget(gl, opts);
    }
    const tex = dpr / 4;
    blurU.uReach.value = [Math.max(0.35, 0.8 * s * tex), LOOK.shBlur * s * tex];
  };

  const setPins = () => {
    const k = api.arrival;
    const sp = spreadAt(k), zp = postZ(k);
    // Keep a finger-sized stage's pull as legible as the reference cloth's 8 px pull.
    // The hanging shape and the other three stations still use the material's own scale.
    const pullScale = Math.max(1, s);
    for (let c = 0; c < 4; c++) {
      const up = api.lift[c];
      pinAt(c, sp, zp + LIFT * pullScale * up, PULL * pullScale * up, pin, c * 3);
      pinAt(c, sp, zp, 0, anchor, c * 3);
    }
  };

  // ---- The solver ----
  let energy = 1;
  let guide = 0; // the arrival's guide towards its drape, per substep
  const step = () => {
    const damp = Math.pow(1 - M.damp, 1 / SUB);
    const g = M.gravity * s;
    const floor = THICK * s;
    const k = api.arrival;
    measure(k);
    for (let c = 0; c < 12; c++) pinFrom[c] = P[CORNER[(c / 3) | 0] * 3 + (c % 3)];
    setPins();
    // A pulled post takes its corner out and up; the attachments still measure from the posts' resting
    // heads, so the pull runs through the threads: the corner's fan tightens and the diagonal lifts. A
    // press gives the attachments exactly what a dent of its depth needs under the pointer, so gravity
    // sinks the cloth that far and no further.
    if (pressAt.k > 0.002) {
      for (let q = 0; q < COUNT; q++) {
        const r = q * 4, pd = PD[q];
        for (let c = 0; c < 4; c++) {
          if (pd <= 0) { GIVE[r + c] = 0; continue; }
          const dx = HELD[q * 3] - anchor[c * 3], dy = HELD[q * 3 + 1] - anchor[c * 3 + 1], dz = HELD[q * 3 + 2] - anchor[c * 3 + 2];
          GIVE[r + c] = Math.hypot(dx, dy, dz - pd) - Math.hypot(dx, dy, dz);
        }
      }
    } else GIVE.fill(0);
    const grip = k < 1 ? 0.2 : M.grip;
    // Held, a lifted cloth falls back through the air: its downward speed is damped while it is above
    // its drape, so a wake or a swell settles softly instead of dropping.
    const drag = k < 1 ? 1 : Math.exp(-M.fall * hs);
    const lra = M.lra;
    let fast = 0;
    for (let sub = 0; sub < SUB; sub++) {
      for (let q = 0; q < COUNT; q++) {
        if (!Wt[q]) continue;
        const a = q * 3;
        V[a + 2] += (F[q] - g) * hs;
        O[a] = P[a]; O[a + 1] = P[a + 1]; O[a + 2] = P[a + 2];
        P[a] += V[a] * hs; P[a + 1] += V[a + 1] * hs; P[a + 2] += V[a + 2] * hs;
      }
      // Arriving, a light hand guides the cloth towards the drape (it fades out as it comes to rest).
      if (guide > 0) {
        for (let q = 0; q < COUNT; q++) {
          const a = q * 3;
          P[a] += (TGT[a] - P[a]) * guide;
          P[a + 1] += (TGT[a + 1] - P[a + 1]) * guide;
          P[a + 2] += (TGT[a + 2] - P[a + 2]) * guide;
        }
      }
      const f = (sub + 1) / SUB;
      for (let c = 0; c < 4; c++) {
        const a = CORNER[c] * 3;
        for (let d = 0; d < 3; d++) P[a + d] = pinFrom[c * 3 + d] + (pin[c * 3 + d] - pinFrom[c * 3 + d]) * f;
      }
      for (let c = 0; c < NC; c++) {
        const ia = CA[c], ib = CB[c];
        const wa = Wt[ia], wb = Wt[ib];
        const w = wa + wb;
        if (!w) continue;
        const a = ia * 3, b = ib * 3;
        const dx = P[b] - P[a], dy = P[b + 1] - P[a + 1], dz = P[b + 2] - P[a + 2];
        const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (len < 1e-6) continue;
        const lam = (len - REST[c]) / (w + AT[c]) / len;
        P[a] += dx * lam * wa; P[a + 1] += dy * lam * wa; P[a + 2] += dz * lam * wa;
        P[b] -= dx * lam * wb; P[b + 1] -= dy * lam * wb; P[b + 2] -= dz * lam * wb;
      }
      // The long-range attachments: one-sided (they only ever hold the cloth up and in) and compliant.
      for (let q = 0; q < COUNT; q++) {
        if (!Wt[q]) continue;
        const a = q * 3;
        for (let c = 0; c < 4; c++) {
          const o3 = c * 3;
          const dx = P[a] - anchor[o3], dy = P[a + 1] - anchor[o3 + 1], dz = P[a + 2] - anchor[o3 + 2];
          const dd = dx * dx + dy * dy + dz * dz, m = MAXD[q * 4 + c] + GIVE[q * 4 + c];
          if (dd > m * m) {
            const l = Math.sqrt(dd);
            const f2 = 1 - lra * (1 - m / l);
            P[a] = anchor[o3] + dx * f2; P[a + 1] = anchor[o3 + 1] + dy * f2; P[a + 2] = anchor[o3 + 2] + dz * f2;
          }
        }
      }
      for (let q = 0; q < COUNT; q++) {
        if (!Wt[q]) continue; // the corners are the posts'
        const a = q * 3;
        if (P[a + 2] < floor) {
          P[a + 2] = floor;
          P[a] -= (P[a] - O[a]) * grip;
          P[a + 1] -= (P[a + 1] - O[a + 1]) * grip;
        }
      }
      for (let q = 0; q < COUNT; q++) {
        if (!Wt[q]) continue;
        const a = q * 3;
        V[a] = ((P[a] - O[a]) / hs) * damp;
        V[a + 1] = ((P[a + 1] - O[a + 1]) / hs) * damp;
        V[a + 2] = ((P[a + 2] - O[a + 2]) / hs) * damp;
        if (V[a + 2] < 0 && P[a + 2] > TGT[a + 2] + 0.05 * s) V[a + 2] *= drag;
        if (sub === SUB - 1) {
          const v2 = V[a] * V[a] + V[a + 1] * V[a + 1] + V[a + 2] * V[a + 2];
          if (v2 > fast) fast = v2;
        }
      }
    }
    energy = Math.sqrt(fast) / s;
  };

  // ---- Forces: the draught, the pointer's wake, a press ----
  const rand = rng(1161);
  let clock = 0;
  let next = 1.6;
  // A swell travels: it rises, crosses part of the cloth and falls, so the light moves across the wool.
  type Swell = { at: number; x: number; y: number; dx: number; dy: number };
  const swells: Swell[] = [];
  const SWELL = 4.6;
  const WAKE = 0.32; // s: how long a pointer sample keeps pushing
  const trail: { x: number; y: number; v: number; at: number }[] = [];
  const pressAt = { x: 0, y: 0, on: false, k: 0, from: 0, at: 0 };
  // the house ease, cubic-bezier(.14, .875, .33, .915)
  const EASE = (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const cx = 0.42, bx = 3 * (0.33 - 0.14) - cx, ax = 1 - cx - bx;
    const cy = 2.625, by = 3 * (0.915 - 0.875) - cy, ay = 1 - cy - by;
    let u = x;
    for (let i = 0; i < 8; i++) {
      const f = ((ax * u + bx) * u + cx) * u - x;
      const d = (3 * ax * u + 2 * bx) * u + cx;
      if (Math.abs(f) < 1e-6 || !d) break;
      u -= f / d;
    }
    return ((ay * u + by) * u + cy) * u;
  };
  // The draught gives way to the visitor's own air: while the pointer moves over the cloth (and for
  // 2.5 s after) no swell begins, and one already crossing eases out over 0.6 s.
  let handAt = -1e9, give = 1, giveAt = 0;
  const forces = (dt: number) => {
    clock += dt;
    F.fill(0);
    SW.fill(0);
    let on = false;
    // (by the clock, not by steps: asleep, the cloth steps only now and then)
    const yieldNow = clock - handAt < 2.5;
    give = Math.max(0, Math.min(1, give + ((yieldNow ? -1 : 1) * (clock - giveAt)) / 0.6));
    giveAt = clock;
    if (api.breathe) {
      // Swells begin only while the cloth breathes; none is owed for the time it did not.
      if (next < clock - SWELL) next = clock + 1.2;
      if (give < 1 && next < clock + 0.5) next = clock + 0.5;
      while (clock >= next) {
        const ang = rand() * Math.PI * 2;
        const cx = mid[0] - Math.cos(ang) * restW * 0.22, cy = mid[1] - Math.sin(ang) * restH * 0.22;
        swells.push({ at: next, x: cx, y: cy, dx: Math.cos(ang) * restW * 0.44, dy: Math.sin(ang) * restH * 0.44 });
        next += 7 * (0.8 + rand() * 0.4);
      }
      const r2 = Math.pow(restW * 0.3, 2);
      for (let i = swells.length - 1; i >= 0; i--) {
        const sw = swells[i];
        const tt = (clock - sw.at) / SWELL;
        if (tt >= 1) { swells.splice(i, 1); continue; }
        const e = (0.5 - 0.5 * Math.cos(tt * Math.PI * 2)) * give;
        const amp = M.draught * s * e;
        const sx = sw.x + sw.dx * tt, sy = sw.y + sw.dy * tt;
        on = true;
        for (let q = 0; q < COUNT; q++) {
          const dx = P[q * 3] - sx, dy = P[q * 3 + 1] - sy;
          const gss = Math.exp(-(dx * dx + dy * dy) / r2);
          F[q] += amp * gss;
          SW[q] = Math.min(1, SW[q] + e * gss);
        }
      }
    }
    // The wake: each recent pointer sample lifts the cloth under it, fading over WAKE. The strongest
    // sample under each particle wins (not their sum), so a long stroke leaves a trail of the same
    // height as a short one, and nothing stays to draw with.
    if (trail.length) {
      const r2 = Math.pow(restW * M.airR, 2);
      WK.fill(0);
      for (let i = trail.length - 1; i >= 0; i--) {
        const p = trail[i];
        const age = clock - p.at;
        if (age > WAKE) { trail.splice(i, 1); continue; }
        const amp = M.air * s * Math.min(1, p.v / (1800 * s)) * (1 - age / WAKE);
        for (let q = 0; q < COUNT; q++) {
          const dx = P[q * 3] - p.x, dy = P[q * 3 + 1] - p.y;
          const d2 = (dx * dx + dy * dy) / r2;
          if (d2 < 10) WK[q] = Math.max(WK[q], amp * Math.exp(-d2) * (1 - smooth(6, 10, d2)));
        }
        on = true;
      }
      // The wake moves the light as a swell does (it eases the drape and the folds the light sees along
      // its trail), and fades with the trail.
      const wl = M.wakeLight / (M.air * s);
      for (let q = 0; q < COUNT; q++) { F[q] += WK[q]; SW[q] = Math.min(1, SW[q] + WK[q] * wl); }
    }
    if (wakeOn || trail.length) {
      const fade = Math.exp(-dt / 0.6), full = 1 / (0.35 * M.air * s);
      let any = false;
      for (let q = 0; q < COUNT; q++) {
        const w = Math.max(WM[q] * fade, trail.length ? Math.min(1, WK[q] * full) : 0);
        WM[q] = w * smooth(0, 0.015, w);
        if (w >= 1e-3) any = true;
      }
      wakeOn = any;
    }
    // A press sinks one broad, soft dent under the pointer (in over 110 ms), and lets it rise again when
    // let go (over 480 ms), on the house ease.
    const target = pressAt.on ? 1 : 0;
    const dur = pressAt.on ? 0.11 : 0.48;
    pressAt.at += dt;
    pressAt.k = pressAt.from + (target - pressAt.from) * EASE(Math.min(1, pressAt.at / dur));
    PD.fill(0);
    if (pressAt.k > 0.002) {
      const r2 = Math.pow(restW * M.dentR, 2);
      const depth = M.dent * s * pressAt.k;
      for (let q = 0; q < COUNT; q++) {
        const dx = HELD[q * 3] - pressAt.x, dy = HELD[q * 3 + 1] - pressAt.y;
        const d2 = (dx * dx + dy * dy) / r2;
        if (d2 < 9) PD[q] = depth * Math.exp(-d2);
      }
      on = true;
    }
    return on;
  };

  // ---- Drawing ----
  const zs = new Float32Array(COUNT), zt = new Float32Array(COUNT), dv = new Float32Array(COUNT);
  // A grid's normals from its positions (x, y) and the heights the light sees.
  const cross = (src: Float32Array, zh: Float32Array, out: Float32Array) => {
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const q = j * S + i;
      const li = i > 0 ? q - 1 : q, ri = i < N ? q + 1 : q, ui = j > 0 ? q - S : q, di = j < N ? q + S : q;
      const ax = src[ri * 3] - src[li * 3], ay = src[ri * 3 + 1] - src[li * 3 + 1], az = zh[ri] - zh[li];
      const bx = src[di * 3] - src[ui * 3], by = src[di * 3 + 1] - src[ui * 3 + 1], bz = zh[di] - zh[ui];
      out[q * 3] = ay * bz - az * by;
      out[q * 3 + 1] = az * bx - ax * bz;
      out[q * 3 + 2] = ax * by - ay * bx;
    }
  };
  const NREST = new Float32Array(COUNT * 3), DVREST = new Float32Array(COUNT);
  let restReady = false;
  // (a lit post: the light sees what the pull moves, against the cloth at rest, deeper still, as it sees
  // the wake, so whichever post is lit, the cloth visibly answers it)
  const normals = (pulled = 0) => {
    const pullK = M.dyn * LOOK.pullDyn * pulled;
    for (let q = 0; q < COUNT; q++) zs[q] = P[q * 3 + 2];
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const q = j * S + i;
      zt[q] = (zs[q] * 4 + zs[i > 0 ? q - 1 : q] + zs[i < N ? q + 1 : q] + zs[j > 0 ? q - S : q] + zs[j < N ? q + S : q]) / 8;
    }
    zs.set(zt);
    // The light sees the resting drape deeper than it is (relief), so the belly models; what moves on it
    // (a swell, the wake, a press, a pull) it sees a little deeper than true (dyn). A passing swell also
    // eases the drape the light sees where it lifts the cloth, so each swell moves the light across.
    // What moves is seen as broad swellings: the solver's movement against the drape is smoothed twice
    // more over the cells (so a tense diagonal between two posts never reads as a crease). (A press is
    // also seen as the dent it asks for, worked out per px in the cloth's shader, so it is round.)
    const top = POST * s;
    const relief = 1 + (M.relief - 1) * smooth(0.4, 1, api.arrival);
    for (let q = 0; q < COUNT; q++) dv[q] = zs[q] - TGT[q * 3 + 2];
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
        const q = j * S + i;
        zt[q] = (dv[q] * 4 + dv[i > 0 ? q - 1 : q] + dv[i < N ? q + 1 : q] + dv[j > 0 ? q - S : q] + dv[j < N ? q + S : q]) / 8;
      }
      dv.set(zt);
    }
    for (let q = 0; q < COUNT; q++) {
      const base = TGT[q * 3 + 2] + (top - TGT[q * 3 + 2]) * M.swellLight * 0.35 * SW[q];
      zt[q] = base * relief + dv[q] * M.dyn + (dv[q] - DVREST[q]) * pullK;
    }
    const cell = (restW / N + restH / N) / 2;
    cross(P, zt, NRM);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const q = j * S + i;
      const li = i > 0 ? q - 1 : q, ri = i < N ? q + 1 : q, ui = j > 0 ? q - S : q, di = j < N ? q + S : q;
      // Valleys hold shade (the cloth around stands higher), and so does cloth close to the paper.
      const v = ((zs[li] + zs[ri] + zs[ui] + zs[di]) * 0.25 - zs[q]) / cell;
      AO[q] = (v > 0 ? Math.min(0.16, v * 1.2) : 0) + 0.04 * Math.exp(-zs[q] / (4 * s));
    }
    // Under the wake (and while what it lifted settles), the light's shade side gives only a share of
    // what its lit side gains: the air lifts the cloth into the light and never leaves a dark smudge.
    if (restReady && wakeOn) {
      const kx = -Math.SQRT1_2, ky = -Math.SQRT1_2;
      for (let q = 0; q < COUNT; q++) {
        const w = WM[q];
        if (w <= 0) continue;
        const a = q * 3;
        const l = Math.hypot(NRM[a], NRM[a + 1], NRM[a + 2]) || 1;
        const nx = NRM[a] / l, ny = NRM[a + 1] / l, nz = NRM[a + 2] / l;
        // only the part of the turn away from the key gives way (so nothing jumps where the turn changes side)
        const along = (nx - NREST[a]) * kx + (ny - NREST[a + 1]) * ky;
        if (along >= 0) continue;
        const k = (M.wakeShade - 1) * w * along * smooth(0, .11, -along);
        NRM[a] = nx + k * kx; NRM[a + 1] = ny + k * ky; NRM[a + 2] = nz;
      }
    }
  };
  // The normals of the cloth at rest, held and calm: what the wake's light is measured against. First
  // from the held drape the light sees; then, once the cloth has settled, from the cloth itself.
  const keepRest = (src: Float32Array) => {
    for (let q = 0; q < COUNT; q++) {
      const a = q * 3;
      const l = Math.hypot(src[a], src[a + 1], src[a + 2]) || 1;
      NREST[a] = src[a] / l; NREST[a + 1] = src[a + 1] / l; NREST[a + 2] = src[a + 2] / l;
    }
    restReady = true;
  };
  let restEnergy = Infinity;
  const heldRest = () => {
    for (let q = 0; q < COUNT; q++) zt[q] = HELD[q * 3 + 2] * M.relief;
    cross(HELD, zt, NREST);
    keepRest(NREST);
    DVREST.fill(0);
    restEnergy = Infinity;
  };
  // Where a hair stands: from the edge particles, interpolated.
  const edgeAt = (e: number, tt: number, out: number[]) => {
    // e 0: north row (j 0, along i); 1: west column (i 0, along j); 2: east column (i N, along j)
    const f = tt * N, i0 = Math.min(N - 1, Math.floor(f)), fr = f - i0;
    const idx = (n: number) => (e === 0 ? n : e === 1 ? n * S : n * S + N);
    const inner = (n: number) => (e === 0 ? n + S : e === 1 ? n * S + 1 : n * S + N - 1);
    const a = idx(i0) * 3, b = idx(i0 + 1) * 3, ia = inner(i0) * 3, ib = inner(i0 + 1) * 3;
    for (let d = 0; d < 3; d++) {
      out[d] = P[a + d] + (P[b + d] - P[a + d]) * fr;
      out[3 + d] = P[b + d] - P[a + d];
      out[6 + d] = (P[ia + d] + (P[ib + d] - P[ia + d]) * fr) - out[d];
    }
  };
  const eb = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  const placeHairs = () => {
    let v = 0;
    for (const h of hairs) {
      edgeAt(h.edge, h.t, eb);
      const il = Math.hypot(eb[6], eb[7]) || 1;
      const ix = eb[6] / il, iy = eb[7] / il; // inward, in the paper's plane
      const ox = -ix, oy = -iy;
      let x = eb[0] + h.inset * s * ix, y = eb[1] + h.inset * s * iy, z = eb[2] + 0.3 * s;
      if (h.edge === 0) {
        const arc = 4 * h.t * (1 - h.t);
        y += clothU.uEdgeTravel.value[2] * arc;
        z += clothU.uEdgeTravel.value[3] * arc;
      }
      let ang = h.ang;
      const segL = (h.len * s + h.inset * s) / h.seg;
      const w = (h.w * s) / 2;
      const nx = ox * 0.35, ny = oy * 0.35, nz = 0.94;
      for (let q = 0; q <= h.seg; q++) {
        const ca2 = Math.cos(ang), sa = Math.sin(ang);
        const dx = ox * ca2 - oy * sa, dy = ox * sa + oy * ca2;
        const px = -dy * w, py = dx * w;
        const k = v + q * 2;
        HP[k * 3] = x + px; HP[k * 3 + 1] = y + py; HP[k * 3 + 2] = z;
        HP[k * 3 + 3] = x - px; HP[k * 3 + 4] = y - py; HP[k * 3 + 5] = z;
        HN[k * 3] = HN[k * 3 + 3] = nx; HN[k * 3 + 1] = HN[k * 3 + 4] = ny; HN[k * 3 + 2] = HN[k * 3 + 5] = nz;
        HA[k] = HA[k + 1] = h.a * (1 - q / (h.seg + 1)) * (q === h.seg ? 0 : 1);
        x += dx * segL; y += dy * segL;
        z = Math.max(THICK * s * 0.5, z - segL * 0.2);
        ang += h.curl / h.seg;
      }
      v += (h.seg + 1) * 2;
    }
    fibreGeo.attributes.position.needsUpdate = true;
    fibreGeo.attributes.normal.needsUpdate = true;
    fibreGeo.attributes.alpha.needsUpdate = true;
  };
  let cpuDraw = 0;
  const timing = { solve: 0, cpuDraw: 0 };
  const draw = () => {
    if (lost || !rtA || !rtB) return;
    const tc = performance.now();
    clothU.uTension.value.set(api.lift);
    clothU.uTakeUp.value = api.takeUp;
    clothU.uLamp.value = api.lamp;
    let most = 0;
    for (let c = 0; c < 4; c++) most = Math.max(most, api.lift[c]);
    for (let c = 0; c < 4; c++) {
      const lit = api.lift[c];
      clothU.uFan.value[c] = 1 + LOOK.fanLit * lit - LOOK.fanRelax * Math.max(0, most - lit);
    }
    clothU.uLive.value = most > 0.01;
    clothU.uHeld.value = smooth(0.55, 1, api.arrival);
    // The lower selvedge straightens under load. The north cut leaves a
    // shallower crown between its pins. Both follow the actual, moving cloth.
    const take = .5 * smooth(0, 1, api.takeUp) * clothU.uHeld.value;
    for (let d = 1; d <= 2; d++) {
      clothU.uEdgeTravel.value[d - 1] = take * .88 * (P[hemL + d] + P[hemR + d] - P[hemC0 + d] - P[hemC1 + d]);
      clothU.uEdgeTravel.value[d + 1] = take * .72 * (P[d] + P[topR + d] - P[topC0 + d] - P[topC1 + d]);
    }
    clothU.uPress.value = [pressAt.x, pressAt.y, restW * M.dentR, pressAt.k > 0.002 ? M.dent * s * pressAt.k * M.pressLight : 0];
    normals(most);
    // (taken at the calmest moment yet, so it is there soon after the arrival and only gets truer)
    if (api.arrival >= 1 && most === 0 && !swells.length && !trail.length && !wakeOn && pressAt.k <= 0.002 && energy < Math.min(0.3, restEnergy * 0.5)) {
      keepRest(NRM);
      DVREST.set(dv);
      restEnergy = energy;
    }
    const halo = dpr >= 2;
    if (halo) placeHairs();
    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.normal.needsUpdate = true;
    geometry.attributes.ao.needsUpdate = true;
    geometry.attributes.sw.needsUpdate = true;
    cpuDraw = performance.now() - tc;
    gl.clearColor(0, 0, 0, 0);
    renderer.render({ scene: shadowMesh, target: rtA, clear: true });
    blurU.tMap.value = rtA.texture;
    blurU.uStep.value = [1 / rtA.width, 0];
    renderer.render({ scene: blur, target: rtB, clear: true });
    blurU.tMap.value = rtB.texture;
    blurU.uStep.value = [0, 1 / rtB.height];
    renderer.render({ scene: blur, target: rtA, clear: true });
    shadeU.tMap.value = rtA.texture;
    renderer.render({ scene: shade, clear: true });
    renderer.render({ scene: cloth, clear: false });
    if (halo) renderer.render({ scene: fibres, clear: false });
  };

  // ---- Laying ----
  let plan = 0;
  const lay = (state: 'held' | 'slack') => {
    api.arrival = state === 'held' ? 1 : 0;
    api.lift.fill(0);
    measuredAt = -1;
    measure(api.arrival);
    setPins();
    P.set(TGT);
    for (let c = 0; c < 4; c++) for (let d = 0; d < 3; d++) P[CORNER[c] * 3 + d] = pin[c * 3 + d];
    V.fill(0);
    swells.length = 0;
    trail.length = 0;
    WM.fill(0); wakeOn = false;
    restEnergy = Infinity;
    pressAt.on = false; pressAt.k = 0; pressAt.from = 0;
    guide = state === 'held' ? 0 : 0.05;
    plan = state === 'held' ? 240 : 120;
  };
  const prepare = (n: number) => {
    const was = api.breathe;
    api.breathe = false;
    while (n-- > 0 && plan > 0) {
      F.fill(0);
      step();
      plan--;
    }
    api.breathe = was;
    return plan <= 0;
  };

  let calmFor = 0, acc = 0;
  const api: Cloth = {
    canvas,
    stage,
    lay,
    prepare,
    arrival: 1, takeUp: 0, lamp: 1,
    imprint(matrix) {
      if (inkMap.image === matrix) return;
      inkMap.image = matrix;
      inkMap.needsUpdate = true;
      draw();
    },
    lift: new Float32Array(4),
    breathe: true,
    air(x, y, vx, vy) {
      handAt = clock;
      trail.push({ x, y, v: Math.hypot(vx, vy), at: clock });
      if (trail.length > 32) trail.shift();
    },
    press(x, y, on) {
      handAt = clock;
      if (on !== pressAt.on) { pressAt.from = pressAt.k; pressAt.at = 0; }
      if (on && !pressAt.on) { pressAt.x = x; pressAt.y = y; }
      if (on) {
        // A pressed drag carries the dent along, softly.
        pressAt.x += (x - pressAt.x) * 0.35;
        pressAt.y += (y - pressAt.y) * 0.35;
      }
      pressAt.on = on;
    },
    frame(dt) {
      if (lost) return false;
      dt = Math.min(dt, 0.1);
      acc = Math.min(acc + dt, 3 * H);
      let pushed = false;
      // The guide fades as the cloth comes to rest: gone by the end of the arrival.
      guide = api.arrival < 1 ? 0.05 * (1 - smooth(0.7, 1, api.arrival)) : 0;
      setPins();
      let moved = api.arrival < 1;
      for (let c = 0; c < 4; c++) {
        const a = CORNER[c] * 3;
        if (Math.abs(P[a] - pin[c * 3]) + Math.abs(P[a + 1] - pin[c * 3 + 1]) + Math.abs(P[a + 2] - pin[c * 3 + 2]) > 1e-3) moved = true;
      }
      const due = trail.length > 0 || pressAt.on || pressAt.k > 0.002 || (api.breathe && ((swells.length > 0 && give > 0) || clock + dt >= next));
      if (calmFor > 0.5 && !moved && !due) {
        clock += dt;
        acc = 0;
        return false;
      }
      const t0 = performance.now();
      while (acc >= H) {
        pushed = forces(H) || pushed;
        step();
        acc -= H;
      }
      // Calm: nothing pushing, the posts still, and the fastest particle under 0.1 px/s.
      const busy = moved || pushed || energy > 0.1;
      calmFor = busy ? 0 : calmFor + dt;
      if (calmFor > 0.5) { WM.fill(0); wakeOn = false; return false; }
      const t1 = performance.now();
      draw();
      timing.solve = t1 - t0;
      timing.cpuDraw = cpuDraw;
      return true;
    },
    draw,
    points(out) {
      setPins();
      for (let c = 0; c < 4; c++) {
        const k = D / (D - pin[c * 3 + 2]);
        out[c * 2] = mid[0] + (pin[c * 3] - mid[0]) * k;
        out[c * 2 + 1] = mid[1] + (pin[c * 3 + 1] - mid[1]) * k;
      }
    },
    destroy() {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    },
  };
  if (__LAB__) {
    // The lab reads the solver: heights, the fastest particle, timings, the bake.
    (api as unknown as { lab: unknown }).lab = {
      P, HELD, TGT, V, N, S, get s() { return s; }, get energy() { return energy; }, get bakeMs() { return bakeMs; },
      timing, get calmFor() { return calmFor; }, get clock() { return clock; }, get give() { return give; }, get next() { return next; }, swells, drawW: () => drawW, pin, M,
    };
  }
  return api;
}
