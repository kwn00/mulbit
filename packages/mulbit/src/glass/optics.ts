/**
 * The optics of a glass edge.
 *
 * A pane is flat in the middle and rounds off towards its rim over `bezel` px, like a quarter of a circle.
 * The steeper the glass, the further it throws the eye towards the middle of the pane: at the very edge it
 * shows what lies `bend` px further in, and a little inside of that the picture folds back to where it is.
 * So whatever comes near the rim appears twice, once as it is and once squeezed and turned round, which is
 * what tells glass from a blurred sheet. The displacement depends only on the distance from the edge.
 */

/** How far the eye is thrown at `t` from the edge (0) to the flat part (1), as a share of the bend. */
export const fold = (t: number): number => {
  const steep = 1 - Math.min(1, Math.max(0, t));
  return 1 - Math.sqrt(1 - steep * steep);
};

/** Corner radii in px, clockwise from the top left. */
export type Corners = readonly [number, number, number, number];

/**
 * How each corner is curved, clockwise from the top left: the exponent of the superellipse it is a quarter of.
 * 2 is a circle, more is fuller, as a corner that runs smoothly into its sides.
 */
export type Curves = readonly [number, number, number, number];
export const ROUND: Curves = [2, 2, 2, 2];

/** Shrinks radii that do not fit their box, the way CSS does (all by the same factor). */
export function fitCorners(width: number, height: number, corners: Corners): Corners {
  const [tl, tr, br, bl] = corners;
  const factor = Math.min(
    1,
    width / Math.max(tl + tr, 1e-6),
    width / Math.max(bl + br, 1e-6),
    height / Math.max(tl + bl, 1e-6),
    height / Math.max(tr + br, 1e-6),
  );
  return [tl * factor, tr * factor, br * factor, bl * factor];
}

/** Steps of a corner table along each side. In between it is read as a straight line. */
const GRID = 40;
const PIECES = 96;
const tables = new Map<number, Float32Array>();

/**
 * Distance to a corner that is no circle, for which there is no formula: [distance, nx, ny] over a square of
 * side 1 that starts at the inner end of the corner. A corner of any size is this one, enlarged.
 */
function tableOf(curve: number): Float32Array {
  const known = tables.get(curve);
  if (known) return known;
  const xs = new Float64Array(PIECES + 1);
  const ys = new Float64Array(PIECES + 1);
  for (let i = 0; i <= PIECES; i++) {
    const angle = (i / PIECES) * (Math.PI / 2);
    xs[i] = i === PIECES ? 0 : Math.cos(angle) ** (2 / curve);
    ys[i] = Math.sin(angle) ** (2 / curve);
  }
  const table = new Float32Array((GRID + 1) * (GRID + 1) * 3);
  for (let row = 0; row <= GRID; row++) {
    for (let column = 0; column <= GRID; column++) {
      const x = column / GRID;
      const y = row / GRID;
      let least = Infinity;
      let footX = 0;
      let footY = 0;
      for (let i = 0; i < PIECES; i++) {
        const alongX = xs[i + 1]! - xs[i]!;
        const alongY = ys[i + 1]! - ys[i]!;
        const share = Math.min(1, Math.max(0, ((x - xs[i]!) * alongX + (y - ys[i]!) * alongY) / (alongX * alongX + alongY * alongY)));
        const nearX = xs[i]! + alongX * share;
        const nearY = ys[i]! + alongY * share;
        const far = (x - nearX) ** 2 + (y - nearY) ** 2;
        if (far < least) [least, footX, footY] = [far, nearX, nearY];
      }
      const nx = footX ** (curve - 1);
      const ny = footY ** (curve - 1);
      const length = Math.hypot(nx, ny) || 1;
      const at = (row * (GRID + 1) + column) * 3;
      table[at] = Math.sqrt(least) * (x ** curve + y ** curve <= 1 ? 1 : -1);
      table[at + 1] = nx / length;
      table[at + 2] = ny / length;
    }
  }
  // Nobody has more than a few. One that is animated must not fill the memory.
  if (tables.size > 16) tables.clear();
  tables.set(curve, table);
  return table;
}

/**
 * Distance from the edge and direction to it, for a point of a rounded box. `out` receives
 * [distance, nx, ny]: the distance is negative outside, and the normal points outwards.
 * It runs once for every texel near a corner, so there are no arrays to take apart and no `Math.hypot` in it.
 */
