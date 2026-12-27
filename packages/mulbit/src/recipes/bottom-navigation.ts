import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { FOCUS_RING_TRANSITION, focusRing, heldLens, iconSlot, onHighlight, raisedDrop, raisedFromPane, resetButton, text, truncate, unmarked } from "./utils/index.ts";

const { color, dimension, duration, easing, radius, zIndex } = vars;

/** An item: the icon, a gap and the label, one above the other. */
const ICON = dimension.x6;
const GAP = "3px";
const LINE = vars.lineHeight.t1;
/** It grows with the label when the reader has larger letters. */
const HEIGHT = `max(${dimension.x16}, calc(${ICON} + ${GAP} + ${LINE} + ${dimension.x5}))`;

/** The badge starts here, from the start of the icon, and has its middle this far below the top of it. */
const BADGE = { start: dimension.x4, middle: "3px" };
/** Cuts a badge out of the icon beneath it, just as it does itself when it holds the icon. */
const cutOut = (kind: "dot" | "count", size: string) => {
  const hole = (x: string) => `radial-gradient(circle calc(${size} / 2 + 2px) at ${x} ${BADGE.middle}, #0000 calc(100% - .5px), #000)`;
  return {
    [`:has(> * > .mulbit-notification-badge__root--kind_${kind}[data-shown]) > &`]: {
      mask: hole(`calc(${BADGE.start} + ${size} / 2)`),
      _rtl: { mask: hole(`calc(100% - ${BADGE.start} - ${size} / 2)`) },
    },
  };
};
const PRESSED = ":active:not([aria-current=page],[aria-disabled=true]) > &";
const besides = (side: "left" | "right") => `max(${dimension.dockGap}, env(safe-area-inset-${side}))`;

export default defineSlotRecipe({
  name: "bottom-navigation",
  description: "앱의 가장 큰 갈래 사이를 오가는, 화면 아래에 떠 있는 유리 독입니다.",
  slots: ["root", "dock", "pane", "indicator", "item", "icon", "glyph", "badge", "label", "lens", "iconButton"],
  base: {
    root: {
      display: "flex",
      justifyContent: "center",
      gap: dimension.x2,
      // What shows between and beside the panes of glass can be pressed.
      pointerEvents: "none",
      "& > *": { pointerEvents: "auto" },
    },
    dock: {
      position: "relative",
      display: "grid",
      gridAutoFlow: "column",
      // As wide as each other, and all narrower when the screen is.
      gridAutoColumns: "minmax(0, 88px)",
      flex: "0 1 auto",
      minWidth: 0,
      minHeight: HEIGHT,
      padding: dimension.x1,
      borderRadius: radius.full,
      isolation: "isolate",
      touchAction: "pan-y",
    },
    // A layer and not the dock, so that the lens can lie over it: glass in glass would see no page.
    pane: { position: "absolute", inset: 0, zIndex: -2, borderRadius: "inherit" },
    indicator: { ...raisedDrop, ...raisedFromPane },
    item: {
      ...resetButton,
      ...focusRing("inside"),
      position: "relative",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: GAP,
      minWidth: 0,
      paddingInline: dimension.x1,
      borderRadius: radius.full,
      ...text("t1", "semibold"),
      textAlign: "center",
      color: color.fg.onGlassMuted,
      userSelect: "none",
      WebkitTouchCallout: "none",
      transition: `color ${duration.color} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
      "&:not([aria-current])": { _hover: { color: color.fg.onGlass } },
      _selected: { color: color.fg.onGlass, _forcedColors: onHighlight },
      // While the lens is dragged, what lies under it is the one.
      ":has(> [data-under]) > &:not([data-under])": { color: color.fg.onGlassMuted },
      "&[data-under]": { color: color.fg.onGlass },
      _disabled: { color: color.fg.onGlassDisabled, cursor: "not-allowed", _forcedColors: { color: "GrayText" } },
      [unmarked]: { _selected: { background: color.bg.onGlassRaised } },
    },
    icon: {
      position: "relative",
      display: "grid",
      flexShrink: 0,
      transition: `scale ${duration.morph} ${easing.liquid}`,
      [PRESSED]: { scale: "0.86", transition: `scale ${duration.press} ${easing.standard}` },
      _reducedMotion: { [PRESSED]: { scale: "1" } },
      ...cutOut("dot", dimension.x2),
      ...cutOut("count", "1.125rem"),
    },
    // Both drawings lie on each other, and the one that is not meant is not seen.
    glyph: {
      ...iconSlot(ICON),
      gridArea: "1 / 1",
      transition: `opacity ${duration.color} ${easing.standard}`,
      "&[data-off]": { opacity: 0 },
    },
    // On the corner of the icon. It comes after the label, so that it is read after it.
    badge: {
      position: "absolute",
      top: `calc(50% - (${ICON} + ${GAP} + ${LINE}) / 2 + ${BADGE.middle})`,
      // It grows away from the icon.
      insetInlineStart: `calc(50% - ${ICON} / 2 + ${BADGE.start})`,
      translate: "0 -50%",
      display: "inline-flex",
      pointerEvents: "none",
    },
    label: { ...truncate, maxWidth: "100%" },
    lens: heldLens,
    iconButton: {
      ...focusRing(),
      appearance: "none",
      margin: 0,
      padding: 0,
      border: 0,
      textDecoration: "none",
      display: "grid",
      placeItems: "center",
      flexShrink: 0,
      alignSelf: "stretch",
      minWidth: HEIGHT,
      minHeight: HEIGHT,
      borderRadius: radius.full,
      userSelect: "none",
      transition: `scale ${duration.morph} ${easing.liquid}, --mulbit-glass-glow ${duration.press} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
      _disabled: { color: color.fg.onGlassDisabled, background: color.bg.disabled, cursor: "not-allowed", _forcedColors: { color: "GrayText", border: "1px solid GrayText" } },
    },
  },
  variants: {
    position: {
      fixed: {
        root: {
          position: "fixed",
          insetInline: 0,
          bottom: `max(${dimension.dockGap}, env(safe-area-inset-bottom))`,
          zIndex: zIndex.bar,
          paddingLeft: besides("left"),
          paddingRight: besides("right"),
          // How much of the bottom of the screen is taken, for what else is put there.
          ":root:has(&)": { "--mulbit-dock-space": `calc(${HEIGHT} + ${dimension.x2})` },
        },
      },
      static: {},
    },
    tone: {
      neutral: {},
      brand: {
        item: {
          _selected: { color: color.fg.brandContrast, _forcedColors: onHighlight },
          "&[data-under]": { color: color.fg.brandContrast },
        },
      },
    },
  },
  defaultVariants: { position: "fixed", tone: "neutral" },
});
