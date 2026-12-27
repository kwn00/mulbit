import { type Corners, fitCorners, fold, lightAt } from "./optics.ts";

/**
 * Glass that flows together.
 *
 * Every drop is a rounded box, known by how far a point is from its edge: below zero inside, above zero
 * outside. The outline of them all is where the smooth minimum of those distances is zero. It rounds off the
 * notch where two drops meet and draws a neck between two that are close, as surface tension does.
 *
 * How much two drops pull at each other depends on which way their edges face. Edges that face each other
 * pull the most. Edges that run the same way, as those of a small drop on top of a large one or of buttons in
 * a row, do not pull at all, or whatever overlaps would swell.
 */
export interface Drop {
  /** The left and the top edge, in px. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Corner radii in px, clockwise from the top left. */
  corners: Corners;
  /** How the corners are curved, as the exponent of a superellipse. 2 is round. @default 2 */
  curve?: number | undefined;
  /** Width of the rounded rim in px. */
  bezel: number;
}

/** Drops on their way into one box around them, or out of it: `whole` is how far they are, from 0 to 1. */
export interface Cluster {
  drops: readonly Drop[];
  whole: number;
}

export interface Field {
  readonly clusters: readonly PreparedCluster[];
  /** How far every two of them reach out for each other. */
  readonly pulls: Float32Array;
  /** The widest rim of them all. */
  readonly bezel: number;
}

/** Centre, half sizes and corners of a drop. */
interface Prepared {
  cx: number;
  cy: number;
  hx: number;
  hy: number;
  corners: Corners;
  curve: number;
  bezel: number;
}

/** Either one box, or drops on their way into it with how far they reach out for each other. */
interface PreparedCluster {
  readonly box: Prepared;
  readonly whole: number;
  readonly drops: readonly Prepared[];
  readonly pulls: Float32Array;
}

/** A rectangle in px. */
export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** [distance, nx, ny, bezel]: below zero inside, and the normal points outwards. It is shorter where drops pull at each other. */
export type Sample = [distance: number, nx: number, ny: number, bezel: number];

const prepare = ({ x, y, width, height, corners, curve = 2, bezel }: Drop): Prepared => ({
  cx: x + width / 2,
  cy: y + height / 2,
  hx: width / 2,
  hy: height / 2,
  corners: fitCorners(width, height, corners),
  curve,
  bezel,
});

/** The one drop that holds all of these, with the corners of those that lie in its corners. */
export function around(drops: readonly Drop[]): Drop {
  const left = Math.min(...drops.map((drop) => drop.x));
  const top = Math.min(...drops.map((drop) => drop.y));
  const right = Math.max(...drops.map((drop) => drop.x + drop.width));
  const bottom = Math.max(...drops.map((drop) => drop.y + drop.height));
  const corner = (which: 0 | 1 | 2 | 3, x: number, y: number) => {
    let best = 0;
    let least = Infinity;
    for (const drop of drops) {
      const far = Math.abs((which === 0 || which === 3 ? drop.x : drop.x + drop.width) - x) + Math.abs((which < 2 ? drop.y : drop.y + drop.height) - y);
      if (far < least - 0.01) [best, least] = [fitCorners(drop.width, drop.height, drop.corners)[which], far];
    }
    return best;
  };
  return {
    x: left,
    y: top,
    width: right - left,
    height: bottom - top,
    corners: [corner(0, left, top), corner(1, right, top), corner(2, right, bottom), corner(3, left, bottom)],
    curve: Math.max(...drops.map((drop) => drop.curve ?? 2)),
    bezel: Math.max(...drops.map((drop) => drop.bezel)),
  };
}

/** Drops that have parted let go of each other completely when they are this many times `spacing` away. */
const APART = 1.5;

