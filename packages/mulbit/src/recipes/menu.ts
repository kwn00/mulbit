import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { FOCUS_RING_TRANSITION, focusRing, iconSlot, presence, shield, text } from "./utils/index.ts";

const { color, dimension, duration, easing, radius, zIndex } = vars;

/** The popup's radius less its padding is the radius of a row, so the fill of a row runs along the edge. */
const PADDING = dimension.x2;

export default defineSlotRecipe({
  name: "menu",
  description: "버튼을 누르면 그 자리에서 자라나는 명령 목록입니다.",
  slots: [
    "positioner",
    "popup",
    "list",
    "group",
    "groupLabel",
    "item",
    "icon",
    "text",
    "label",
    "description",
    "suffix",
    "check",
    "chevron",
    "separator",
  ],
  base: {
    positioner: { zIndex: zIndex.popup, outline: "none", ...shield },
    popup: {
      ...presence({ from: { scale: ".7" }, enter: duration.morph, easing: easing.liquid }),
      // It wells up out of the corner next to its button. The drop is seen before it has its size.
      transition: `opacity ${duration.enter} ${easing.enter}, scale ${duration.morph} ${easing.liquid}`,
      transformOrigin: "var(--transform-origin)",
      display: "flex",
      flexDirection: "column",
      maxWidth: "min(320px, var(--available-width))",
      maxHeight: "min(480px, var(--available-height))",
      _focusVisible: { outlineStyle: "none" },
      "&[hidden]": { display: "none" },
    },
    // The rows scroll in here and not in the popup, whose rim would scroll along. They fade out over the
    // padding, which has nothing in it unless they are scrolled.
    list: {
      flex: "0 1 auto",
      minHeight: 0,
      padding: PADDING,
      borderRadius: "inherit",
      overflowY: "auto",
      overscrollBehavior: "contain",
      scrollPaddingBlock: PADDING,
      scrollbarWidth: "thin",
      scrollbarColor: `${color.bg.onGlassWeakPressed} transparent`,
      mask: `linear-gradient(transparent, #000 ${PADDING}, #000 calc(100% - ${PADDING}), transparent)`,
    },
    group: {},
    groupLabel: { color: color.fg.onGlassMuted, wordBreak: "keep-all" },
    item: {
      ...focusRing("inside"),
      position: "relative",
      display: "flex",
      alignItems: "center",
      color: color.fg.onGlass,
      textDecoration: "none",
      cursor: "pointer",
      userSelect: "none",
      // The fill is there at once and leaves softly, so it never lags behind the pointer.
      transition: `background-color ${duration.color} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
      _open: { background: color.bg.onGlassWeak },
      _highlighted: {
        background: color.bg.onGlassWeak,
        transitionDuration: "0ms",
        _forcedColors: { background: "Highlight", color: "HighlightText", forcedColorAdjust: "none" },
      },
      _active: { background: color.bg.onGlassWeakPressed },
      _disabled: {
        color: color.fg.onGlassDisabled,
        background: "none",
        cursor: "not-allowed",
        _forcedColors: { color: "GrayText" },
      },
      // A ring that is transparent is drawn all the same in these colours, around every row.
      _forcedColors: { outlineColor: "Canvas", _focusVisible: { outlineColor: "Highlight" } },
    },
    icon: {},
    text: { flex: "1 1 auto", minWidth: 0 },
    label: { display: "block", wordBreak: "keep-all", overflowWrap: "anywhere" },
    description: {
      display: "block",
      marginTop: "1px",
      color: color.fg.onGlassMuted,
      wordBreak: "keep-all",
      overflowWrap: "anywhere",
      textWrap: "pretty",
      "[data-disabled] &": { color: "inherit" },
      _forcedColors: { color: "inherit" },
    },
    suffix: {
      flexShrink: 0,
      paddingInlineStart: dimension.x3,
      color: color.fg.onGlassMuted,
      fontVariantNumeric: "tabular-nums",
      "[data-disabled] &": { color: "inherit" },
      _forcedColors: { color: "inherit" },
    },
    // Its place is kept while it is not there, so that nothing moves when it comes.
    check: {
      marginInlineEnd: "-3px",
      opacity: 0,
      scale: ".6",
      transition: `opacity ${duration.color} ${easing.standard}, scale ${duration.morph} ${easing.liquid}`,
      _checked: { opacity: 1, scale: "1" },
    },
    chevron: {
      color: color.fg.onGlassMuted,
      marginInlineEnd: "-5px",
      _rtl: { transform: "scaleX(-1)" },
      _forcedColors: { color: "inherit" },
    },
    separator: { height: "1px", background: color.stroke.neutralWeak, _forcedColors: { background: "CanvasText" } },
  },
  variants: {
    size: {
      medium: {
        popup: { minWidth: "220px", borderRadius: radius.r6 },
        groupLabel: { padding: `${dimension.x2} ${dimension.x3} ${dimension.x1}`, ...text("t3", "semibold") },
        item: { gap: dimension.x3, minHeight: dimension.x11, padding: `${dimension.x2_5} ${dimension.x3}`, borderRadius: radius.r4, ...text("t5") },
        icon: iconSlot(dimension.x5),
        description: text("t3"),
        suffix: text("t4"),
        check: iconSlot(dimension.x5),
        chevron: iconSlot(dimension.x4_5),
        separator: { margin: `${dimension.x1_5} ${dimension.x3}` },
      },
      small: {
        popup: { minWidth: "180px", borderRadius: radius.r5 },
        groupLabel: { padding: `${dimension.x1_5} ${dimension.x2_5} ${dimension.x1}`, ...text("t2", "semibold") },
        item: { gap: dimension.x2, minHeight: dimension.x9, padding: `${dimension.x2} ${dimension.x2_5}`, borderRadius: radius.r3, ...text("t4") },
        icon: iconSlot(dimension.x4_5),
        description: text("t2"),
        suffix: text("t3"),
        check: iconSlot(dimension.x4),
        chevron: iconSlot(dimension.x4),
        separator: { margin: `${dimension.x1} ${dimension.x2_5}` },
      },
    },
    tone: {
      neutral: {},
      critical: { item: { color: color.fg.criticalContrast } },
    },
  },
  defaultVariants: { size: "medium", tone: "neutral" },
});
