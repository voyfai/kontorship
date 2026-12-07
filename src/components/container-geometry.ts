// One drawing unit represents 25 mm. Exterior dimensions of a standard 20 ft dry container.
export const box = { length: 6058 / 25, width: 2438 / 25, height: 2591 / 25 };
type Point3 = readonly [number, number, number];
type Point2 = readonly [number, number];
export type Camera = { x: number; y: number; scale: number };
const cos30 = Math.sqrt(3) / 2;

export function project([x, y, z]: Point3): Point2 {
  return [cos30 * (x - y), (x + y) / 2 - z];
}

// Draw a detail flat on its steel panel, then project the whole panel.
function plane(origin: Point3, across: Point3, down: Point3) {
  return 'matrix(' + [...project(across), ...project(down), ...project(origin)].join(' ') + ')';
}

export const planes = {
  roof: plane([0, 0, box.height], [1, 0, 0], [0, 1, 0]),
  side: plane([0, box.width, box.height], [1, 0, 0], [0, 0, -1]),
  doors: plane([box.length, box.width, box.height], [0, -1, 0], [0, 0, -1]),
};

export function outline(vertices: Point3[]) {
  return 'M' + vertices.map(p => project(p).map(n => n.toFixed(4)).join(' ')).join(' L') + ' Z';
}

export function floorShadow(stackHeight: number) {
  const { length, width } = box;
  const x = .21 * stackHeight;
  const y = -.12 * stackHeight;
  return outline([[0, 0, 0], [x, y, 0], [length + x, y, 0], [length + x, width + y, 0],
    [length, width, 0], [0, width, 0]]);
}

// The booking looks toward its door from the same side in the bay and the member portal.
export function memberCamera({ x, y, scale }: Camera) {
  return `translate(${x}px, ${y}px) scale(${-scale}, ${scale})`;
}

export function onMemberPlate(camera: Camera, point: Point3): Point2 {
  const [x, y] = project(point);
  return [camera.x - camera.scale * x, camera.y + camera.scale * y];
}
