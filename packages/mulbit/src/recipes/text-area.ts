import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { fieldBox, fieldInput, glassBox } from "./text-field.ts";
import { corners, text } from "./utils/index.ts";

const { color, dimension, lineHeight, radius } = vars;

const size = (paddingX: string, paddingY: string, corner: string) => ({
  root: { ...corners(corner), ...text("t5") },
  input: { paddingInline: paddingX, "--mulbit-text-area-padding": paddingY },
});
const rows = (count: string) => `calc(${count} * ${lineHeight.t5} + 2 * var(--mulbit-text-area-padding))`;

export default defineSlotRecipe({
  name: "text-area",
  description: "여러 줄의 글을 입력받는 필드입니다.",
  slots: ["root", "input"],
  base: {
    root: { ...fieldBox("&:has(textarea:focus)"), display: "flex", width: "100%" },
    input: {
      ...fieldInput,
      display: "block",
      width: "100%",
      height: rows("var(--mulbit-text-area-min-rows)"),
      paddingBlock: "var(--mulbit-text-area-padding)",
      borderRadius: "inherit",
      resize: "none",
      wordBreak: "keep-all",
      overflowWrap: "anywhere",
      overscrollBehavior: "contain",
      cursor: "text",
      scrollbarWidth: "thin",
      scrollbarColor: `${color.bg.onGlassWeakPressed} transparent`,
      _disabled: { cursor: "not-allowed" },
    },
  },
  variants: {
    variant: {
      filled: { root: { background: color.bg.onGlassWeak } },
      glass: { root: glassBox },
    },
    size: {
      medium: size(dimension.x3_5, dimension.x2_5, radius.r3),
      large: size(dimension.x4_5, dimension.x3_5, radius.r4),
    },
    autoResize: {
      true: {
        input: {
          height: "auto",
          minHeight: rows("var(--mulbit-text-area-min-rows)"),
          maxHeight: rows("var(--mulbit-text-area-max-rows, 9999)"),
          fieldSizing: "content",
        },
      },
    },
  },
  defaultVariants: { variant: "filled", size: "large", autoResize: true },
});
