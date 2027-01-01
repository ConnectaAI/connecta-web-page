import wordmark from '../../brand/connecta-nombre-una-tinta-blanco.svg?raw';
import { linePath, roundedPath, samplePath, type Point } from './geometry';

const NS = 'http://www.w3.org/2000/svg';
const POINTS = 300;
const NOTES = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.26];
const WIDTH = 95.958;
const HEIGHT = 12;

interface Letter {
  d: string;
  x: number;
  width: number;
}

// The approved wordmark is a single path: split it into letters, keeping each counter with its letter.
function splitLetters(svg: SVGSVGElement): Letter[] {
  const d = wordmark.match(/ d="([^"]+)"/)![1];
  const probe = document.createElementNS(NS, 'path');
  svg.append(probe);
  const letters: Letter[] = [];
  for (const part of d.split('M').filter((s) => s.trim())) {
    probe.setAttribute('d', 'M' + part);
    const { x, width } = probe.getBBox();
    const last = letters[letters.length - 1];
    if (last && x >= last.x && x + width <= last.x + last.width) last.d += 'M' + part;
    else letters.push({ d: 'M' + part, x, width });
  }
  probe.remove();
  return letters;
}

// The name as a marimba: every letter is a key and the cord behind them vibrates when one is struck.
export function mountInstrument(svg: SVGSVGElement) {
  const hero = svg.parentElement!;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const cords = svg.querySelectorAll<SVGPathElement>('.cord-line');
  const layers = [...svg.querySelectorAll<SVGGElement>('.letters')];
  const keys = svg.querySelector<SVGGElement>('.keys-hit')!;
  const letters = splitLetters(svg);

  for (const layer of layers) {
    layer.replaceChildren(
      ...letters.map(({ d }) => {
        const path = document.createElementNS(NS, 'path');
        path.setAttribute('d', d);
        return path;
      }),
    );
  }
  keys.replaceChildren(
    ...letters.map(({ x, width }, i) => {
      const rect = document.createElementNS(NS, 'rect');
      rect.dataset.key = String(i);
      for (const [name, value] of Object.entries({ x: x - 0.9, y: -1, width: width + 1.8, height: 14 }))
        rect.setAttribute(name, String(value));
      return rect;
    }),
  );

  let points: Point[] = [];
  let normals: Point[] = [];
  const offset = new Float32Array(POINTS);
  const speed = new Float32Array(POINTS);
  let scale = 1;
  let left = 0;
  let top = 0;
  let upright = false;
  let frame = 0;

  const paint = () => {
    const d = linePath(
      points.map(([x, y], i) => [x + normals[i][0] * offset[i], y + normals[i][1] * offset[i]]),
    );
    cords.forEach((cord) => cord.setAttribute('d', d));
  };

  function resize() {
    const w = svg.clientWidth;
    const h = svg.clientHeight;
    upright = w <= 760;
    let route: Point[];
    let radius = 0;
    if (upright) {
      scale = (h - 150) / 96;
      left = w - 22;
      top = 112;
      const x = left - (HEIGHT * scale) / 2;
      route = [[x, h + 80], [x, -80]];
    } else {
      const margin = w * 0.06;
      scale = (w - 2 * margin) / WIDTH;
      left = margin;
      top = h - HEIGHT * scale - Math.max(30, h * 0.06);
      const thickness = HEIGHT * scale * 0.36;
      const y = top + (HEIGHT * scale) / 2;
      const right = w - margin - thickness / 2;
      const step = w * 0.125;
      const high = h * 0.17;
      const low = top - thickness * 1.25;
      radius = step / 2;
      route = [
        [-90, y],
        [right, y],
        [right, high],
        [right - step, high],
        [right - step, low],
        [right - 2 * step, low],
        [right - 2 * step, -90],
      ];
    }
    cords.forEach((cord) => cord.setAttribute('stroke-width', String(HEIGHT * scale * 0.36)));
    points = samplePath(roundedPath(route, route.map(() => radius)), POINTS);
    normals = points.map((_, i) => {
      const a = points[Math.max(0, i - 1)];
      const b = points[Math.min(POINTS - 1, i + 1)];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(a[1] - b[1]) / length, (b[0] - a[0]) / length];
    });
    const place = `translate(${left} ${top})${upright ? ' rotate(90)' : ''} scale(${scale})`;
    [...layers, keys].forEach((group) => group.setAttribute('transform', place));
    paint();
  }

  // A taut string: every point pulls its neighbours and returns to its place.
  function tick() {
    let energy = 0;
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 1; i < POINTS - 1; i++) {
        speed[i] += 0.42 * (offset[i - 1] + offset[i + 1] - 2 * offset[i]) - 0.0035 * offset[i];
        speed[i] *= 0.986;
      }
      for (let i = 1; i < POINTS - 1; i++) {
        offset[i] += speed[i];
        energy += Math.abs(offset[i]) + Math.abs(speed[i]);
      }
    }
    if (energy > 25) frame = requestAnimationFrame(tick);
    else {
      frame = 0;
      offset.fill(0);
      speed.fill(0);
    }
    paint();
  }

  function pluck(x: number, y: number, force: number, reach: number) {
    if (still.matches) return;
    for (let i = 2; i < POINTS - 2; i++) {
      const distance = Math.hypot(points[i][0] - x, points[i][1] - y);
      if (distance < reach) speed[i] += (force * (1 + Math.cos((Math.PI * distance) / reach))) / 2;
    }
    if (!frame) frame = requestAnimationFrame(tick);
  }

  let audio: AudioContext | undefined;
  let sounding = false;
  function play(frequency: number) {
    if (!audio) return;
    const now = audio.currentTime;
    // A wooden bar: the fundamental plus two short overtones.
    for (const [ratio, volume, length] of [[1, 0.28, 0.9], [3.93, 0.07, 0.16], [9.2, 0.02, 0.05]]) {
      const wave = audio.createOscillator();
      const gain = audio.createGain();
      wave.frequency.value = frequency * ratio;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
      wave.connect(gain).connect(audio.destination);
      wave.start(now);
      wave.stop(now + length);
    }
  }

  function strike(index: number) {
    layers[2].childNodes.forEach((node, i) => (node as SVGElement).classList.toggle('struck', i === index));
    if (!still.matches)
      layers.forEach((layer) =>
        layer.children[index].animate(
          [
            { transform: 'translateY(0)' },
            { transform: 'translateY(1.9px)', offset: 0.18 },
            { transform: 'translateY(-.5px)', offset: 0.45 },
            { transform: 'translateY(.2px)', offset: 0.7 },
            { transform: 'translateY(0)' },
          ],
          { duration: 620, easing: 'ease-out' },
        ),
      );
    const along = (letters[index].x + letters[index].width / 2) * scale;
    if (upright) pluck(left - 6 * scale, top + along, 6, 70);
    else pluck(left + along, top + 6 * scale, svg.clientWidth * 0.0065, svg.clientWidth * 0.07);
    if (sounding) play(NOTES[index]);
  }

  const onKey = (event: PointerEvent) => {
    // A finger strikes on press; scrolling past a letter must not play it.
    if (event.type === 'pointerover' && event.pointerType === 'touch') return;
    const { key } = (event.target as SVGElement).dataset;
    if (key) strike(Number(key));
  };
  let lastX = 0;
  let lastY = 0;
  const onMove = (event: PointerEvent) => {
    const box = svg.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    const dx = x - lastX;
    const dy = y - lastY;
    lastX = x;
    lastY = y;
    if (event.pointerType === 'touch' || y > top) return;
    let nearest = 0;
    let distance = Infinity;
    points.forEach(([px, py], i) => {
      const d = Math.hypot(px - x, py - y);
      if (d < distance) [distance, nearest] = [d, i];
    });
    if (distance > 60) return;
    const push = (dx * normals[nearest][0] + dy * normals[nearest][1]) * 0.3;
    pluck(x, y, Math.max(-7, Math.min(7, push)), 95);
  };

  const timers: number[] = [];
  const later = (index: number, delay: number) => timers.push(window.setTimeout(() => strike(index), delay));

  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(svg);
  keys.addEventListener('pointerover', onKey);
  keys.addEventListener('pointerdown', onKey);
  hero.addEventListener('pointermove', onMove);
  if (still.matches) strike(letters.length - 1);
  else letters.forEach((_, i) => later(i, 500 + i * 130));

  return {
    setSound(on: boolean) {
      sounding = on;
      if (!on) return;
      audio ??= new AudioContext();
      void audio.resume();
      [0, 3, 5].forEach((index, i) => later(index, i * 170));
    },
    destroy() {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(frame);
      observer.disconnect();
      keys.removeEventListener('pointerover', onKey);
      keys.removeEventListener('pointerdown', onKey);
      hero.removeEventListener('pointermove', onMove);
      void audio?.close();
    },
  };
}
