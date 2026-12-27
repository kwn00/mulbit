import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { buttonBase, iconSlot, lineBox, lit, litGlass, text } from "./utils/index.ts";

const { color, dimension, duration, easing } = vars;

const SIZE = lineBox(dimension.x14, "t5");

export default defineSlotRecipe({
  name: "floating-action-button",
  description: "화면에서 가장 중요한 한 가지 행동을 내용 위에 띄웁니다.",
  slots: ["root", "icon", "label", "text"],
  base: {
    root: {
      ...buttonBase.root,
      ...litGlass.pane,
      // It floats over what scrolls. A finger that is dragged off it draws the glass along instead.
      touchAction: "pinch-zoom",
      justifyContent: "flex-start",
      height: SIZE,
      minWidth: SIZE,
      // The icon stands in the middle of the circle and stays there when the label comes out beside it.
      paddingInline: `calc((${SIZE} - ${dimension.x6}) / 2)`,
      ...text("t5", "semibold"),
    },
    icon: { ...iconSlot(dimension.x6), ...litGlass.light },
    label: {
      display: "grid",
      gridTemplateColumns: "0fr",
      minWidth: 0,
      transition: `grid-template-columns ${duration.morph} ${easing.standard}`,
    },
    // The space around the text is made of boxes that are cut off with it. A padding could not get narrower.
    text: {
      display: "flex",
      minWidth: 0,
      overflow: "hidden",
      opacity: 0,
      transition: `opacity ${duration.d3} ${easing.standard}`,
      _before: { content: '""', flex: "none", width: dimension.x2 },
      _after: { content: '""', flex: "none", width: dimension.x1 },
    },
  },
  variants: {
    tone: { brand: { root: lit.brand }, neutral: { root: lit.neutral }, glass: { root: lit.thin } },
    extended: {
      true: {
        label: { gridTemplateColumns: "1fr" },
        text: { opacity: 1, transition: `opacity ${duration.d5} ${easing.standard} ${duration.d3}` },
      },
    },
    disabled: { true: { root: { color: color.fg.disabled, background: color.bg.disabled } } },
  },
  defaultVariants: { tone: "brand", extended: true },
});
