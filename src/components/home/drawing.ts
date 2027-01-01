import { roundedPath, type Point } from './geometry';

interface Figure {
  points: Point[];
  radii: number[];
  key: number[]; // x, y, width, height
}

// One stroke per service on a floor at y = 0, x from 0 to 100, heights going up.
const FIGURES: Figure[] = [
  {
    points: [[0, 0], [0, 86], [100, 86], [100, 68], [0, 68], [100, 68], [100, 0]],
    radii: [0, 9, 9, 0, 0, 0, 0],
    key: [12, 16, 36, 13],
  },
  {
    points: [[36, 0], [22, 16], [6, 16], [6, 84], [94, 84], [94, 16], [46, 16], [36, 0]],
    radii: [2, 2, 12, 14, 14, 14, 2, 2],
    key: [24, 44, 52, 12],
  },
  {
    points: [
      [2, 0], [2, 26], [21, 26], [21, 0], [27, 0], [27, 44], [46, 44], [46, 0],
      [52, 0], [52, 62], [71, 62], [71, 0], [77, 0], [77, 88], [96, 88], [96, 0],
    ],
    radii: [0, 8, 8, 0, 0, 8, 8, 0, 0, 8, 8, 0, 0, 8, 8, 0],
    key: [81.5, 12, 10, 66],
  },
  {
    points: [[60, 0], [24, 0], [24, 96], [76, 96], [76, 0], [60, 0]],
    radii: [0, 12, 12, 12, 12, 0],
    key: [37, 9, 26, 8],
  },
];

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const mix = (a: number[], b: number[], t: number) => a.map((value, i) => value + (b[i] - value) * t);

// How far `t` has gone between two moments, easing in and out.
function phase(t: number, start: number, end: number) {
  const p = clamp((t - start) / (end - start));
  return p * p * (3 - 2 * p);
}

// Scrolling draws each service with the cord: the last figure runs out, the key becomes
// the tip that draws the next one, and then it settles in its place.
export function mountDrawing(section: HTMLElement, onActive: (index: number) => void) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  // Same query as the stacked layout in Home.css.
  const stacked = matchMedia('(orientation: portrait)');
  const stage = section.querySelector<HTMLElement>('.stage')!;
  const list = section.querySelector('ul')!;
  const [cord, line] = section.querySelectorAll('path');
  const key = section.querySelector('rect')!;
  const count = FIGURES.length;
  let shapes: { d: string; start: { x: number; y: number }; box: number[] }[] = [];
  let tip = 0;

  function layout() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    // The observer also fires with no size while the page is being left.
    if (!w) return;
    const small = stacked.matches;
    const floor = Math.round(h - (small ? 46 : h <= 480 ? 24 : h * 0.085));
    const scale = small
      ? Math.min((w - 70) / 100, h * 0.0036, (floor - list.offsetTop - list.offsetHeight - 16) / 96)
      : Math.min(w * 0.0037, h * 0.0072, (floor - 60) / 96);
    const left = small ? (w - 100 * scale) / 2 : w * 0.94 - 100 * scale;
    // Whole pixels above and below the floor, where the figure overlaps the cord.
    const stroke = 2 * Math.round(Math.max(small ? 7 : 9, w * 0.0085) / 2);
    tip = stroke * 1.5;
    [cord, line].forEach((path) => path.setAttribute('stroke-width', String(stroke)));
    cord.setAttribute('d', `M-40,${floor}H${w + 40}`);
    shapes = FIGURES.map(({ points, radii, key: [x, y, width, height] }) => ({
      d: roundedPath(
        points.map(([px, py]): Point => [left + px * scale, floor - py * scale]),
        radii.map((r) => r * scale),
      ),
      start: { x: left + points[0][0] * scale, y: floor },
      box: [left + x * scale, floor - (y + height) * scale, width * scale, height * scale],
    }));
    paint();
  }

  // The first figure starts while the section is still coming in.
  const lead = () => stage.offsetHeight * 0.4;
  const travel = () => section.offsetHeight - stage.offsetHeight + lead();

  function paint() {
    // A queued scroll can fire after navigation detaches the section.
    const distance = travel();
    if (!shapes.length || distance <= 0) return;
    const progress = clamp((lead() - section.getBoundingClientRect().top) / distance) * count;
    const index = Math.min(count - 1, Math.floor(progress));
    const t = still.matches ? 1 : progress - index;
    onActive(index);

    const leaving = index > 0 && t < 0.2;
    line.setAttribute('d', shapes[leaving ? index - 1 : index].d);
    const length = line.getTotalLength();
    const drawn = phase(t, 0.2, 0.68);
    line.setAttribute('stroke-dasharray', String(length));
    line.setAttribute('stroke-dashoffset', String(length * (leaving ? -phase(t, 0, 0.2) : 1 - drawn)));

    const { x, y } = leaving ? shapes[index].start : line.getPointAtLength(length * drawn);
    const ball = [x - tip, y - tip, tip * 2, tip * 2];
    const box = leaving
      ? mix(shapes[index - 1].box, ball, phase(t, 0, 0.2))
      : mix(ball, shapes[index].box, phase(t, 0.68, 0.78));
    ['x', 'y', 'width', 'height'].forEach((name, i) => key.setAttribute(name, String(box[i])));
    key.setAttribute('rx', String(Math.min(box[2], box[3]) / 2));
  }

  layout();
  // The list decides how much room the figures have, and its height depends on the fonts.
  void document.fonts.ready.then(layout);
  const observer = new ResizeObserver(layout);
  observer.observe(stage);
  window.addEventListener('scroll', paint, { passive: true });
  still.addEventListener('change', paint);

  return {
    // Scrolls to where the service is fully drawn.
    go(index: number) {
      const top = lead() - ((index + 0.88) / count) * travel();
      window.scrollTo({ top: window.scrollY + section.getBoundingClientRect().top - top });
    },
    destroy() {
      observer.disconnect();
      window.removeEventListener('scroll', paint);
      still.removeEventListener('change', paint);
    },
  };
}
