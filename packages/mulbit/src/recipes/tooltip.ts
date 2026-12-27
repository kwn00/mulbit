import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { presence, text } from "./utils/index.ts";

const { color, dimension, duration, easing, radius, zIndex } = vars;

export default defineSlotRecipe({
  name: "tooltip",
  description: "마우스를 올리거나 키보드로 초점을 옮겼을 때 요소를 짧게 설명합니다.",
  slots: ["positioner", "popup"],
  base: {
    positioner: { zIndex: zIndex.tooltip },
    popup: {
      ...presence({ from: { scale: ".8" }, enter: duration.morph }),
      transition: `opacity ${duration.color} ${easing.enter}, scale ${duration.morph} ${easing.liquid}`,
      transformOrigin: "var(--transform-origin)",
      maxWidth: "min(260px, var(--available-width))",
      padding: `7px ${dimension.x3}`,
      // Half the height of one line, so that one line is a pill and several are a rounded box.
      borderRadius: radius.r4,
      ...text("t3", "medium"),
      wordBreak: "keep-all",
      overflowWrap: "anywhere",
      textWrap: "pretty",
      userSelect: "none",
      color: color.fg.onNeutralSolid,
    },
  },
});