export function edgeAt(
  x: number,
  y: number,
  width: number,
  height: number,
  corners: Corners,
  out: [number, number, number],
  curves: Curves = ROUND,
): void {
  const topLeft = corners[0];
  const topRight = corners[1];
  const bottomRight = corners[2];
  const bottomLeft = corners[3];
  const fromRight = width - x;
  const fromBottom = height - y;
  // Each corner has a box of its own size, which may reach past the middle of the pane.
  let radius = 0;
  let curve = 2;
  let signX = -1;
  let signY = -1;
  if (x < topLeft && y < topLeft) {
    radius = topLeft;
    curve = curves[0];
  } else if (fromRight < topRight && y < topRight) {
    radius = topRight;
    curve = curves[1];
    signX = 1;
  } else if (fromRight < bottomRight && fromBottom < bottomRight) {
    radius = bottomRight;
    curve = curves[2];
    signX = 1;
    signY = 1;
  } else if (x < bottomLeft && fromBottom < bottomLeft) {
    radius = bottomLeft;
    curve = curves[3];
    signY = 1;
  }
  if (radius > 0) {
    const dx = radius - (signX < 0 ? x : fromRight);
    const dy = radius - (signY < 0 ? y : fromBottom);
    if (curve === 2) {
      const length = Math.sqrt(dx * dx + dy * dy) || 1e-6;
      out[0] = radius - length;
      out[1] = (dx / length) * signX;
      out[2] = (dy / length) * signY;
      return;
    }
    const table = tableOf(curve);
    const placeX = Math.min(1, dx / radius) * GRID;
    const placeY = Math.min(1, dy / radius) * GRID;
    const column = Math.min(GRID - 1, placeX | 0);
    const row = Math.min(GRID - 1, placeY | 0);
    const right = placeX - column;
    const below = placeY - row;
    const at = (row * (GRID + 1) + column) * 3;
    const under = at + (GRID + 1) * 3;
    const a = (1 - right) * (1 - below);
    const b = right * (1 - below);
    const c = (1 - right) * below;
    const d = right * below;
    const nx = table[at + 1]! * a + table[at + 4]! * b + table[under + 1]! * c + table[under + 4]! * d;
    const ny = table[at + 2]! * a + table[at + 5]! * b + table[under + 2]! * c + table[under + 5]! * d;
    const length = Math.sqrt(nx * nx + ny * ny) || 1e-6;
    out[0] = (table[at]! * a + table[at + 3]! * b + table[under]! * c + table[under + 3]! * d) * radius;
    out[1] = (nx / length) * signX;
    out[2] = (ny / length) * signY;
    return;
  }
  const sideways = Math.min(x, fromRight);
  const upright = Math.min(y, fromBottom);
  if (sideways < upright) {
    out[0] = sideways;
    out[1] = x < fromRight ? -1 : 1;
    out[2] = 0;
  } else {
    out[0] = upright;
    out[1] = 0;
    out[2] = y < fromBottom ? -1 : 1;
  }
}

/** Width of the bright line along the edge, in px. */
const LINE = 0.85;

/**
 * How bright the edge is where it faces `(nx, ny)`. The light falls in from the top left and leaves at the
 * bottom right, and there is a little of it all the way round.
 */
export function gleam(nx: number, ny: number): number {
  const along = (nx + ny) * Math.SQRT1_2;
  return 0.31 + 0.55 * along * along;
}

/** The light on the rim at `distance` px from the edge, from 0 to 1: a line `line` px wide, and finer on a narrow rim. */
export function lightAt(distance: number, nx: number, ny: number, bezel: number, line = LINE): number {
  const off = distance / Math.min(line, Math.max(0.4, bezel / 4));
  return gleam(nx, ny) * Math.exp(-off * off * off);
}

/** A texel that bends nothing and has no light, in the order of bytes this machine has. */
const FLAT = new Uint32Array(new Uint8Array([128, 128, 0, 255]).buffer)[0]!;

/**
 * Writes the map of a pane into RGBA pixels. Red and green hold the x and y offsets around 128, so that the
 * whole bend uses the whole range: a `feDisplacementMap` decodes it with twice the bend as its `scale`.
 * Blue is the light on the rim.
 */
export function writeMap(
  pixels: Uint8ClampedArray,
  columns: number,
  rows: number,
  width: number,
  height: number,
  corners: Corners,
  bezel: number,
  curves: Curves = ROUND,
): void {
  const fitted = fitCorners(width, height, corners);
  const stepX = width / columns;
  const stepY = height / rows;
  const words = new Uint32Array(pixels.buffer, pixels.byteOffset, columns * rows);
  const edge: [number, number, number] = [0, 0, 0];
  // Further in than this from all sides there is neither a rim nor a corner.
  const inside = Math.max(bezel, ...fitted);
  // A line thinner than a texel would come and go along the edge.
  const line = Math.max(LINE, stepX, stepY);
  const write = (column: number, row: number) => {
    edgeAt((column + 0.5) * stepX, (row + 0.5) * stepY, width, height, fitted, edge, curves);
    const distance = Math.max(0, edge[0]);
    if (distance >= bezel) return;
    const amount = fold(distance / bezel) * 127;
    const at = (row * columns + column) * 4;
    pixels[at] = 128 - Math.round(edge[1] * amount);
    pixels[at + 1] = 128 - Math.round(edge[2] * amount);
    pixels[at + 2] = Math.round(lightAt(distance, edge[1], edge[2], bezel, line) * 255);
  };
  words.fill(FLAT);
  // The first and the last column that are `inside`. What is between them is the same all along a row.
  const from = Math.min(columns, Math.max(0, Math.ceil(inside / stepX - 0.5)));
  const to = Math.max(from, columns - from);
  for (let row = 0; row < rows; row++) {
    const y = (row + 0.5) * stepY;
    for (let column = 0; column < from; column++) write(column, row);
    for (let column = to; column < columns; column++) write(column, row);
    if (to > from && Math.min(y, height - y) < bezel) {
      write(from, row);
      const start = row * columns;
      words.fill(words[start + from]!, start + from, start + to);
    }
  }
}
