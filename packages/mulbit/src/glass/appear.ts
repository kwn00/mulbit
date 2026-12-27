/**
 * Glass does not fade in. It is there from the first moment, bending nothing, and then bends more and more until
 * it is the pane it will be. When it goes it is the other way round.
 */
export interface Appearance {
  /** How much of the pane is there, from 0 to 1. */
  readonly presence: number;
  /** Called when an attribute of the pane has changed. */
  look(): void;
  end(): void;
}

/** What Base UI puts on what it opens and closes. */
const STARTING = "data-starting-style";
const ENDING = "data-ending-style";
/** A pane that grows out of another one (`usePopOut`) has been glass all along. */
const GROWING = "data-popping";

/** Milliseconds for all of the way. It is slower to come than to go, and there before what is written on it. */
const IN = 480;
const OUT = 260;

const coming = (t: number) => 1 - (1 - t) ** 3;
const going = (t: number) => t * t * (3 - 2 * t);

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** All panes that are on their way share one frame. */
const moving = new Set<(now: number) => void>();
let beating = false;
function beat(now: number): void {
  moving.forEach((move) => move(now));
  beating = moving.size > 0;
  if (beating) requestAnimationFrame(beat);
}

/**
 * Watches a pane come and go, and calls `paint` with how much of it is there, in every frame that this changes.
 * With `now` it comes in at once, and also fades and shrinks into its place. `undefined` where nothing can move.
 */
export function appear(node: HTMLElement, now: boolean, paint: (presence: number) => void): Appearance | undefined {
  if (typeof requestAnimationFrame === "undefined" || typeof matchMedia === "undefined") return undefined;
  let presence = 1;
  let from = 1;
  let to: 0 | 1 = 1;
  let since = 0;
  let entrance: Animation | undefined;

  const show = (value: number) => {
    if (value === presence) return;
    presence = value;
    paint(value);
  };
  const move = (at: number) => {
    // The first frame may be older than what has started it.
    const share = Math.min(1, Math.max(0, (at - since) / (to ? IN : OUT)));
    const reached = node.hasAttribute(GROWING) ? 1 : from + (to - from) * (to ? coming : going)(share);
    if (share === 1 || node.hasAttribute(GROWING)) moving.delete(move);
    show(reached);
  };
  const go = (goal: 0 | 1) => {
    if (to === goal) return;
    from = presence;
    to = goal;
    since = performance.now();
    moving.add(move);
    if (beating) return;
    beating = true;
    requestAnimationFrame(beat);
  };
  const look = () => {
    if (node.hasAttribute(STARTING)) {
      if (calm() || node.hasAttribute(GROWING)) return;
      // It waits for the attribute to go, as the transitions do.
      moving.delete(move);
      to = 0;
      show(0);
    } else if (!node.hasAttribute(ENDING)) go(1);
    else if (!calm()) go(0);
  };

  if (now && !node.hasAttribute(STARTING) && !calm()) {
    to = 0;
    show(0);
    go(1);
    entrance = node.animate?.([{ opacity: 0, scale: 1.1 }, { opacity: 1, offset: 0.35 }, { scale: 1 }], { duration: IN, easing: "cubic-bezier(.2, .7, .3, 1)" });
  } else look();

  return {
    get presence() {
      return presence;
    },
    look,
    end() {
      moving.delete(move);
      entrance?.cancel();
    },
  };
}
