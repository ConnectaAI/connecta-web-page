export type Point = [number, number];

const unit = (from: Point, to: Point): [number, number, number] => {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  return [(to[0] - from[0]) / length, (to[1] - from[1]) / length, length];
};

// Path through the points with circular corners; `radii` gives one radius per point.
export function roundedPath(points: Point[], radii: number[]): string {
  let d = `M${points[0]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [ax, ay, a] = unit(points[i], points[i - 1]);
    const [bx, by, b] = unit(points[i], points[i + 1]);
    const cut = Math.min(radii[i], a / 2, b / 2);
    const cos = ax * bx + ay * by;
    const turn = ay * bx - ax * by;
    d += `L${x + ax * cut},${y + ay * cut}`;
    if (cut && turn) {
      const radius = cut * Math.sqrt(Math.max(0, 1 - cos) / Math.max(1e-6, 1 + cos));
      d += `A${radius} ${radius} 0 0 ${turn > 0 ? 1 : 0} ${x + bx * cut},${y + by * cut}`;
    } else d += `L${x},${y}`;
  }
  return `${d}L${points[points.length - 1]}`;
}

export function samplePath(d: string, count: number): Point[] {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', d);
  const length = path.getTotalLength();
  return Array.from({ length: count }, (_, i) => {
    const { x, y } = path.getPointAtLength((length * i) / (count - 1));
    return [x, y];
  });
}

export const linePath = (points: Point[]) =>
  'M' + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
