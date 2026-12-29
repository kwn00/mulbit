import { vars } from "../../generated/vars.ts";
import type { StyleObject } from "../../recipe/define.ts";
import { DROP_COLOR, dropLens, LIFTED_LENS } from "./liquid.ts";
import { PLAIN, PLAIN_SETTING } from "./plain.ts";

const { color, duration, easing, material, radius, shadow } = vars;
const { drop } = material;

/**
 * The mark that travels to the chosen one, on the variables of `useTravellingMark`. The layout always has it at
 * the chosen one. On its way, and while it is held, it is drawn somewhere else, drawn out or squeezed.
 */
export const travellingDrop: StyleObject = {
  position: "absolute",
  top: "var(--mulbit-mark-y)",
  height: "var(--mulbit-mark-height)",
  left: "var(--mulbit-mark-x)",
  width: "var(--mulbit-mark-width)",
  transform: "var(--mulbit-drop-fill, none)",
  zIndex: -1,
  borderRadius: radius.full,
  pointerEvents: "none",
  visibility: "hidden",
  // As what it is in: `visible` would show it on a page that is hidden around it.
  "[data-mark] > &": { visibility: "inherit" },
};

/** The mark as something raised from its row. As it is lifted it fades, and the lens above the row takes its place. */
export const raisedDrop: StyleObject = {
  ...travellingDrop,
  "--mulbit-mark-fill": drop.mark,
  _onGlass: { "--mulbit-mark-fill": drop.markOnGlass },
  background: "var(--mulbit-mark-fill)",
  boxShadow: drop.markRim,
  opacity: "var(--mulbit-drop-veil, 1)",
  transition: DROP_COLOR,
  "[data-disabled] > &": { boxShadow: shadow.none },
  _forcedColors: { background: "Highlight", "[data-disabled] > &": { background: "none", outline: "1px solid GrayText" } },
};

/** Not in WebKit, which blurs the letters that lie on the mark along with the page. Firefox has not been looked at. */
const LAYERS = "@supports not ((-webkit-nbsp-mode: normal) or (-moz-orient: inline))";
const PLAIN_MARK: StyleObject = { "--mulbit-mark-fill": color.bg.onGlassWeakPressed, backdropFilter: "none" };
/**
 * For a mark on a pane of glass. The pane is bright already, so the mark is a shade darker, and flat: no line and no
 * light of its own. What lies behind it is blurred once more, so that it is told from the glass beside it by that as
 * well where the page is full of detail. Nothing around it may have a mask, or there would be no page to blur.
 */
export const raisedFromPane: StyleObject = {
  "--mulbit-mark-fill": drop.markOnPane,
  boxShadow: shadow.none,
  [LAYERS]: { backdropFilter: "blur(8px)" },
  // In a dialog or a sheet it would see no page, but only the film of its own row, and lay that over itself once more.
  _onGlass: { "--mulbit-mark-fill": drop.markOnPane, backdropFilter: "none" },
  "@media (prefers-reduced-transparency: reduce), (prefers-contrast: more)": PLAIN_MARK,
  [`${PLAIN_SETTING} &`]: PLAIN_MARK,
};

/** The label on the mark when the reader has colours of their own. The colour of a pointer over it must not take its place. */
export const onHighlight: StyleObject = { color: "HighlightText", forcedColorAdjust: "none", _hover: { color: "HighlightText" } };

/** The colours of the items while the lens is held or on its way: what lies under it is the one. They come after that of the chosen item. */
export const underLens = (one: string, others: string): StyleObject => ({
  ":has(> [data-under]) > &:not([data-under],:disabled,[data-disabled],[aria-disabled=true])": { color: others, _forcedColors: { color: "CanvasText" } },
  "&[data-under]": { color: one, _forcedColors: onHighlight },
});

/** What the chosen one wears until the mark has been measured: on the server and in the first frame. */
export const unmarked = "[data-marked]:not([data-mark]) > &";
const flat = (fill: string) => `linear-gradient(${fill}, ${fill})`;
/** What it wears: a picture and not a colour, which would take its time to go and lie over the mark for as long. */
export const worn = (fill: string): StyleObject => ({ background: flat(fill), _forcedColors: { background: flat("Highlight") } });

/** How far the lens reaches out over the mark: to the sides, and above and below. A row that is low beside its mark sets it. */
const REACH = { x: "9px", y: "var(--mulbit-mark-reach, 7px)" };
const HEIGHT = `(var(--mulbit-mark-height) + ${REACH.y} * 2)`;

/**
 * The lens a mark turns into while it is held or on its way. It lies over the labels and the edges of the row,
 * which show through it, bent at its rim. There is nothing of it at rest. What scrolls under it says how far
 * with `--mulbit-mark-scroll`.
 */
export const heldLens: StyleObject = {
  ...dropLens("prism"),
  position: "absolute",
  top: `calc(var(--mulbit-mark-y) - ${REACH.y})`,
  // At rest it waits where it cannot make the page any wider.
  left: 0,
  width: `calc(var(--mulbit-mark-width) + ${REACH.x} * 2)`,
  height: `calc${HEIGHT}`,
  "--mulbit-drop-cap": `calc(${HEIGHT} / 2)`,
  zIndex: 1,
  "[data-lifted] &": { ...LIFTED_LENS, left: `calc(var(--mulbit-mark-x) - var(--mulbit-mark-scroll, 0px) - ${REACH.x})` },
};

/** What lies under the lens is a little larger, as in a magnifying glass. For what is written in an item. */
export const magnified: StyleObject = {
  transition: `scale ${duration.d3} ${easing.standard}`,
  "[data-under] > &": { scale: "1.1" },
  _reducedMotion: { transition: "none", "[data-under] > &": { scale: "1" } },
  [PLAIN]: { "[data-under] > &": { scale: "1" } },
  [`${PLAIN_SETTING} [data-under] > &`]: { scale: "1" },
};

/**
 * The surface of a row that the lens makes smaller, as an element of its own with `data-drop-track`. It draws
 * the row twice: what is outside the lens, and its smaller picture inside. `fill` is what the surface looks like.
 */
export const sunkenTrack = (fill: StyleObject): StyleObject => {
  const layer: StyleObject = { content: '""', position: "absolute", inset: 0, borderRadius: "inherit", ...fill };
  return {
    position: "absolute",
    inset: 0,
    zIndex: -2,
    borderRadius: "inherit",
    pointerEvents: "none",
    _before: { ...layer, clipPath: "var(--mulbit-drop-out, none)" },
    _after: {
      ...layer,
      display: "none",
      // Nothing of it when there is no lens.
      clipPath: "var(--mulbit-drop-in, inset(50%))",
      transform: "var(--mulbit-drop-sunk, none)",
      "[data-lifted] &": { display: "block" },
    },
  };
};