/** How far every two of these reach out: as far as their smooth minimum needs to close a gap of `spacing` px. */
function pullsOf(boxes: readonly Prepared[], spacing: number): Float32Array {
  const { length } = boxes;
  const pulls = new Float32Array(length * length);
  if (spacing <= 0) return pulls;
  for (let i = 0; i < length; i++) {
    for (let j = i + 1; j < length; j++) {
      const a = boxes[i]!;
      const b = boxes[j]!;
      const gap = Math.hypot(Math.max(0, Math.abs(a.cx - b.cx) - a.hx - b.hx), Math.max(0, Math.abs(a.cy - b.cy) - a.hy - b.hy));
      const hold = Math.min(1, Math.max(0, (APART - gap / spacing) / (APART - 1)));
      pulls[i * length + j] = pulls[j * length + i] = 2 * spacing * hold;
    }
  }
  return pulls;
}

const NONE = new Float32Array(0);

/** Two drops with less than `spacing` px between them have a neck. */
export function createField(clusters: readonly Cluster[], spacing: number): Field {
  let bezel = 1;
  const prepared: PreparedCluster[] = [];
  for (const { drops, whole } of clusters) {
    for (const drop of drops) bezel = Math.max(bezel, drop.bezel);
    const all = drops.map(prepare);
    if (whole <= 0) for (const box of all) prepared.push({ box, whole: 1, drops: [], pulls: NONE });
    else if (drops.length) {
      const box = prepare(around(drops));
      if (whole >= 1) prepared.push({ box, whole: 1, drops: [], pulls: NONE });
      else prepared.push({ box, whole, drops: all, pulls: pullsOf(all, spacing) });
    }
  }
  return { clusters: prepared, pulls: pullsOf(prepared.map(({ box }) => box), spacing), bezel };
}

function distanceTo({ cx, cy, hx, hy, corners, curve, bezel }: Prepared, x: number, y: number, out: Sample): void {
  const dx = x - cx;
  const dy = y - cy;
  const signX = dx < 0 ? -1 : 1;
  const signY = dy < 0 ? -1 : 1;
  const radius = corners[dy < 0 ? (dx < 0 ? 0 : 1) : dx < 0 ? 3 : 2];
  const qx = dx * signX - hx + radius;
  const qy = dy * signY - hy + radius;
  out[3] = bezel;
  if (qx > 0 && qy > 0 && curve !== 2) {
    // There is no formula for the distance to a superellipse. How far it is off, by how steeply that changes, is close enough.
    const u = qx / radius;
    const v = qy / radius;
    const size = (u ** curve + v ** curve) ** (1 / curve);
    const gx = (u / size) ** (curve - 1);
    const gy = (v / size) ** (curve - 1);
    const slope = Math.sqrt(gx * gx + gy * gy);
    out[0] = ((size - 1) * radius) / slope;
    out[1] = (gx / slope) * signX;
    out[2] = (gy / slope) * signY;
  } else if (qx > 0 && qy > 0) {
    const length = Math.sqrt(qx * qx + qy * qy);
    out[0] = length - radius;
    out[1] = (qx / length) * signX;
    out[2] = (qy / length) * signY;
  } else if (qx > qy) {
    out[0] = qx - radius;
    out[1] = signX;
    out[2] = 0;
  } else {
    out[0] = qy - radius;
    out[1] = 0;
    out[2] = signY;
  }
}

/**
 * How a neck runs into its drops. At 2 the smooth minimum is a parabola, and a neck about to break is a cross.
 * Towards 1 it is more and more of a tube with a tight curve at both ends.
 */
const NECK = 1.65;

/** The smooth minimum of two samples. `out` may be one of them. */
function blend(a: Sample, b: Sample, pull: number, out: Sample): void {
  const near = a[0] <= b[0] ? a : b;
  const far = near === a ? b : a;
  // 0 where the edges run the same way, 1 where they face each other.
  const facing = (1 - (a[1] * b[1] + a[2] * b[2])) / 2;
  const reach = (pull / 2) * NECK * facing;
  const gap = far[0] - near[0];
  if (gap >= reach) {
    if (out !== near) for (let i = 0; i < 4; i++) out[i] = near[i]!;
    return;
  }
  const close = 1 - gap / reach;
  const share = close ** (NECK - 1) / 2;
  const distance = near[0] - (close * share * reach) / NECK;
  const nx = near[1] + (far[1] - near[1]) * share;
  const ny = near[2] + (far[2] - near[2]) * share;
  const bezel = near[3] + (far[3] - near[3]) * share;
  out[0] = distance;
  out[1] = nx;
  out[2] = ny;
  out[3] = bezel;
}

