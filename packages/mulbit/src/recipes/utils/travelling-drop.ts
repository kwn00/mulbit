import { vars } from "../../generated/vars.ts";
import type { StyleObject } from "../../recipe/define.ts";

const { color, duration, easing, material, radius, shadow } = vars;

const ahead = `calc(${duration.morph} * .7) ${easing.enter}`;
const behind = `calc(${duration.morph} * 2) ${easing.liquid}`;

/**
 * The mark that travels to the chosen one, on the variables of `useTravellingMark`. Its two ends move on
 * their own: the one in front sets off fast and stops at its place, the one behind follows and swings.
 * So the mark is drawn out on the way and squeezed as it lands, like a drop, and never leaves the bar.
 */
export const travellingDrop: StyleObject = {
  position: "absolute",
  top: "var(--mulbit-mark-y)",
  height: "var(--mulbit-mark-height)",
  left: "var(--mulbit-mark-x)",
  right: "calc(100% - var(--mulbit-mark-x) - var(--mulbit-mark-width))",
  // Never squeezed more than this, however far it came. The automatic margin below keeps the front end in place then.
  minWidth: "calc(var(--mulbit-mark-width) * .88)",
  zIndex: -1,
  borderRadius: radius.full,
  pointerEvents: "none",
  visibility: "hidden",
  "[data-mark] > &": { visibility: "visible" },
  "[data-mark=left] > &": { marginRight: "auto", transition: `left ${ahead}, right ${behind}, background-color ${duration.d4} ${easing.standard}` },
  "[data-mark=right] > &": { marginLeft: "auto", transition: `right ${ahead}, left ${behind}, background-color ${duration.d4} ${easing.standard}` },
};

const PLAIN = "@media (prefers-reduced-transparency: reduce), (prefers-contrast: more)";
const PLAIN_SETTING = '[data-mulbit-transparency="reduced"]';

/** The mark as something raised from its row. While it is held it clears up, for the lens above it. */
export const raisedDrop: StyleObject = {
  ...travellingDrop,
  "--mulbit-mark-fill": color.bg.onGlassRaised,
  background: "var(--mulbit-mark-fill)",
  boxShadow: `0 0 0 .5px ${material.rim.line}, ${shadow.glassControl}`,
  "[data-mark=still] > &": { transition: `background-color ${duration.d4} ${easing.standard}, box-shadow ${duration.d4} ${easing.standard}` },
  "[data-held] > &": { background: color.bg.transparent, boxShadow: shadow.none },
  "[data-disabled] > &": { background: color.bg.onGlassWeak, boxShadow: shadow.none },
  _forcedColors: { background: "Highlight", "[data-held] > &": { background: "Highlight" }, "[data-disabled] > &": { background: "none", outline: "1px solid GrayText" } },
  // There is no lens then.
  [PLAIN]: { "[data-held] > &": { background: "var(--mulbit-mark-fill)" } },
  [`${PLAIN_SETTING} [data-held] > &`]: { background: "var(--mulbit-mark-fill)" },
};

/** For a mark on a pane of glass: white on glass that has turned solid would not be seen. */
export const raisedFromPane: StyleObject = {
  [PLAIN]: {
    "--mulbit-mark-fill": color.bg.onGlassWeakPressed,
    boxShadow: shadow.none,
    "[data-held] > &": { background: "var(--mulbit-mark-fill)" },
  },
  [`${PLAIN_SETTING} &`]: { "--mulbit-mark-fill": color.bg.onGlassWeakPressed, boxShadow: shadow.none },
};

/** The label on the mark when the reader has colours of their own. */
export const onHighlight: StyleObject = { color: "HighlightText", forcedColorAdjust: "none" };

/** What the chosen one wears until the mark has been measured: on the server and in the first frame. */
export const unmarked = "[data-marked]:not([data-mark]) > &";

/** How far the lens reaches out over the mark on every side. */
const REACH = "5px";

/**
 * The lens a held mark turns into. It lies over the labels and bends them as it is dragged across. It is
 * `clear` glass, and not there at all while nothing is held.
 */
export const heldLens: StyleObject = {
  position: "absolute",
  top: `calc(var(--mulbit-mark-y) - ${REACH})`,
  left: `calc(var(--mulbit-mark-x) - ${REACH})`,
  width: `calc(var(--mulbit-mark-width) + ${REACH} * 2)`,
  height: `calc(var(--mulbit-mark-height) + ${REACH} * 2)`,
  zIndex: 1,
  borderRadius: radius.full,
  pointerEvents: "none",
  backdropFilter: `var(--mulbit-glass-lens) saturate(${material.saturate.clear})`,
  boxShadow: `0 0 0 .5px ${material.rim.line}, inset 0 0 8px ${material.glow.inner}, ${shadow.glassBar}`,
  opacity: 0,
  visibility: "hidden",
  // It grows to its own size and not beyond it: what a lens shows is blurred when it is enlarged.
  scale: ".86",
  transition: `opacity ${duration.d5} ${easing.standard}, visibility ${duration.d5}, scale ${duration.morph} ${easing.liquid}`,
  "[data-mark=left] > &, [data-mark=right] > &": {
    transition: `opacity ${duration.d5} ${easing.standard}, visibility ${duration.d5}, scale ${duration.morph} ${easing.liquid}, left ${ahead}`,
  },
  "[data-held] > &": { opacity: 1, visibility: "visible", scale: "1" },
  _reducedMotion: { scale: "1" },
  [`${PLAIN}, (forced-colors: active)`]: { display: "none" },
  [`${PLAIN_SETTING} &`]: { display: "none" },
};
