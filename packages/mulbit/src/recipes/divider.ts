import { vars } from "../generated/vars.ts";
import { defineRecipe } from "../recipe/define.ts";

const { color, dimension } = vars;

export default defineRecipe({
  name: "divider",
  description: "내용을 나누는 가는 선입니다.",
  base: {
    // A border and not a background: forced colours keep the one and drop the other.
    alignSelf: "stretch",
    flexShrink: 0,
    margin: 0,
    border: "0 solid",
  },
  variants: {
    orientation: {
      horizontal: { height: 0, borderBlockStartWidth: "1px" },
      vertical: { width: 0, borderInlineStartWidth: "1px" },
    },
    tone: {
      subtle: { borderColor: color.stroke.neutralSubtle },
      weak: { borderColor: color.stroke.neutralWeak },
    },
    inset: { true: {} },
  },
  compoundVariants: [
    { orientation: "horizontal", inset: true, css: { marginInline: dimension.x4 } },
    { orientation: "vertical", inset: true, css: { marginBlock: dimension.x1 } },
  ],
  defaultVariants: { orientation: "horizontal", tone: "weak" },
});
