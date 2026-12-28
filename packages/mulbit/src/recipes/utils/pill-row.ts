import { vars } from "../../generated/vars.ts";
import type { StyleObject } from "../../recipe/define.ts";
import { FOCUS_RING_TRANSITION, focusRing } from "./focus-ring.ts";
import { magnified, onHighlight, raisedDrop, raisedFromPane, underLens, unmarked } from "./travelling-drop.ts";
import { softSides } from "./overlay.ts";

const { color, dimension, duration, easing, material, radius } = vars;

/**
 * Items beside each other in a bar, of which one is chosen. The bar stays where it is, and the list scrolls in it
 * when there are more items than room.
 */
export const itemRow = {
  bar: { position: "relative", display: "flex", maxWidth: "100%", minWidth: 0 },
  list: {
    position: "relative",
    display: "flex",
    flex: "0 1 auto",
    minWidth: 0,
    overflowX: "auto",
    overflowY: "hidden",
    overscrollBehaviorX: "contain",
    scrollbarWidth: "none",
    isolation: "isolate",
    "&::-webkit-scrollbar": { display: "none" },
    // Only then: under a mask the mark would see nothing of the page.
    "&[data-overflowing]": softSides,
  },
  item: {
    ...focusRing("inside"),
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    margin: 0,
    border: 0,
    background: "none",
    whiteSpace: "nowrap",
    cursor: "pointer",
    userSelect: "none",
    transition: `color ${duration.color} ${easing.standard}, background-color ${duration.color} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
  },
  inner: { position: "relative", display: "inline-flex", alignItems: "center", gap: dimension.x1_5 },
} satisfies Record<string, StyleObject>;

/** What makes a pill of glass of such a row, with a drop that goes from one item to the other. */
export const pillRow = {
  bar: { "--mulbit-mark-reach": "9px", width: "fit-content", borderRadius: radius.full, isolation: "isolate" },
  // A layer and not the bar, so that the lens can lie over it: glass in glass would see no page.
  pane: { position: "absolute", inset: 0, zIndex: -2, borderRadius: "inherit" },
  // Where all of them fit, a drag sideways moves the mark and not the page.
  list: { padding: dimension.x0_5, borderRadius: "inherit", "&:not([data-overflowing])": { touchAction: "pan-y" } },
  mark: { ...raisedDrop, ...raisedFromPane },
  inner: magnified,
  item: {
    paddingInline: dimension.x4,
    borderRadius: radius.full,
    color: color.fg.onGlassMuted,
    _hover: { color: color.fg.onGlass },
    _selected: { color: color.fg.onGlass, _forcedColors: onHighlight },
    ...underLens(color.fg.onGlass, color.fg.onGlassMuted),
    "&:active:not([data-active],[aria-current=page],[data-disabled])": { background: color.bg.onGlassWeak },
    _disabled: { color: color.fg.onGlassDisabled, cursor: "not-allowed", _forcedColors: { color: "GrayText" } },
    [unmarked]: { _selected: { background: material.drop.markOnPane, _forcedColors: { background: "Highlight" } } },
  },
} satisfies Record<string, StyleObject>;
