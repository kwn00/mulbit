import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { FOCUS_RING_TRANSITION, focusRing, iconSlot, lineBox, text } from "./utils/index.ts";

const { color, dimension, duration, easing, scale } = vars;

/** `wide` is what an icon alone has: more room to the sides than above it, so that icons do not run together. */
const size = (item: string, wide: string, space: string, gap: string, step: "t3" | "t4" | "t5", icon: string) => ({
  root: { "--mulbit-button-group-item": lineBox(item, step), "--mulbit-button-group-wide": `max(${wide}, ${lineBox(item, step)})` },
  item: { ...text(step, "semibold"), _before: { width: space }, _after: { width: space } },
  icon: { ...iconSlot(icon), "&:not(:last-child)": { marginInlineEnd: gap, marginInlineStart: "-2px" } },
});

/** Part of the space around a label. Where there is little room it is given up before the label is cut. */
const give = { content: '""', flexGrow: 0, flexShrink: 9999 };

/** The pane is what a finger aims at, so an item reaches as far as its edge. */
const reach = {
  _before: {
    content: '""',
    position: "absolute",
    inset: `calc(${dimension.x1} * -1) -1px`,
    '[data-orientation="vertical"] > &': { inset: `-1px calc(${dimension.x1} * -1)` },
  },
};

export default defineSlotRecipe({
  name: "button-group",
  description: "서로 관련 있는 버튼을 유리판 하나에 모읍니다.",
  slots: ["root", "item", "icon", "text", "separator", "bar", "spacer"],
  base: {
    root: {
      display: "inline-flex",
      alignItems: "center",
      gap: dimension.x0_5,
      // Beside a long text it gives way until its items are as small as they get, and never less than they need.
      minWidth: "min-content",
      maxWidth: "100%",
      padding: dimension.x1,
      // Up and down scrolls the page, and to the side draws the glass along.
      touchAction: "pan-y pinch-zoom",
      // An item has the corners of the pane less its padding, whether the pane lies or stands.
      borderRadius: `calc(var(--mulbit-button-group-item) / 2 + ${dimension.x1})`,
      _vertical: { flexDirection: "column", alignItems: "stretch" },
    },
    item: {
      ...focusRing("inside"),
      position: "relative",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      flex: "0 1 auto",
      minWidth: "var(--mulbit-button-group-item)",
      height: "var(--mulbit-button-group-item)",
      margin: 0,
      paddingInline: dimension.x1_5,
      border: 0,
      borderRadius: "calc(var(--mulbit-button-group-item) / 2)",
      color: color.fg.onGlass,
      background: color.bg.transparent,
      textDecoration: "none",
      userSelect: "none",
      cursor: "pointer",
      transition: `background-color ${duration.color} ${easing.standard}, scale ${duration.morph} ${easing.liquid}, ${FOCUS_RING_TRANSITION}`,
      _before: give,
      _after: give,
      _vertical: { flex: "none" },
      _hover: { background: color.bg.onGlassWeak },
      _open: { background: color.bg.onGlassWeakPressed },
      _pressed: { background: color.bg.onGlassWeakPressed, _forcedColors: { outline: "2px solid Highlight" } },
      _active: { background: color.bg.onGlassWeakPressed, scale: scale.pressSink },
      _disabled: { color: color.fg.onGlassDisabled, cursor: "not-allowed", _forcedColors: { color: "GrayText" } },
    },
    icon: reach,
    // One line that is cut, as with `truncate`. That would ask for the whole label as the least width of the group.
    text: { minWidth: 0, display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: "1", overflow: "hidden", wordBreak: "break-all", ...reach },
    separator: {
      flexShrink: 0,
      background: color.stroke.neutralWeak,
      _vertical: { alignSelf: "stretch", width: "1px", marginBlock: dimension.x2, marginInline: dimension.x0_5 },
      _horizontal: { height: "1px", marginInline: dimension.x2, marginBlock: dimension.x0_5 },
      _forcedColors: { background: "CanvasText" },
    },
    // Several panes in one row. What shows between them can be pressed.
    bar: {
      display: "flex",
      alignItems: "center",
      gap: dimension.x2,
      minWidth: 0,
      pointerEvents: "none",
      "& > *": { pointerEvents: "auto" },
      // A group gives way before a button of its own does. Without one the buttons have to.
      "&:not(:has(> [role=group])) > *": { flexShrink: 1 },
      _vertical: { flexDirection: "column" },
    },
    spacer: { flex: "1 1 0", alignSelf: "stretch", minWidth: dimension.x2, minHeight: dimension.x2, "&&": { pointerEvents: "none" } },
  },
  variants: {
    size: {
      small: size(dimension.x7, dimension.x10, dimension.x1, dimension.x1, "t3", dimension.x4),
      medium: size(dimension.x9, dimension.x12, dimension.x2, dimension.x1_5, "t4", dimension.x5),
      large: size(dimension.x11, dimension.x14, dimension.x3, dimension.x1_5, "t5", dimension.x6),
    },
    layout: {
      withText: { item: { _vertical: { justifyContent: "flex-start" } } },
      iconOnly: {
        item: {
          // Asks for the wider one, and says that the other will do. A `width` would be the least there is.
          display: "inline-grid",
          justifyItems: "center",
          gridTemplateColumns: "minmax(var(--mulbit-button-group-item), var(--mulbit-button-group-wide))",
          paddingInline: 0,
          "&::before, &::after": { content: "none" },
          // Alone on its pane it makes it round.
          "&:only-child": { gridTemplateColumns: "var(--mulbit-button-group-item)" },
          _vertical: { gridTemplateColumns: "auto" },
        },
      },
    },
  },
  // An icon alone is larger than one beside a label.
  compoundVariants: ([["small", dimension.x5], ["medium", dimension.x6], ["large", dimension.x7]] as const).map(([size, icon]) => ({
    size,
    layout: "iconOnly" as const,
    css: { icon: iconSlot(icon) },
  })),
  defaultVariants: { size: "medium", layout: "withText" },
});
