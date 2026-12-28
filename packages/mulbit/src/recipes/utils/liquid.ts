import { vars } from "../../generated/vars.ts";
import type { StyleObject } from "../../recipe/define.ts";
import { PLAIN, PLAIN_SETTING, whenContrast } from "./plain.ts";

const { color, material, duration, easing, radius } = vars;
const { drop } = material;

const EDGE = `inset 0 0 0 1px ${color.fg.onGlass}`;
/** The edge of a track for readers who want more contrast: it is nearly as pale as the page. `dropFill` has it for the thumb. */
export const edged: StyleObject = whenContrast({ boxShadow: EDGE });

const drawn: StyleObject = { content: '""', position: "absolute", inset: 0, borderRadius: "inherit", pointerEvents: "none" };

/**
 * The solid drop a thumb is at rest. It fades as the drop is lifted and gives way to `dropLens`, which lies
 * under it. The properties come from `paintDrop`, and without them it lies where the page has put it.
 */
export const dropFill: StyleObject = {
  borderRadius: radius.full,
  background: drop.fill,
  boxShadow: drop.shadow,
  ...whenContrast({ boxShadow: `${EDGE}, ${drop.shadow}` }),
  transform: "var(--mulbit-drop-fill, none)",
  opacity: "var(--mulbit-drop-veil, 1)",
};

/** Colours round one end of the pill: `turn` runs from the top, clockwise. */
const arc = (side: "left" | "right", stops: string) =>
  `conic-gradient(from 0deg at ${side === "left" ? "var(--mulbit-drop-cap)" : "calc(100% - var(--mulbit-drop-cap))"} 50%, ${stops})`;
/** A ring that has one background for its left half and one for its right. */
const ring = (left: string, right: string, inset: string, width: string, blur: string): StyleObject => ({
  ...drawn,
  inset,
  padding: width,
  borderRadius: "var(--mulbit-drop-cap)",
  background: `${arc("left", left)} left / 50% 100% no-repeat, ${arc("right", right)} right / 50% 100% no-repeat`,
  mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
  filter: `blur(${blur})`,
});

/** Seen, unless what it is in is hidden. */
export const LIFTED_LENS: StyleObject = { visibility: "inherit", backdropFilter: "var(--mulbit-glass-lens)" };

/** What is seen in the rim: colours split at the four corners, or only its thickness. */
const RIMS = {
  prism: { outer: drop.rose, first: drop.aqua, second: drop.amber },
  plain: { outer: drop.rim, first: drop.shine, second: drop.shine },
};

/**
 * The lens a drop lifts into: clear, larger than its track, with a fine dark outline, light along its top and
 * its bottom, ends that darken what is seen through them, and colours where the rim is steepest. All of this
 * is painted. Where the browser can bend what lies under it, `attachDropLens` adds that. It has the size of the
 * lifted drop, and is not there at rest. `--mulbit-drop-cap` is half its height.
 */
export const dropLens = (rim: keyof typeof RIMS): StyleObject => ({
  // That of a pane around it must not be inherited.
  "--mulbit-glass-lens": "",
  borderRadius: radius.full,
  pointerEvents: "none",
  visibility: "hidden",
  opacity: "clamp(0, var(--mulbit-drop-lift, 0) * 3, 1)",
  // Small at rest: what cannot be seen must not give the page anything to scroll to.
  transform: "var(--mulbit-drop-lens, scale(.5))",
  background: `linear-gradient(${drop.shine} 1.25px, transparent 6.5px, ${drop.shade} 12px 45%, transparent calc(100% - 7px), ${drop.shine} calc(100% - 1.25px))`,
  boxShadow: rim === "plain" ? `${drop.edge}, ${drop.sides}, ${drop.shadowHeld}` : `${drop.edge}, ${drop.shadowHeld}`,
  _before: ring(
    `transparent 50% 52%, ${RIMS[rim].outer} 58% 65%, transparent 74% 76%, ${RIMS[rim].outer} 85% 92%, transparent 98%`,
    `transparent 2%, ${RIMS[rim].outer} 8% 20%, transparent 25%, ${RIMS[rim].outer} 30% 42%, transparent 48%`,
    ".25px", rim === "plain" ? "1px" : "1.25px", rim === "plain" ? ".3px" : ".35px",
  ),
  _after: ring(
    `transparent 52%, ${RIMS[rim].first} 58% 68%, transparent 73% 80%, ${RIMS[rim].second} 85% 92%, transparent 98%`,
    `transparent 2%, ${RIMS[rim].first} 10% 22%, transparent 26%, ${RIMS[rim].second} 34% 42%, transparent 48%`,
    "1.25px", rim === "plain" ? ".5px" : "1.25px", rim === "plain" ? ".25px" : ".5px",
  ),
  "[data-lifted] &": LIFTED_LENS,
  [PLAIN]: { display: "none" },
  [`${PLAIN_SETTING} &`]: { display: "none" },
});

/** Puts a lens round the middle of the thumb it lies in. */
export const lensSize = (width: number, height: number): StyleObject => ({
  position: "absolute",
  top: "50%",
  left: "50%",
  width,
  height,
  margin: `${-height / 2}px 0 0 ${-width / 2}px`,
  "--mulbit-drop-cap": `${height / 2}px`,
});

export const DROP_COLOR = `background-color ${duration.d4} ${easing.standard}`;