const outer: Sample[] = [];
const inner: Sample[] = [];
const spare: Sample = [0, 0, 0, 1];

/** The least of the smooth minimums of every two of the samples that are picked. `size` is how many there are in all. */
function meet(samples: readonly Sample[], picks: readonly number[], pulls: Float32Array, size: number, out: Sample): void {
  const count = picks.length;
  let near = samples[picks[0]!]!;
  for (let i = 1; i < count; i++) if (samples[picks[i]!]![0] < near[0]) near = samples[picks[i]!]!;
  for (let i = 0; i < 4; i++) out[i] = near[i]!;
  const least = near[0];
  for (let i = 0; i < count; i++) {
    const one = samples[picks[i]!]!;
    for (let j = i + 1; j < count; j++) {
      const pull = pulls[picks[i]! * size + picks[j]!]!;
      if (pull === 0) continue;
      const other = samples[picks[j]!]!;
      // Together they cannot get below the nearest one.
      if (Math.min(one[0], other[0]) - pull / 4 >= least || Math.abs(one[0] - other[0]) >= pull) continue;
      blend(one, other, pull, spare);
      if (spare[0] < out[0]) for (let k = 0; k < 4; k++) out[k] = spare[k]!;
    }
  }
}

const EVERY: number[][] = [];
/** All numbers below `count`. */
const every = (count: number): readonly number[] => (EVERY[count] ??= Array.from({ length: count }, (_, i) => i));

/** Where a point is, seen from the edge of all the glass. `picks` are the clusters that count there. */
export function sampleField({ clusters, pulls }: Field, x: number, y: number, out: Sample, picks: readonly number[] = every(clusters.length)): void {
  if (picks.length === 0) {
    out[0] = Infinity;
    out[1] = out[2] = 0;
    return;
  }
  for (const i of picks) {
    const { box, whole, drops, pulls: own } = clusters[i]!;
    const sample = (outer[i] ??= [0, 0, 0, 1]);
    distanceTo(box, x, y, sample);
    if (whole === 1) continue;
    // Half way between the drops and the box around them there is a waist, which gets thinner until it breaks.
    for (let j = 0; j < drops.length; j++) distanceTo(drops[j]!, x, y, (inner[j] ??= [0, 0, 0, 1]));
    meet(inner, every(drops.length), own, drops.length, spare);
    for (let k = 0; k < 4; k++) sample[k] = spare[k]! + (sample[k]! - spare[k]!) * whole;
  }
  if (picks.length === 1) for (let k = 0; k < 4; k++) out[k] = outer[picks[0]!]![k]!;
  else meet(outer, picks, pulls, clusters.length, out);
}

/** Light that a touch sends through the glass from a point, with a `level` from 0 to 1. */
export interface Glow {
  x: number;
  y: number;
  radius: number;
  level: number;
}

/** How much of it there is `far` px from its middle. */
function glowAt({ radius, level }: Glow, far: number): number {
  const out = Math.min(1, Math.max(0, (far / radius - 0.2) / 0.8));
  return level * (1 - out * out * (3 - 2 * out));
}

/** Width of the light along the edge, in px. */
const LINE = 0.85;
/** A distance changes no faster than this from one px to the next. */
const STEEPEST = 1.5;
/** Points are looked at in blocks of this many, most of which are far from any edge. */
const BLOCK = 8;

/** The clusters that can count within `far` px of the point that was sampled last. */
function picksWithin({ clusters, pulls }: Field, far: number): number[] {
  let least = Infinity;
  for (let i = 0; i < clusters.length; i++) least = Math.min(least, outer[i]![0]);
  let pull = 0;
  for (const each of pulls) pull = Math.max(pull, each);
  const limit = least + 2 * far + pull;
  return every(clusters.length).filter((i) => outer[i]![0] <= limit);
}

const trim = (value: number) => Math.round(value * 100) / 100;

export type Point = [x: number, y: number];

