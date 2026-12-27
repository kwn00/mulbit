import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { fieldBox, fieldInput, glassBox } from "./text-field.ts";
import { iconSlot, lineBox, resetButton, text, touchTarget } from "./utils/index.ts";

const { color, dimension, duration, easing, material, radius, scale, shadow } = vars;

/** The line keeps the drop visible on bright glass. */
const lying = (height: string) => `0 0 0 .5px ${material.rim.line}, ${height}`;

const size = (height: string, icon: string, step: Parameters<typeof text>[0]) => ({
  root: { height: lineBox(height, step), ...text(step, "semibold") },
  icon: iconSlot(icon),
});

export default defineSlotRecipe({
  name: "quantity-picker",
  description: "작은 수를 하나씩 늘리고 줄입니다.",
  slots: ["field", "root", "button", "icon", "input"],
  base: {
    // No wider than it has to be, unlike the other fields.
    field: { "&&": { width: "auto", maxWidth: "100%" } },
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
      // Two drops lying in the well. One that can go no further sinks into it.
      background: color.bg.onGlassRaised,
      boxShadow: lying(shadow.s1),
      transition: ["background-color", "color", "box-shadow", "scale"].map((name) => `${name} ${duration.press} ${easing.standard}`).join(", "),
      _hover: { boxShadow: lying(shadow.s2) },
      _active: { background: color.bg.onGlassWeakPressed, boxShadow: shadow.none, scale: scale.pressSink },
      _disabled: { color: color.fg.disabled, background: color.bg.transparent, boxShadow: shadow.none, cursor: "not-allowed" },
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
