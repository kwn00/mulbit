/**
 * The drop under the finger: the thumb of a switch or a slider, and the mark of a row of segments.
 *
 * It rests as a plain solid shape. Touched, it lifts into a clear lens that is larger than its track,
 * swims after the finger, is drawn out by its speed and squeezed when it is stopped, and settles again.
 * Each of these is a spring of its own, so that any of them can be turned round half way.
 *
 * The page's own layout says where the drop belongs. This only draws it away from there, with transforms.
 */

/** How fast a spring answers (1/s), and how soon it comes to rest: below 1 it swings over a little. */
interface Spring {
  readonly speed: number;
  readonly damping: number;
}

/** Of its own accord, to another place. */
const TRAVEL: Spring = { speed: 15.5, damping: 0.8 };
/** Let go with speed, to where that takes it. */
const COAST: Spring = { speed: 15.5, damping: 1 };
/** To the finger that has taken hold of it somewhere else. */
const CATCH: Spring = { speed: 32, damping: 1 };
const LIFT: Spring = { speed: 30, damping: 0.86 };
const STRETCH: Spring = { speed: 32, damping: 0.5 };
/** When a finger pushes it against an end. */
const PRESS: Spring = { speed: 24, damping: 0.6 };

/** It counts as arrived within this share of its way, but not before these many px. It settles from there on. */
const LANDED = { share: 0.05, least: 1.5 };
/** It stays down for a way shorter than this, in px, such as one step of a key. */
const HOP = 10;
/** How much flatter it gets as it is drawn out by 1, and how much higher as it is squeezed. */
const FLATTEN = 1.1;
/** How far a finger has to pull past an end for about three quarters of the squeeze, in px. */
const PULL = 70;
const SQUEEZE = 0.2;
/** The speed at which it is let go at most, in px/s. */
const FLING = 700;
/** Springs are worked out in steps no longer than this, in s. */
const STEP = 1 / 240;
/** After a pause, such as a tab in the background, it goes on from where it was. */
const LONGEST = 1 / 20;

type Pair = [value: number, speed: number];

function swing(pair: Pair, goal: number, { speed, damping }: Spring, time: number): void {
  for (let left = time; left > 1e-6; left -= STEP) {
    const step = Math.min(STEP, left);
    pair[1] += (speed * speed * (goal - pair[0]) - 2 * damping * speed * pair[1]) * step;
    pair[0] += pair[1] * step;
  }
}
const still = ([value, speed]: Pair, goal: number, near: number) => Math.abs(value - goal) < near && Math.abs(speed) < near * 40;

export interface DropFrame {
  /** Middle of the drop, in the px of whoever placed it, and how far that is from where the page has put it. */
  readonly x: number;
  readonly offset: number;
  /** 0 at rest, 1 when it is a lens. It may swing over a little. */
  readonly lift: number;
  /** It is on its way up, or held there, and not settling. */
  readonly up: boolean;
  /** How wide and how high it is drawn, as shares of its own size. */
  readonly wide: number;
  readonly high: number;
}

export interface DropOptions {
  /** Draws it. `null` is the drop at rest where the page has put it. */
  paint(frame: DropFrame | null): void;
  /** How far speed draws it out at most, as a share of its width, and the speed in px/s for three quarters of that. */
  stretch: number;
  pace: number;
}

export interface Drop {
  /**
   * Where the page has put it. With `glide` it swims there from where it is seen. Otherwise it is there at once.
   * `was` is how wide it was before, as a share of how wide the page has made it now.
   */
  place(x: number, glide: boolean, was?: number): void;
  hold(): void;
  /** The finger, which holds it, is here. */
  follow(x: number): void;
  /** The finger is this far past an end, in px: below 0 on the left. */
  push(beyond: number): void;
  /** With `coast` it swims to where it is put next at the speed it has, without swinging over. */
  letGo(coast?: boolean): void;
  readonly held: boolean;
  /** Where the page has put it. */
  readonly home: number;
  /** Ends every motion. The drop is where the page has put it. */
  stop(): void;
}

/** All drops that are moving share one frame. */
const moving = new Set<(time: number) => void>();
let last = 0;
let beating = false;
function beat(now: number): void {
  const time = Math.min(LONGEST, Math.max(0, (now - last) / 1000));
  last = now;
  for (const move of moving) move(time);
  beating = moving.size > 0;
  if (beating) requestAnimationFrame(beat);
}
function join(move: (time: number) => void): void {
  moving.add(move);
  if (beating) return;
  beating = true;
  // The first frame is as long as any other.
  last = performance.now() - 16;
  requestAnimationFrame(beat);
}

