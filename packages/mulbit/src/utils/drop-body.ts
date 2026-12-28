import { later, withOwnLens } from "../glass/later.ts";
import type { OwnLens, Part } from "../glass/own.ts";
import { bendsItself } from "../glass/support.ts";
import type { DropFrame } from "./liquid-drop.ts";

/** On a page without any pane of glass, a script that only a finger needs. */
const withLens = /* @__PURE__ */ later(() => import("../glass/attach.ts"));


/** There while a drop is not at rest: on the element whose custom properties the recipe reads. It is `up` until the drop starts to settle, and `down` then. */
export const LIFTED = "data-lifted";

/** The rims of the lens. They are narrow, so that what is in the middle stays whole. */
const RIMS = {
  /** Splits the colours of a track's edge: red bends the most, so its corners have a gleam of cyan. */
  prism: { bezel: 5, share: 0.16, bend: 1.2, dispersion: -0.5, crisp: true },
  /** Wide enough to show a letter twice as it passes. */
  wide: { bezel: 7.5, share: 0.18, bend: 1.5, dispersion: 0.6, crisp: true },
  /** Begins further in, so that a thin line under it opens like a horn towards the edge. */
  plain: { bezel: 9, share: 0.3, bend: 0.9, crisp: true },
};
/** What it grows to when there is no lens and it stays solid. */
const SOLID = 1.08;

export type Axis = "x" | "y";

export interface DropBody {
  /** The way it travels. @default "x" */
  axis?: Axis | undefined;
  /** Takes the custom properties and `data-lifted`. */
  host: HTMLElement;
  /** Its size in px at rest and as a lens. The second is 0 by 0 where the reader wants no glass. */
  rest: readonly [width: number, height: number];
  lens: readonly [width: number, height: number];
  /** The track, when it is drawn anew inside the lens: its size, and how much smaller it is seen there on each side. */
  track?: { width: number; height: number; sunk: readonly [x: number, y: number] } | undefined;
  /** Told in every frame how much of the lens is there, and at rest that it is gone. */
  own?: OwnLens | undefined;
}

const PROPERTIES = ["fill", "lens", "veil", "lift", "out", "in", "sunk"].map((name) => `--mulbit-drop-${name}`);
const trim = (value: number) => Math.round(value * 1000) / 1000;

const clear = (lens: DropBody["lens"]) => lens[0] > 0;

/** A pill, as an SVG path round its middle. */
function pill(cx: number, cy: number, width: number, height: number, round: readonly [number, number]): string {
  const rx = Math.min(round[0], width / 2);
  const ry = Math.min(round[1], height / 2);
  const flat = trim(width - rx * 2);
  const side = trim(height - ry * 2);
  const arc = (x: number, y: number) => `a${trim(rx)} ${trim(ry)} 0 0 1 ${trim(x)} ${trim(y)}`;
  return `M${trim(cx - width / 2 + rx)} ${trim(cy - height / 2)}h${flat}${arc(rx, ry)}v${side}${arc(-rx, ry)}h${-flat}${arc(-rx, -ry)}v${-side}${arc(rx, -ry)}z`;
}

/**
 * Draws a drop: the solid one, which fades as it is lifted, and the lens above it. Both have their own size in
 * the layout, so that each is sharp where it is seen, and are scaled to meet in between.
 *
 * - `--mulbit-drop-fill`, `-lens`: their transforms
 * - `--mulbit-drop-lift`: from 0 at rest to 1 as a lens, `-veil`: the other way round
 * - `--mulbit-drop-out`, `-in`, `-sunk`: clips the track to what is outside the lens, and its smaller picture to what is inside
 */
export function paintDrop({ axis = "x", host, rest, lens, track, own }: DropBody, frame: DropFrame | null): void {
  const { style } = host;
  if (!frame) {
    for (const name of PROPERTIES) style.removeProperty(name);
    host.removeAttribute(LIFTED);
    own?.(0);
    return;
  }
  const { lift, offset, wide } = frame;
  const size = [0, 1].map((side) => rest[side]! + ((clear(lens) ? lens[side]! : rest[side]! * SOLID) - rest[side]!) * lift);
  // Down a list it is drawn out in its height. It is much wider than that, and gives way by as many px as it would were it as high as wide.
  const down = axis === "y";
  const width = size[0]! * (down ? 1 + (frame.high - 1) * Math.min(1, size[1]! / size[0]!) : wide);
  const height = size[1]! * (down ? wide : frame.high);
  const share = Math.min(1, Math.max(0, lift));
  const transform = (own: readonly [number, number]) => `translate${down ? "Y" : ""}(${trim(offset)}px) scale(${trim(width / own[0])}, ${trim(height / own[1])})`;
  const set = (name: string, value: string | number) => style.setProperty(`--mulbit-drop-${name}`, String(value));
  set("fill", transform(rest));
  set("veil", clear(lens) ? trim(1 - share) : 1);
  set("lift", trim(share));
  if (clear(lens)) {
    set("lens", transform(lens));
    if (track) {
      const middle = track.height / 2;
      const round = [(size[1]! / 2) * wide, height / 2] as const;
      const sunk = [1 - (track.sunk[0] * 2 * share) / track.width, 1 - (track.sunk[1] * 2 * share) / track.height] as const;
      const inside = (value: number, whole: number, by: number) => (value - whole / 2) / by + whole / 2;
      set("out", `path(evenodd, "M-1-1H${track.width + 1}V${track.height + 1}H-1z${pill(frame.x, middle, width, height, round)}")`);
      set("in", `path("${pill(inside(frame.x, track.width, sunk[0]), middle, width / sunk[0], height / sunk[1], [round[0] / sunk[0], round[1] / sunk[1]])}")`);
      set("sunk", `scale(${trim(sunk[0])}, ${trim(sunk[1])})`);
    }
  }
  host.setAttribute(LIFTED, frame.up ? "up" : "down");
  // As the lens is seen, which fades in and out.
  own?.(clear(lens) ? Math.min(1, share * 3) : 0);
}

/**
 * Bends what lies under the lens of a drop, where the browser can. The filter is made when something is about
 * to happen to the drop, as most of them on a page are never touched. What makes it is loaded before that. Returns
 * the function that says so itself, and the one that ends it. `parts` are what can lie under the lens, for WebKit.
 */
export function attachDropLens(body: DropBody, node: HTMLElement, rim: keyof typeof RIMS, parts: () => readonly Part[]): readonly [ready: () => void, off: () => void] {
  const { host } = body;
  const own = bendsItself();
  let undo: (() => void) | undefined;
  const ready = () => {
    if (undo) return;
    undo = own
      ? withOwnLens(({ createOwnLens }) => {
          const lens = (body.own = createOwnLens(node, RIMS[rim], parts));
          return () => {
            body.own = undefined;
            lens.end();
          };
        })
      : withLens(({ attachPane }) => attachPane(node, RIMS[rim]));
    listen(false);
  };
  const listen = (on: boolean) => {
    for (const name of ["pointerover", "pointerdown", "focusin"]) host[on ? "addEventListener" : "removeEventListener"](name, ready);
  };
  listen(true);
  void (own ? withOwnLens : withLens).load();
  return [
    ready,
    () => {
      listen(false);
      undo?.();
    },
  ];
}
