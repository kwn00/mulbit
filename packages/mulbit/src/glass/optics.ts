/**
 * The optics of a glass edge.
 *
 * A pane is flat in the middle and rounds off towards its rim over `bezel` px. Light that enters
 * the rounded part is bent towards the thicker side (Snell's law), so what lies behind the rim is
 * seen from further inside the pane. The result is a displacement per distance from the edge,
 * the same all the way round, which is what a displacement map stores.
 */

/** Refractive index of common glass. */
export const GLASS_IOR = 1.5;

const SAMPLES = 128;

export interface EdgeProfile {
  /** Displacement towards the inside in px, sampled from the edge (0) to the end of the bezel. */
  readonly samples: Float32Array;
  /** The largest displacement in px. */
  readonly max: number;
}

/** Height of the bezel (0 to 1) at `t` from the edge (0) to the flat part (1): a convex squircle. */
const height = (t: number) => Math.pow(1 - Math.pow(1 - t, 4), 1 / 4);

/**
 * Traces one ray per sample straight down onto the bezel and through the pane.
 * `depth` is the distance in px between the glass and what lies behind it.
 */
export function edgeProfile(bezel: number, depth: number, ior = GLASS_IOR): EdgeProfile {
  const samples = new Float32Array(SAMPLES);
  let max = 0;
  const eta = 1 / ior;
  const step = 1e-3;
  for (let i = 0; i < SAMPLES; i++) {
    const t = (i + 0.5) / SAMPLES;
    const a = Math.max(0, t - step);
    const b = Math.min(1, t + step);
    // The bezel rises as far as it is wide, so the slope needs no other scale.
    const slope = (height(b) - height(a)) / (b - a);
    const length = Math.hypot(slope, 1);
    const cos = 1 / length;
    const bend = eta * cos - Math.sqrt(1 - eta * eta * (1 - cos * cos));
    const sideways = -bend * (slope / length);
    const down = eta - bend * cos;
    const shift = (sideways / down) * (height(t) * bezel + depth);
    samples[i] = shift;
    if (shift > max) max = shift;
  }
  return { samples, max };
}

/** Corner radii in px, clockwise from the top left. */
export type Corners = readonly [number, number, number, number];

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

/**
 * Distance from the edge and direction to it, for a point of a rounded box. `out` receives
 * [distance, nx, ny]: the distance is negative outside, and the normal points outwards.
 * It runs once for every texel, so there are no arrays to take apart and no `Math.hypot` in it.
 */
export function edgeAt(
  x: number,
  y: number,
  width: number,
  height: number,
  corners: Corners,
  out: [number, number, number],
): void {
  const topLeft = corners[0];
  const topRight = corners[1];
  const bottomRight = corners[2];
  const bottomLeft = corners[3];
  const fromRight = width - x;
  const fromBottom = height - y;
  // Each corner has a box of its own size, which may reach past the middle of the pane.
  let radius = 0;
  let signX = -1;
  let signY = -1;
  if (x < topLeft && y < topLeft) radius = topLeft;
  else if (fromRight < topRight && y < topRight) {
    radius = topRight;
    signX = 1;
  } else if (fromRight < bottomRight && fromBottom < bottomRight) {
    radius = bottomRight;
    signX = 1;
    signY = 1;
  } else if (x < bottomLeft && fromBottom < bottomLeft) {
    radius = bottomLeft;
    signY = 1;
  }
  if (radius > 0) {
    const dx = radius - (signX < 0 ? x : fromRight);
    const dy = radius - (signY < 0 ? y : fromBottom);
    const length = Math.sqrt(dx * dx + dy * dy) || 1e-6;
    out[0] = radius - length;
    out[1] = (dx / length) * signX;
    out[2] = (dy / length) * signY;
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

/**
 * Writes the displacement map of a pane into RGBA pixels.
 * Red and green hold the x and y offsets around 128, so that a displacement of `profile.max` px
 * uses the whole range. Blue tells where the pane bends at all. Decode it with a `feDisplacementMap`
 * whose scale is `profile.max * 2`.
 */
export function writeDisplacement(
  pixels: Uint8ClampedArray,
  columns: number,
  rows: number,
  width: number,
  height: number,
  corners: Corners,
  bezel: number,
  profile: EdgeProfile,
): void {
  const { samples, max } = profile;
  const fitted = fitCorners(width, height, corners);
  const stepX = width / columns;
  const stepY = height / rows;
  const edge: [number, number, number] = [0, 0, 0];
  // Further in than this from all sides there is neither a rim nor a corner.
  const inside = Math.max(bezel, ...fitted);
  for (let row = 0; row < rows; row++) {
    const y = (row + 0.5) * stepY;
    const deep = Math.min(y, height - y) >= inside;
    for (let column = 0; column < columns; column++) {
      const x = (column + 0.5) * stepX;
      let amount = 0;
      if (max > 0 && !(deep && Math.min(x, width - x) >= inside)) {
        edgeAt(x, y, width, height, fitted, edge);
        const distance = Math.max(0, edge[0]);
        if (distance < bezel) amount = samples[Math.min(SAMPLES - 1, Math.floor((distance / bezel) * SAMPLES))]! / max;
      }
      const at = (row * columns + column) * 4;
      pixels[at] = 128 - Math.round(edge[1] * amount * 127);
      pixels[at + 1] = 128 - Math.round(edge[2] * amount * 127);
      pixels[at + 2] = Math.min(255, Math.round(amount * 1020));
      pixels[at + 3] = 255;
    }
  }
}
