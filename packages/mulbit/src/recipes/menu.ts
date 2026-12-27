import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { corners, FOCUS_RING_TRANSITION, focusRing, iconSlot, popOut, presence, shield, text } from "./utils/index.ts";

const { color, dimension, duration, easing, radius, scale, zIndex } = vars;

/** The popup's radius less its padding is the radius of a row, so the fill of a row runs along the edge. */
const PADDING = dimension.x2_5;
const inner = (corner: string) => `calc(${corner} - ${PADDING})`;
/** The corners of a menu. They are the roundest there are, since the ends of its rows lie in them. */
const CORNER = `(${radius.r8} + ${dimension.x2})`;
/** A row of a finger's width, with nothing between it and the next one. */
const ROW = "42px";
/** In a menu with rows that can be ticked, the others leave the place of the tick free. */
const BESIDE_TICKS = "[role=presentation]:has([role=menuitemcheckbox],[role=menuitemradio]) &:not([role=menuitemcheckbox],[role=menuitemradio])";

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
      // It grows out of its button. This is for when there is none, or less motion is wanted.
      ...presence({ from: { scale: scale.enter } }),
      ...popOut.pane,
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
      ...popOut.content,
      flex: "0 1 auto",
      minHeight: 0,
      padding: PADDING,
      borderRadius: "inherit",
      cornerShape: "inherit",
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
    // Before the label, in a column of its own. Its place is kept while it is not there, so that nothing moves when it comes.
    check: {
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
    separator: { height: "1px", background: color.stroke.neutralSubtle, _forcedColors: { background: "CanvasText" } },
  },
  variants: {
    size: {
      medium: {
        popup: { minWidth: "250px", ...corners(`calc${CORNER}`) },
        groupLabel: { padding: `${dimension.x2} ${dimension.x3_5} ${dimension.x1}`, ...text("t3", "semibold") },
        item: {
          gap: dimension.x3,
          minHeight: ROW,
          padding: `${dimension.x2_5} ${dimension.x3_5}`,
          borderRadius: inner(CORNER),
          ...text("t5"),
          lineHeight: 1.375,
          "&:is([role=menuitemcheckbox],[role=menuitemradio])": { gap: dimension.x2_5, paddingInlineStart: dimension.x2 },
          [BESIDE_TICKS]: { paddingInlineStart: `calc(${dimension.x2} + ${dimension.x4} + ${dimension.x2_5})` },
        },
        icon: iconSlot("22px"),
        description: text("t3"),
        suffix: text("t4"),
        check: iconSlot(dimension.x4),
        chevron: iconSlot(dimension.x4_5),
        separator: { margin: `${dimension.x2_5} ${dimension.x3_5}` },
      },
      small: {
        popup: { minWidth: "190px", ...corners(radius.r7) },
        groupLabel: { padding: `${dimension.x1_5} ${dimension.x3} ${dimension.x1}`, ...text("t2", "semibold") },
        item: {
          gap: dimension.x2_5,
          minHeight: dimension.x9,
          padding: `${dimension.x2} ${dimension.x3}`,
          borderRadius: inner(radius.r7),
          ...text("t4"),
          "&:is([role=menuitemcheckbox],[role=menuitemradio])": { gap: dimension.x2, paddingInlineStart: dimension.x1_5 },
          [BESIDE_TICKS]: { paddingInlineStart: `calc(${dimension.x1_5} + ${dimension.x3_5} + ${dimension.x2})` },
        },
        icon: iconSlot(dimension.x4_5),
        description: text("t2"),
        suffix: text("t3"),
        check: iconSlot(dimension.x3_5),
        chevron: iconSlot(dimension.x4),
        separator: { margin: `${dimension.x1_5} ${dimension.x3}` },
      },
    },
    tone: {
      neutral: {},
      critical: { item: { color: color.fg.criticalContrast } },
    },
  },
  defaultVariants: { size: "medium", tone: "neutral" },
});
