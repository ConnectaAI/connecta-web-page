import { linePath, roundedPath, samplePath, type Point } from './geometry';

interface Figure {
  points: Point[];
  radii: number[];
  key: number[]; // x, y, width, height
}

// One stroke per service on a floor at y = 0, x from 0 to 100, heights going up.
const FIGURES: Figure[] = [
  {
    points: [[0, 0], [100, 0], [0, 0], [0, 68], [100, 68], [100, 86], [0, 86], [0, 68], [100, 68], [100, 0]],
    radii: [0, 0, 0, 0, 0, 9, 9, 0, 0, 0],
    key: [12, 16, 36, 13],
  },
  {
    points: [[36, 0], [22, 16], [6, 16], [6, 84], [94, 84], [94, 16], [46, 16], [36, 0]],
    radii: [2, 2, 12, 14, 14, 14, 2, 2],
    key: [24, 44, 52, 12],
  },
  {
    points: [
      [2, 0], [96, 0], [2, 0], [2, 26], [21, 26], [21, 0], [27, 0], [27, 44], [46, 44], [46, 0],
      [52, 0], [52, 62], [71, 62], [71, 0], [77, 0], [77, 88], [96, 88], [96, 0],
    ],
    radii: [0, 0, 0, 8, 8, 0, 0, 8, 8, 0, 0, 8, 8, 0, 0, 8, 8, 0],
    key: [81.5, 12, 10, 66],
  },
  {
    points: [[60, 0], [24, 0], [24, 96], [76, 96], [76, 0], [60, 0]],
    radii: [0, 12, 12, 12, 12, 0],
    key: [37, 9, 26, 8],
  },
];

const ease = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// A single cord crosses the section and redraws itself as each service.
export function mountDrawing(svg: SVGSVGElement) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const line = svg.querySelector('path')!;
  const key = svg.querySelector('rect')!;
  let points: Point[] = [];
  let box: number[] = [];
  let current = 0;
  let frame = 0;

  function layout(index: number): [Point[], number[]] {
    const w = svg.clientWidth;
    const h = svg.clientHeight;
    const small = w <= 760;
    const scale = small ? Math.min(2.5, (w - 70) / 100) : Math.min(w * 0.0037, h * 0.0072);
    const x = small ? (w - 100 * scale) / 2 : w * 0.94 - 100 * scale;
    const floor = h - (small ? 46 : Math.max(54, h * 0.085));
    const { points: shape, radii, key: k } = FIGURES[index];
    line.setAttribute('stroke-width', String(small ? 7 : Math.max(9, w * 0.0085)));
    const route: Point[] = [
      [-40, floor],
      ...shape.map(([px, py]): Point => [x + px * scale, floor - py * scale]),
      [w + 40, floor],
    ];
    return [
      samplePath(roundedPath(route, [0, ...radii.map((r) => r * scale), 0]), 900),
      [x + k[0] * scale, floor - (k[1] + k[3]) * scale, k[2] * scale, k[3] * scale],
    ];
  }

  function paint(nextPoints: Point[], nextBox: number[]) {
    points = nextPoints;
    box = nextBox;
    line.setAttribute('d', linePath(points));
    ['x', 'y', 'width', 'height'].forEach((name, i) => key.setAttribute(name, String(box[i])));
    key.setAttribute('rx', String(Math.min(box[2], box[3]) / 2));
  }

  function show(index: number) {
    cancelAnimationFrame(frame);
    const changed = index !== current;
    current = index;
    const [toPoints, toBox] = layout(index);
    if (!changed || still.matches) return paint(toPoints, toBox);
    const [fromPoints, fromBox] = [points, box];
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 750));
      const e = ease(t);
      paint(
        fromPoints.map(([x, y], i) => [mix(x, toPoints[i][0], e), mix(y, toPoints[i][1], e)]),
        fromBox.map((value, i) => mix(value, toBox[i], e)),
      );
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  show(0);
  const { clientWidth, clientHeight } = svg;
  let size = `${clientWidth}x${clientHeight}`;
  const observer = new ResizeObserver(() => {
    const next = `${svg.clientWidth}x${svg.clientHeight}`;
    // It also fires with no size while the page is being left.
    if (svg.clientWidth && next !== size) {
      size = next;
      show(current);
    }
  });
  observer.observe(svg);

  return {
    show,
    destroy() {
      cancelAnimationFrame(frame);
      observer.disconnect();
    },
  };
}
