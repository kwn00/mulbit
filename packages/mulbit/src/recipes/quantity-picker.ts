import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { fieldBox, fieldInput, glassBox } from "./text-field.ts";
import { disabledText, iconSlot, lineBox, resetButton, text, touchTarget } from "./utils/index.ts";

const { color, dimension, duration, easing, radius } = vars;

const { x1, x2 } = dimension;
const digits = (which: "longest" | "written") => `var(--mulbit-quantity-picker-${which}) * 1ch`;

/**
 * As wide as the longest number, so that nothing moves from 9 to 10, and it keeps that beside a long text. Only where it
 * would take more than half of the row, so that a second one had no room, the number has no more than it needs just
 * now. So have the buttons: they are round, and with large letters larger than a finger needs.
 */
const size = (height: string, icon: string, step: Parameters<typeof text>[0]) => {
  const grown = lineBox(height, step);
  const button = `minmax(calc(${height} - 2 * ${x1}), calc(${grown} - 2 * ${x1}))`;
  return {
    field: {
      ...text(step, "semibold"),
      "&&": { minWidth: `max(calc(2 * ${height} - ${x1} + ${digits("written")}), min(calc(2 * ${grown} + ${x2} + ${digits("longest")}), 50% - ${x2}))` },
      ":is(td, th) &&": { minWidth: `calc(2 * ${grown} + ${x2} + ${digits("longest")})` },
    },
    root: {
      height: grown,
      gridTemplateColumns: `${button} minmax(calc(${x1} + ${digits("written")}), var(--mulbit-quantity-picker-most)) ${button}`,
    },
    icon: iconSlot(icon),
  };
};

export default defineSlotRecipe({
  name: "quantity-picker",
  description: "작은 수를 하나씩 늘리고 줄입니다.",
  slots: ["field", "root", "button", "icon", "input"],
  base: {
    // No wider than it has to be, unlike the other fields.
    field: { "&&": { width: "auto", maxWidth: "100%" } },
    root: {
      ...fieldBox("&:has(input:focus)"),
      "--mulbit-quantity-picker-most": `calc(2 * ${x2} + ${digits("longest")})`,
      display: "inline-grid",
      justifyContent: "space-between",
      alignSelf: "flex-start",
      maxWidth: "100%",
      padding: x1,
      borderRadius: radius.full,
    },
    button: {
      ...resetButton,
      ...touchTarget(),
      position: "relative",
      display: "grid",
      placeItems: "center",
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
      width: "100%",
      alignSelf: "stretch",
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
    fullWidth: { true: { field: { "&&": { width: "100%" } }, root: { "--mulbit-quantity-picker-most": "1fr", display: "grid", width: "100%" } } },
  },
  defaultVariants: { variant: "filled", size: "medium" },
});
