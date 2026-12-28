import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { fieldBox, fieldInput, glassBox } from "./text-field.ts";
import { disabledText, iconSlot, lineBox, resetButton, text, touchTarget } from "./utils/index.ts";

const { color, dimension, duration, easing, radius } = vars;

const size = (height: string, icon: string, step: Parameters<typeof text>[0]) => ({
  root: { height: lineBox(height, step), ...text(step, "semibold") },
  icon: iconSlot(icon),
});

export default defineSlotRecipe({
  name: "quantity-picker",
  description: "작은 수를 하나씩 늘리고 줄입니다.",
  slots: ["field", "root", "button", "icon", "input"],
  base: {
    // No wider than it has to be, unlike the other fields. Nor less: beside a long text the number would be gone first.
    field: { "&&": { width: "auto", minWidth: "min-content", maxWidth: "100%" } },
    root: {
      ...fieldBox("&:has(input:focus)"),
      display: "inline-flex",
      alignSelf: "flex-start",
      maxWidth: "100%",
      alignItems: "center",
      padding: dimension.x1,
      borderRadius: radius.full,
    },
    button: {
      ...resetButton,
      ...touchTarget(),
      position: "relative",
      display: "grid",
      placeItems: "center",
      flexShrink: 0,
      height: "100%",
      aspectRatio: "1",
      borderRadius: radius.full,
      userSelect: "none",
      touchAction: "manipulation",
      // Flat, as both lie on one surface. What is pressed answers with a round shade.
      background: color.bg.transparent,
      transition: ["background-color", "color"].map((name) => `${name} ${duration.press} ${easing.standard}`).join(", "),
      _hover: { background: color.bg.onGlassWeak },
      _active: { background: color.bg.onGlassWeakPressed },
      _disabled: { ...disabledText, background: color.bg.transparent, cursor: "not-allowed" },
      _forcedColors: { border: "1px solid ButtonBorder" },
    },
    icon: {},
    input: {
      ...fieldInput,
      flex: "1 1 auto",
      // As wide as the longest number, so that nothing moves from 9 to 10.
      width: `calc(var(--mulbit-quantity-picker-digits) * 1ch + 2 * ${dimension.x2})`,
      minWidth: 0,
      alignSelf: "stretch",
      paddingInline: dimension.x2,
      textAlign: "center",
      fontVariantNumeric: "tabular-nums",
      cursor: "text",
      _disabled: { cursor: "not-allowed" },
    },
  },
  variants: {
    variant: {
      filled: { root: { background: color.bg.onGlassWeak } },
      glass: { root: glassBox },
    },
    size: {
      small: size(dimension.x9, dimension.x4, "t4"),
      medium: size(dimension.x11, dimension.x4_5, "t5"),
      large: size(dimension.x13, dimension.x5, "t6"),
    },
    fullWidth: { true: { field: { "&&": { width: "100%" } }, root: { display: "flex", width: "100%" } } },
  },
  defaultVariants: { variant: "filled", size: "medium" },
});