/** Leaves out the points along a straight line, but for the first two and the last two: a curve needs them to run into it. */
function shorten(points: readonly Point[]): Point[] {
  const { length } = points;
  const straight = points.map(([x, y], i) => {
    const [ax, ay] = points[(i + length - 1) % length]!;
    const [bx, by] = points[(i + 1) % length]!;
    return Math.abs((x - ax) * (by - y) - (y - ay) * (bx - x)) < 0.002;
  });
  return points.filter((_, i) => !(straight[(i + length - 1) % length] && straight[i] && straight[(i + 1) % length]));
}

/** Closed lines around glass, or around a hole in it. */
export type Outline = readonly (readonly Point[])[];

/**
 * The outline of the glass, measured from the top left of `area`. It is found by marching through squares of
 * `cell` px. `area` has to be a little larger than the glass on all sides.
 */
export function traceField(field: Field, area: Area, cell: number): Outline {
  const columns = Math.max(1, Math.ceil(area.width / cell));
  const rows = Math.max(1, Math.ceil(area.height / cell));
  const width = columns + 1;
  const heights = new Float32Array(width * (rows + 1));
  const sample: Sample = [0, 0, 0, 1];
  let picks: number[] | undefined;
  const value = (column: number, row: number) => {
    sampleField(field, area.x + column * cell, area.y + row * cell, sample, picks);
    return sample[0];
  };
  for (let top = 0; top <= rows; top += BLOCK) {
    for (let left = 0; left <= columns; left += BLOCK) {
      const right = Math.min(columns, left + BLOCK - 1);
      const bottom = Math.min(rows, top + BLOCK - 1);
      const middle = value((left + right) / 2, (top + bottom) / 2);
      // One more on each side: what is cut lies between two blocks as well.
      const far = (Math.hypot(right - left, bottom - top) / 2 + 1.5) * cell * STEEPEST;
      const clear = Math.abs(middle) > far;
      if (!clear) picks = picksWithin(field, far);
      for (let row = top; row <= bottom; row++)
        for (let column = left; column <= right; column++) heights[row * width + column] = clear ? middle : value(column, row);
      picks = undefined;
    }
  }
  // Each edge of the grid that the outline crosses has a number, and leads to the next one with the glass on the same side.
  const next = new Map<number, number>();
  const across = (column: number, row: number) => (row * width + column) * 2;
  const down = (column: number, row: number) => (row * width + column) * 2 + 1;
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const at = row * width + column;
      const a = heights[at]! < 0 ? 8 : 0;
      const b = heights[at + 1]! < 0 ? 4 : 0;
      const c = heights[at + width + 1]! < 0 ? 2 : 0;
      const d = heights[at + width]! < 0 ? 1 : 0;
      const kind = a | b | c | d;
      if (kind === 0 || kind === 15) continue;
      const top = across(column, row);
      const right = down(column + 1, row);
      const bottom = across(column, row + 1);
      const left = down(column, row);
      switch (kind) {
        case 1: next.set(bottom, left); break;
        case 2: next.set(right, bottom); break;
        case 3: next.set(right, left); break;
        case 4: next.set(top, right); break;
        case 6: next.set(top, bottom); break;
        case 7: next.set(top, left); break;
        case 8: next.set(left, top); break;
        case 9: next.set(bottom, top); break;
        case 11: next.set(right, top); break;
        case 12: next.set(left, right); break;
        case 13: next.set(bottom, right); break;
        case 14: next.set(left, bottom); break;
        // Two corners across from each other: the middle tells whether they hang together.
        default: {
          const joined = value(column + 0.5, row + 0.5) < 0;
          if (kind === 5) {
            next.set(top, joined ? left : right);
            next.set(bottom, joined ? right : left);
          } else {
            next.set(left, joined ? bottom : top);
            next.set(right, joined ? top : bottom);
          }
        }
      }
    }
  }
  const pointOf = (edge: number): Point => {
    const at = edge >> 1;
    const column = at % width;
    const row = (at - column) / width;
    const from = heights[at]!;
    const upright = (edge & 1) === 1;
    const share = from / (from - heights[upright ? at + width : at + 1]!);
    return upright ? [column * cell, (row + share) * cell] : [(column + share) * cell, row * cell];
  };
  const outline: Point[][] = [];
  while (next.size > 0) {
    const points: Point[] = [];
    let edge = next.keys().next().value as number;
    for (let to = next.get(edge); to !== undefined; to = next.get(edge)) {
      next.delete(edge);
      points.push(pointOf(edge));
      edge = to;
    }
    // Of a drop that is all but gone nothing is left.
    const curve = shorten(points);
    if (curve.length > 2) outline.push(curve);
  }
  return outline;
}

