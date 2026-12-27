/** The shape of glass under a finger, and how it springs back. For single panes (`touch.ts`) and for groups. */

/* Distances in px. A finger gets the first number and a mouse the second. */

/** How much the longer side grows, and the most it may be as a share. */
const SWELL = [15, 4] as const;
const SWELL_MOST = [0.2, 0.06] as const;
/** How far it comes along at most, and the distance after which it has done half of that. */
const PULL = [26, 8] as const;
const PULL_HALF = 70;
/** A share of the shorter side that it never moves beyond. */
const PULL_MOST = 0.6;
/** At the full pull: how much longer it gets along it, and how much thinner across. */
const LONGER = 0.1;
const THINNER = 0.15;

/** Speed (radians per second) and damping (1 comes to rest without a swing). */
export type Spring = readonly [speed: number, damping: number];

/** How far it has moved, and how wide and high it is as a share of itself. */
export type Shape = readonly [x: number, y: number, width: number, height: number];

export interface Give {
  /** Size of the pane in px. */
  width: number;
  height: number;
  /** How far the pointer has been dragged since it came down. */
  x: number;
  y: number;
  /** A finger moves it more than a mouse does. */
  finger: boolean;
  /** 1 is as usual, 0 not at all. */
  strength: number;
}

/** The shape of a pressed pane: swollen, drawn towards the finger, and thinner across the way it is drawn. */
export function shapeOf({ width, height, x, y, finger, strength }: Give): Shape {
  const kind = finger ? 0 : 1;
  const swell = 1 + strength * Math.min(SWELL_MOST[kind], SWELL[kind] / Math.max(width, height, 1));
  const distance = Math.hypot(x, y);
  if (distance === 0 || strength === 0) return [0, 0, swell, swell];
  const most = strength * Math.min(PULL[kind], PULL_MOST * Math.min(width, height));
  // It follows easily at first and then less and less.
  const pull = (most * distance) / (distance + PULL_HALF);
  const share = pull / PULL[0];
  const [across, down] = [(x / distance) ** 2, (y / distance) ** 2];
  const longer = (side: number) => LONGER * share * Math.min(1, 52 / side);
  return [
    (pull * x) / distance,
    (pull * y) / distance,
    swell * (1 + across * longer(width) - down * THINNER * share),
    swell * (1 + down * longer(height) - across * THINNER * share),
  ];
}

/** Where a spring is after `seconds`, and how fast it goes there. */
export function springAt(from: number, to: number, velocity: number, seconds: number, [speed, damping]: Spring): [value: number, velocity: number] {
  const swing = speed * Math.sqrt(1 - damping * damping);
  const start = from - to;
  const push = (velocity + damping * speed * start) / swing;
  const fall = Math.exp(-damping * speed * seconds);
  const [cos, sin] = [Math.cos(swing * seconds), Math.sin(swing * seconds)];
  return [
    to + fall * (start * cos + push * sin),
    fall * ((push * swing - damping * speed * start) * cos - (start * swing + damping * speed * push) * sin),
  ];
}
