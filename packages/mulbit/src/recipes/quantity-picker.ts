import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { fieldBox, fieldInput, glassBox } from "./text-field.ts";
import { disabledText, iconSlot, lineBox, resetButton, text, touchTarget } from "./utils/index.ts";

const { color, dimension, duration, easing, radius } = vars;

const { x1, x2 } = dimension;
/** Its own numbers, set on the field. */
const own = (name: "longest" | "written" | "most" | "height" | "grown" | "share") => `--mulbit-quantity-picker-${name}` as const;
const digits = (which: "longest" | "written") => `var(${own(which)}) * 1ch`;
const height = `var(${own("height")})`;
/** The height with the letters of the reader. */
const grown = `var(${own("grown")})`;

const button = `minmax(calc(${height} - 2 * ${x1}), calc(${grown} - 2 * ${x1}))`;
/** Two buttons and the number that is in it now. */
const least = `2 * ${height} - 2 * ${x1} + ${digits("written")}`;

const size = (height: string, icon: string, step: Parameters<typeof text>[0]) => ({
  field: { ...text(step, "semibold"), [own("height")]: height, [own("grown")]: lineBox(height, step) },
  icon: iconSlot(icon),
});

export default defineSlotRecipe({
  name: "quantity-picker",
  description: "작은 수를 하나씩 늘리고 줄입니다.",
  slots: ["field", "root", "button", "icon", "input"],
  base: {
    // No wider than it has to be, unlike the other fields: as wide as the longest number, so that nothing moves from 9 to
    // 10, and it keeps that beside a long text. Only where it would take more than half of the row, so that a second one had
    // no room, the number has no more than it needs just now. So have the buttons: they are round, and with large letters
    // larger than a finger needs.
    field: {
      "&&": {
        width: "auto",
        minWidth: `max(${least}, min(2 * ${grown} + ${x2} + ${digits("longest")}, var(${own("share")}, max(${least} + ${x1}, 50% - ${x2}))))`,
        maxWidth: "100%",
      },
      // In a table all of it: what a part of a cell is, nobody knows before the cell has its width.
      ":is(td, th) &": { [own("share")]: "99rem" },
      // Three in a row, such as hours, minutes and seconds, share it evenly by themselves. Half of it would be too much.
      ":has(> & ~ & ~ &) > &": { [own("share")]: "0px" },
    },
    root: {
      ...fieldBox("&:has(input:focus)"),
      [own("most")]: `calc(2 * ${x2} + ${digits("longest")})`,
      display: "inline-grid",
      gridTemplateColumns: `${button} minmax(calc(${digits("written")}), var(${own("most")})) ${button}`,
      justifyContent: "space-between",
      alignSelf: "flex-start",
      maxWidth: "100%",
      height: grown,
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
    fullWidth: { true: { field: { "&&": { width: "100%" } }, root: { [own("most")]: "1fr", display: "grid", width: "100%" } } },
  },
  defaultVariants: { variant: "filled", size: "medium" },
});