/** An outline as an SVG path, drawn as curves through the middles of its steps. */
export function pathOf(outline: Outline): string {
  let path = "";
  for (const points of outline) {
    let [px, py] = points[points.length - 1]!;
    path += `M${trim((px + points[0]![0]) / 2)} ${trim((py + points[0]![1]) / 2)}`;
    for (let i = 0; i < points.length; i++) {
      [px, py] = points[i]!;
      const [qx, qy] = points[(i + 1) % points.length]!;
      path += `Q${trim(px)} ${trim(py)} ${trim((px + qx) / 2)} ${trim((py + qy) / 2)}`;
    }
    path += "Z";
  }
  return path;
}

/**
 * Writes the map of the glass in `area`, in the way of `writeMap` in `optics.ts`: red and green are the
 * offsets, as a share of what the widest rim bends, and blue is the light on the rim, and that of a touch.
 */
export function writeFieldMap(
  pixels: Uint8ClampedArray,
  columns: number,
  rows: number,
  area: Area,
  field: Field,
  touch?: Glow,
): void {
  const stepX = area.width / columns;
  const stepY = area.height / rows;
  // A line thinner than a texel would come and go along the edge. One that is wider has as much light in all.
  const line = Math.max(LINE, stepX, stepY);
  const glow = (LINE / line) * 255;
  const sample: Sample = [0, 0, 0, 1];
  for (let top = 0; top < rows; top += BLOCK) {
    for (let left = 0; left < columns; left += BLOCK) {
      const right = Math.min(columns, left + BLOCK);
      const bottom = Math.min(rows, top + BLOCK);
      sampleField(field, area.x + ((left + right) / 2) * stepX, area.y + ((top + bottom) / 2) * stepY, sample);
      const half = Math.hypot((right - left) * stepX, (bottom - top) * stepY) / 2;
      const far = half * STEEPEST;
      // Outside there is glass no more, and far inside it is flat.
      const flat = sample[0] > far + 2 || -sample[0] > far + field.bezel;
      const picks = flat ? undefined : picksWithin(field, far);
      const lit = touch && sample[0] < far && Math.hypot(area.x + ((left + right) / 2) * stepX - touch.x, area.y + ((top + bottom) / 2) * stepY - touch.y) < touch.radius + half ? touch : undefined;
      for (let row = top; row < bottom; row++) {
        for (let column = left; column < right; column++) {
          const at = (row * columns + column) * 4;
          let red = 128;
          let green = 128;
          let blue = 0;
          if (!flat) {
            sampleField(field, area.x + (column + 0.5) * stepX, area.y + (row + 0.5) * stepY, sample, picks);
            // Where drops pull at each other the field is less steep than a distance is. Its slope puts that right.
            const slope = Math.max(0.05, Math.sqrt(sample[1] * sample[1] + sample[2] * sample[2]));
            const distance = Math.max(0, -sample[0]) / slope;
            const bezel = sample[3];
            if (distance < bezel) {
              const nx = sample[1] / slope;
              const ny = sample[2] / slope;
              const amount = ((fold(distance / bezel) * bezel) / field.bezel) * 127;
              red = 128 - Math.round(nx * amount);
              green = 128 - Math.round(ny * amount);
              blue = lightAt(distance, nx, ny, bezel, line) * glow;
            }
          }
          if (lit) blue += glowAt(lit, Math.hypot(area.x + (column + 0.5) * stepX - lit.x, area.y + (row + 0.5) * stepY - lit.y)) * 255;
          pixels[at] = red;
          pixels[at + 1] = green;
          pixels[at + 2] = Math.min(255, Math.round(blue));
          pixels[at + 3] = 255;
        }
      }
    }
  }
}
