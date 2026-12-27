import { vars } from "../generated/vars.ts";
import { defineRecipe } from "../recipe/define.ts";
import { iconSlot } from "./utils/index.ts";

const { dimension } = vars;

export default defineRecipe({
  name: "icon",
  description: "svg 아이콘의 크기를 맞추고 이름을 붙입니다.",
  base: { verticalAlign: "middle" },
  variants: {
    size: {
      small: iconSlot(dimension.x4),
      medium: iconSlot(dimension.x5),
      large: iconSlot(dimension.x6),
      /** As large as the letters around it, and in line with them. */
      inherit: { ...iconSlot("1.2em"), verticalAlign: "-0.24em" },
    },
  },
  defaultVariants: { size: "medium" },
});
