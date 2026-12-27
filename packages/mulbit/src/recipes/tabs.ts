import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { disabledText, FOCUS_RING_TRANSITION, focusRing, heldLens, iconSlot, itemRow, lineBox, pillRow, text, travellingDrop, unmarked } from "./utils/index.ts";

const { color, dimension, radius } = vars;

/** Under the open tab. */
const LINE = color.stroke.neutralContrast;

const size = (height: string, step: "t4" | "t5", icon: string) => ({
  trigger: { minHeight: lineBox(height, step), ...text(step, "semibold") },
  icon: iconSlot(icon),
});

export default defineSlotRecipe({
  name: "tabs",
  description: "한 화면에서 서로 다른 내용으로 옮겨 다닙니다.",
  slots: ["root", "bar", "pane", "list", "indicator", "trigger", "inner", "icon", "badge", "lens", "content"],
  base: {
    root: { minWidth: 0 },
    bar: itemRow.bar,
    pane: pillRow.pane,
    list: itemRow.list,
    indicator: travellingDrop,
    trigger: itemRow.item,
    inner: itemRow.inner,
    icon: {},
    badge: { display: "inline-flex", alignItems: "center" },
    lens: heldLens,
    content: { ...focusRing(), borderRadius: radius.r1, transition: FOCUS_RING_TRANSITION, "&[hidden]": { display: "none" } },
  },
  variants: {
    variant: {
      line: {
        bar: { boxShadow: `inset 0 -1px ${color.stroke.neutralWeak}` },
        list: { gap: dimension.x1 },
        indicator: { top: "auto", bottom: 0, height: "2px", zIndex: "auto", background: LINE, _forcedColors: { background: "Highlight" } },
        trigger: {
          paddingInline: dimension.x3,
          borderRadius: radius.r3,
          color: color.fg.neutralMuted,
          _onGlass: { color: color.fg.onGlassMuted },
          _hover: { color: color.fg.neutral },
          _selected: { color: color.fg.neutral },
          "&:active:not([data-active],[data-disabled])": { background: color.bg.transparentPressed },
          _disabled: { ...disabledText, cursor: "not-allowed" },
          [unmarked]: { _selected: { background: `linear-gradient(${LINE}, ${LINE}) bottom / calc(100% - ${dimension.x3} * 2) 2px no-repeat` } },
        },
      },
      pill: { bar: pillRow.bar, list: pillRow.list, indicator: pillRow.mark, inner: pillRow.inner, trigger: pillRow.item },
    },
    size: {
      small: size(dimension.x10, "t4", dimension.x4),
      medium: size(dimension.x11, "t5", dimension.x4_5),
    },
    /** All tabs are as wide as each other and fill the row together. */
    fullWidth: {
      true: {
        bar: { width: "100%" },
        list: { flex: "1 1 0" },
        trigger: { flex: "1 0 0", minWidth: "max-content" },
      },
    },
  },
  compoundVariants: [
    // Together with the padding of the bar a pill is as high as a line.
    { variant: "pill", size: "small", css: { trigger: { minHeight: lineBox(dimension.x9, "t4"), paddingInline: dimension.x3_5 } } },
    { variant: "pill", size: "medium", css: { trigger: { minHeight: lineBox(dimension.x10, "t5") } } },
  ],
  defaultVariants: { variant: "line", size: "medium" },
});
