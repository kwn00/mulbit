import { vars } from "../../generated/vars.ts";
import type { StyleObject } from "../../recipe/define.ts";
import { FOCUS_RING_TRANSITION, focusRing } from "./focus-ring.ts";
import { touchTarget } from "./icon.ts";
import { resetButton } from "./text.ts";

const { color, dimension, duration, easing, material, radius, scale, zIndex } = vars;

/**
 * Where what covers the page lies. One that opens out of something that floats itself, a menu or a
 * popover, has to be over it: it comes later in the document, so the same level is enough.
 */
export const overlayLevel: StyleObject = {
  zIndex: zIndex.overlay,
  "[data-base-ui-portal] [data-base-ui-portal] > &": { zIndex: zIndex.popup },
};

/** Holds a pane in the middle of the screen and never lets it grow out of it. */
export const centred: StyleObject = {
  ...overlayLevel,
  position: "fixed",
  inset: 0,
  display: "grid",
  gridTemplate: "minmax(0, 1fr) / minmax(0, 1fr)",
  placeItems: "center",
  paddingBlock: `max(${dimension.x4}, env(safe-area-inset-top)) max(${dimension.x4}, env(safe-area-inset-bottom))`,
  paddingInline: `max(${dimension.x4}, env(safe-area-inset-left), env(safe-area-inset-right))`,
  "&[hidden]": { display: "none" },
};

/** Of a short row not much more would be left to see. */
const soft = (side: "left" | "right") => `min(var(--mulbit-fade-${side}, 0px), 25%)`;
/**
 * What goes on beyond an end of a row that scrolls sideways fades out there, with `useOverflowFade`. Not for a row
 * with glass in it, which the mask would cut off from the page.
 */
export const softSides: StyleObject = {
  mask: `linear-gradient(to right, transparent, #000 ${soft("left")}, #000 calc(100% - ${soft("right")}), transparent)`,
};

/**
 * What scrolls inside a pane, `inset` away from its sides, with `useSoftEdges`: it dissolves where it goes
 * on. The mask is on the content only. On the pane, or on anything with glass in it, it would cut the
 * glass off from the page.
 *
 * With `controls` in it there is more room below as long as all of it fits. What a finger can touch of a small one goes
 * further than what is seen of it, and a last row of them would be something to scroll to.
 */
export const softScroll = (inset: string, { controls = false } = {}): StyleObject => ({
  ...focusRing("inside"),
  flex: "0 1 auto",
  minHeight: 0,
  overflowX: "hidden",
  overflowY: "auto",
  overscrollBehavior: "contain",
  scrollPaddingBlock: dimension.x8,
  wordBreak: "keep-all",
  overflowWrap: "anywhere",
  scrollbarWidth: "thin",
  scrollbarColor: `${color.fg.disabled} transparent`,
  // Room for the focus rings of what is in it, which scrolling would cut, and for its own.
  paddingBlock: dimension.x1,
  marginBlock: `calc(${dimension.x1} * -1)`,
  ...(controls && { "&:not([data-overflow])": { paddingBottom: dimension.x3, marginBottom: `calc(${dimension.x3} * -1)` } }),
  paddingInline: dimension.x3,
  marginInline: `calc(${inset} - ${dimension.x3})`,
  borderRadius: radius.r3,
  // A transparent outline is painted there, and this one would be a box around plain text.
  _forcedColors: { outline: "none", _focusVisible: { outline: "2px solid Highlight" } },
  "&[data-overflow]": {
    mask: "linear-gradient(transparent, #000 var(--mulbit-edge-start, 0px), #000 calc(100% - var(--mulbit-edge-end, 0px)), transparent)",
  },
});

/**
 * Two answers side by side. As soon as one of them needs more than its half they lie one over the
 * other, and the one that goes on is on top: `wrap-reverse` turns the lines round and not the row. One that is longer
 * than all of the width, as with large letters, goes on in another line. Only one that lies in the footer itself: in a
 * box of the page a button keeps its height, and its label the dots at its end.
 */
