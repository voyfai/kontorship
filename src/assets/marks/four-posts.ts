// The line weights are shared with the separate interface alphabet.
export const opticalCuts = {
  12: { stroke: 2.25, face: 7.0, gap: 3.6 },
  16: { stroke: 1.75, face: 6.5, gap: 3.0 },
  24: { stroke: 1.5, face: 5.9, gap: 2.4 },
  32: { stroke: 1.3125, face: 5.6, gap: 2.2 },
} as const;

export type OpticalSize = keyof typeof opticalCuts;
export const fourPostStates = [
  'held', 'member', 'thread', 'moving', 'seat', 'applicant', 'handoff', 'letter', 'waiting',
] as const;
export type FourPostState = (typeof fourPostStates)[number];

type Point = readonly [number, number];
type Contour = readonly Point[];

// Four impressions of one square, each sheared towards the middle at 45 degrees.
const corner: Contour = [[2, 2], [10, 2], [10, 6], [6, 10], [2, 10]];
const held = [0, 1, 2, 3].map(index => corner.map(([x, y]): Point => [
  index % 2 ? 24 - x : x,
  index > 1 ? 24 - y : y,
]));

// Reverse the inner contours to leave open windows in the seat.
const impressions: Record<Exclude<FourPostState, 'thread'>, readonly Contour[]> = {
  held,
  member: [
    [[4, 3], [21, 3], [21, 11], [11, 21], [4, 21]],
  ],
  moving: [
    [[2, 16], [5, 16], [10, 11], [13, 11], [13, 15], [7, 21], [2, 21]],
    [[16, 2], [23, 2], [23, 7], [20, 10], [16, 10]],
  ],
  seat: [
    [[2, 2], [22, 2], [22, 16], [16, 22], [2, 22]],
    [[8, 8], [8, 16], [14, 16], [16, 14], [16, 8]],
  ],
  applicant: [
    [[10, 3], [22, 3], [22, 17], [18, 21], [10, 21], [10, 16], [17, 16], [17, 8], [10, 8]],
    [[1, 9], [8, 9], [8, 13], [5, 16], [1, 16]],
  ],
  handoff: [
    [[2, 3], [14, 3], [14, 7], [10, 11], [7, 11], [7, 16], [2, 16]],
    [[22, 21], [10, 21], [10, 17], [14, 13], [17, 13], [17, 8], [22, 8]],
  ],
  letter: [
    [[1, 4], [23, 4], [14, 13], [10, 13]],
    [[1, 9], [9, 17], [15, 17], [23, 9], [23, 21], [1, 21]],
  ],
  waiting: [
    [[3, 3], [10, 3], [10, 15], [6, 19], [3, 19]],
    [[14, 5], [21, 5], [21, 17], [17, 21], [14, 21]],
  ],
};

// Two ports joined by a single sailing line. Widen the neck at the smallest cut.
function routeImpression(size: OpticalSize) {
  const radius = size === 12 ? 2.8 : 2.3;
  const halfLine = size === 12 ? 1.1 : .86;
  const neck = Math.sqrt(radius * radius - halfLine * halfLine);
  const from = 3.5 + neck, to = 20.5 - neck;
  return `M${from} ${16 - halfLine}C10 ${16 - halfLine} 11 ${8 - halfLine} ${to} ${8 - halfLine}` +
    `A${radius} ${radius} 0 1 1 ${to} ${8 + halfLine}` +
    `C12 ${8 + halfLine} 11 ${16 + halfLine} ${from} ${16 + halfLine}` +
    `A${radius} ${radius} 0 1 1 ${from} ${16 - halfLine}Z`;
}

export function drawFourPosts(state: FourPostState, size: OpticalSize) {
  if (state === 'thread') return { lines: '', posts: routeImpression(size), quieterPosts: '', stroke: opticalCuts[size].stroke };
  // Fit each straight face to a whole display pixel in the requested optical cut.
  const grid = 24 / size;
  const fit = (position: number) => position <= 12
    ? Math.round(position / grid) * grid
    : 24 - Math.round((24 - position) / grid) * grid;
  const posts = impressions[state].map(contour =>
    `M${contour.map(([x, y]) => `${fit(x)} ${fit(y)}`).join('L')}Z`,
  ).join('');
  return { lines: '', posts, quieterPosts: '', stroke: opticalCuts[size].stroke };
}