/** Whether the reader wants less motion. */
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function createDrop({ paint, stretch: most, pace }: DropOptions): Drop {
  let home = 0;
  let goal = 0;
  let placed = false;
  let held = false;
  let following = false;
  let way = 0;
  let beyond = 0;
  let elastic = true;
  let travel = TRAVEL;
  /** How far it is seen from its goal. */
  const off: Pair = [0, 0];
  const lift: Pair = [0, 0];
  const drawn: Pair = [0, 0];
  const press: Pair = [0, 0];
  /** How wide it is seen, as a share of the width it has. */
  const span: Pair = [1, 0];
  let seen = 0;
  let speed = 0;

  const stop = () => {
    moving.delete(move);
    for (const pair of [off, lift, drawn, press]) pair[0] = pair[1] = 0;
    span[0] = 1;
    span[1] = 0;
    held = following = false;
    speed = beyond = 0;
    travel = TRAVEL;
    goal = home;
    paint(null);
  };
  /** Asks the reader's system once for each motion and not in every frame. */
  const start = () => {
    if (!moving.has(move)) elastic = !calm();
    join(move);
  };
  function move(time: number): void {
    if (elastic) swing(off, 0, following ? CATCH : travel, time);
    else off[0] = off[1] = 0;
    const x = goal + off[0];
    if (time > 0) speed += ((x - seen) / time - speed) * 0.6;
    seen = x;
    const travelling = elastic && way >= HOP && Math.abs(off[0]) > Math.max(LANDED.least, way * LANDED.share);
    const up = held || travelling ? 1 : 0;
    const pull = held && elastic ? Math.tanh(beyond / PULL) : 0;
    if (elastic) {
      swing(lift, up, LIFT, time);
      swing(drawn, up * most * Math.tanh(Math.abs(speed) / pace), STRETCH, time);
      swing(press, pull, PRESS, time);
      swing(span, 1, TRAVEL, time);
    } else {
      lift[0] = up;
      drawn[0] = press[0] = 0;
      span[0] = 1;
    }
    if (!held && still(off, 0, 0.1) && still(lift, 0, 0.004) && still(drawn, 0, 0.002) && still(press, 0, 0.004) && still(span, 1, 0.004)) return stop();
    const squeeze = SQUEEZE * Math.abs(press[0]);
    paint({
      // It leans towards the end it is pushed against.
      x: x + press[0] * 3,
      offset: x + press[0] * 3 - home,
      lift: lift[0],
      up: up === 1,
      wide: span[0] * (1 + drawn[0]) * (1 - squeeze),
      high: (1 - drawn[0] * FLATTEN) * (1 + squeeze * 0.6),
    });
    // Nothing happens any more until the finger moves.
    if (held && still(off, 0, 0.05) && still(lift, 1, 0.002) && still(drawn, 0, 0.002) && Math.abs(speed) < 1 && still(press, pull, 0.004)) {
      moving.delete(move);
    }
  }

  return {
    place(x, glide, was = 1) {
      if (!placed || (!glide && !held && !moving.has(move))) {
        placed = true;
        home = goal = seen = x;
        return;
      }
      if (home === x && !following) return;
      home = x;
      if (following) {
        span[0] *= was;
        return start();
      }
      if (glide) {
        off[0] += goal - x;
        way = Math.abs(off[0]);
        // Any faster, and it would go past it.
        if (travel === COAST) off[1] = Math.max(-COAST.speed * way, Math.min(COAST.speed * way, speed));
        span[0] *= was;
        span[1] *= was;
      }
      goal = x;
      start();
      // The page has it there already, and it must not be seen there before it has swum.
      if (glide) move(0);
    },
    hold() {
      held = true;
      travel = TRAVEL;
      start();
    },
    follow(x) {
      if (!held) return;
      if (!following) {
        following = true;
        off[0] += goal - x;
        way = Math.abs(off[0]);
      }
      goal = x;
      start();
    },
    push(past) {
      if (!held || past === beyond) return;
      beyond = past;
      start();
    },
    letGo(coast) {
      if (!held) return;
      held = false;
      if (coast) travel = COAST;
      beyond = 0;
      if (following) {
        following = false;
        off[0] += goal - home;
        // It goes on at the speed the finger gave it.
        off[1] = Math.max(-FLING, Math.min(FLING, speed));
        goal = home;
        way = Math.abs(off[0]);
      }
      start();
    },
    get held() {
      return held;
    },
    get home() {
      return home;
    },
    stop,
  };
}