export const answers: StyleObject = {
  display: "flex",
  flexWrap: "wrap-reverse",
  flexShrink: 0,
  gap: dimension.x2,
  // Weightier than the class of a button, which has a smaller least width.
  "& > :nth-child(n)": { flex: `1 1 calc(50% - ${dimension.x2} / 2)`, minWidth: "fit-content" },
  // As high as it was with one line, and with as much above and below them with more. Without `alignSelf` it would be as high as what is beside it.
  "& > .mulbit-action-button__root:not(.mulbit-action-button__root--layout_iconOnly)": { alignSelf: "flex-start", height: "auto", minHeight: "var(--mulbit-button-height)", paddingBlock: ".25lh" },
  "& > .mulbit-action-button__root .mulbit-action-button__text": { whiteSpace: "normal", wordBreak: "keep-all", overflowWrap: "anywhere", textAlign: "center", textWrap: "balance" },
};

/** The round button in the corner of a pane. */
export const cornerButton = (inset: string, size: string): StyleObject => ({
  ...resetButton,
  ...focusRing(),
  ...touchTarget(),
  position: "absolute",
  top: inset,
  insetInlineEnd: inset,
  zIndex: 1,
  display: "grid",
  placeItems: "center",
  width: size,
  height: size,
  borderRadius: radius.full,
  color: color.fg.onGlassMuted,
  background: color.bg.onGlassWeak,
  userSelect: "none",
  transition: `scale ${duration.press} ${easing.standard}, background-color ${duration.color} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
  _hover: { background: color.bg.onGlassWeakPressed },
  _active: { background: color.bg.onGlassWeakPressed, scale: scale.pressSink },
  _forcedColors: { outline: "1px solid ButtonText", _focusVisible: { outline: "2px solid Highlight" } },
});

/** Keeps the first line of the header clear of that button. The lines under it may have the whole width. */
export const besideCorner = (room: string, height: string) => ({
  header: { minHeight: height },
  title: { paddingInlineEnd: room },
  description: { "&:first-child": { paddingInlineEnd: room } },
});

/**
 * For the positioner of what can be `modal` without a backdrop to see. Base UI puts an invisible one before it, which
 * has to be over the bars of the page as well, or they could still be pressed.
 */
export const shield: StyleObject = { '[role="presentation"]:has(+ &)': { zIndex: zIndex.popup } };

/**
 * For a popup with `usePopOut`, which grows out of what opened it. `pane` goes on the popup and `content` on its
 * one child. While it moves, the pane has a size of its own at every moment and the content keeps the size it
 * will have in the end. The pane is brighter at first: it is lit from the press that opened it.
 */
export const popOut = {
  pane: {
    "&[data-popping]": { position: "absolute", overflow: "clip", transition: "none" },
    _after: {
      content: '""',
      position: "absolute",
      inset: 0,
      zIndex: -1,
      borderRadius: "inherit",
      cornerShape: "inherit",
      background: material.glow.press,
      opacity: 0,
      pointerEvents: "none",
      _forcedColors: { display: "none" },
    },
  },
  content: {
    "[data-popping] > &": {
      position: "absolute",
      top: 0,
      left: 0,
      flex: "none",
      width: "var(--mulbit-pop-width)",
      height: "var(--mulbit-pop-height)",
      maxWidth: "none",
      maxHeight: "none",
      transformOrigin: "0 0",
    },
    "[data-popping=blurred] > &": { pointerEvents: "none" },
  },
} satisfies Record<string, StyleObject>;

/**
 * The corners of a pane that is a column of rows. A filled row is a pill, and the corner of the pane has the same middle
 * as the end of that pill, so their edges are equally far apart all the way round. Both are round: a smooth corner starts
 * further out than the pill does.
 */
export const rowCorners = (padding: string, row: string) => ({
  pane: { "--mulbit-corner": `calc(${padding} + ${row} / 2)`, borderRadius: "var(--mulbit-corner)", cornerShape: "round" },
  row: { borderRadius: `calc(${row} / 2)` },
});
