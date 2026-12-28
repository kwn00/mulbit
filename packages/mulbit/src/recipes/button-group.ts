import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { FOCUS_RING_TRANSITION, focusRing, iconSlot, lineBox, text } from "./utils/index.ts";

const { color, dimension, duration, easing, scale } = vars;

/**
 * `wide` is what an icon alone has: more room to the sides than above it, so that icons do not run together. It gives
 * way until it is as wide as `item`, which does not grow with the letters, as an icon does not either.
 */
const size = (item: string, wide: string, space: string, gap: string, step: "t3" | "t4" | "t5", icon: string, button: string) => ({
  root: {
    "--mulbit-button-group-item": lineBox(item, step),
    "--mulbit-button-group-wide": `max(${wide}, ${lineBox(item, step)})`,
    "--mulbit-button-group-least": item,
  },
  item: { ...text(step, "semibold"), _before: { width: space }, _after: { width: space } },
  icon: { ...iconSlot(icon), "&:not(:last-child)": { marginInlineEnd: gap, marginInlineStart: "-2px" } },
  button: { "--mulbit-button-group-button": button },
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
  slots: ["root", "item", "icon", "text", "separator", "bar", "button", "spacer"],
  base: {
    root: {
      display: "inline-flex",
      alignItems: "center",
      gap: dimension.x0_5,
      // Beside a long text it gives way until its items are as small as they get, and never less than they need.
      minWidth: "min-content",
      maxWidth: "100%",
      // What it is alone in, such as a cell of a table, asks for the whole of its labels.
      "&:where(:only-child)": { width: "max-content" },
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
    // One line that is cut, as with `truncate`. That would ask for the whole label as the least width of the group. In
    // the middle of its box the line would lose the end of its dots.
    text: { minWidth: 0, display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: "1", overflow: "hidden", textAlign: "start", wordBreak: "break-all", ...reach },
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
      // At its end is the button that matters most, which has to stay in the window. So the groups give way first, until
      // their icons are as narrow as one can still aim at, and then the buttons.
      "& > :not([role=group])": { flexShrink: 1 },
      "& > [role=group]": { flexShrink: 9999, "--mulbit-button-group-least": dimension.x6 },
      _vertical: { flexDirection: "column" },
    },
    // How narrow a button of a bar can get. Beside groups that have given way already there is no other room to get than
    // that of a label. Without any it keeps to what the button asks for, which is more with large letters.
    button: {
      "--mulbit-button-group-button": dimension.x8,
      ":has(> [role=group]) > &": { minWidth: "var(--mulbit-button-group-button)" },
    },
    spacer: { flex: "1 1 0", alignSelf: "stretch", minHeight: dimension.x2, "&&": { pointerEvents: "none" } },
  },
  variants: {
    size: {
      small: size(dimension.x7, dimension.x10, dimension.x1, dimension.x1, "t3", dimension.x4, dimension.x9),
      medium: size(dimension.x9, dimension.x12, dimension.x2, dimension.x1_5, "t4", dimension.x5, dimension.x11),
      large: size(dimension.x11, dimension.x14, dimension.x3, dimension.x1_5, "t5", dimension.x6, dimension.x11),
    },
    layout: {
      withText: { item: { _vertical: { justifyContent: "flex-start" } } },
      iconOnly: {
        item: {
          // Asks for the wider one, and says that less will do. A `width` would be the least there is.
          display: "inline-grid",
          justifyItems: "center",
          minWidth: "var(--mulbit-button-group-least)",
          gridTemplateColumns: "minmax(0, var(--mulbit-button-group-wide))",
          paddingInline: 0,
          "&::before, &::after": { content: "none" },
          // Alone on its pane it makes it round.
          "&:only-child": { gridTemplateColumns: "minmax(0, var(--mulbit-button-group-item))" },
          _vertical: { minWidth: "var(--mulbit-button-group-item)", gridTemplateColumns: "auto" },
        },
        // It need not be round where the letters are large and there is little room, as its icon is no larger.
        button: { "&&": { minWidth: "var(--mulbit-button-group-button)" } },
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
