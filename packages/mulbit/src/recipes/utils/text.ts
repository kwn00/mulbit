import { vars } from "../../generated/vars.ts";
import type { StyleObject } from "../../recipe/define.ts";

type Step = keyof typeof vars.fontSize;
type Weight = keyof typeof vars.fontWeight;

const LARGE = new Set<Step>(["t7", "t8", "t9", "t10", "t11", "t12", "t13"]);

/** A step of the type scale with the line height that belongs to it. */
export const text = (step: Step, weight: Weight = "regular"): StyleObject => ({
  fontSize: vars.fontSize[step],
  lineHeight: vars.lineHeight[step],
  fontWeight: vars.fontWeight[weight],
  // Hangul is set tighter as it grows, or the words fall apart.
  ...(LARGE.has(step) ? { letterSpacing: "-0.02em" } : {}),
});

/** The height of a control that holds one line. It grows with the letters when the reader has larger ones, or the line would touch its edges. */
export const lineBox = (height: string, step: Step): string => `max(${height}, calc(${vars.lineHeight[step]} * 1.5))`;

/** One line that ends in an ellipsis. */
export const truncate: StyleObject = { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };

const { color } = vars;
const forcedGrey: StyleObject = { color: "GrayText" };
/**
 * The colour of words that cannot be used. On glass it is seen through, so that it stands out from any of it. Browsers
 * grey out only their own controls by themselves when the reader has colours of their own.
 */
export const disabledText: StyleObject = {
  color: color.fg.disabled,
  _onGlass: { color: color.fg.onGlassDisabled, _forcedColors: forcedGrey },
  _forcedColors: forcedGrey,
};

/** What a `<button>` brings along and nobody wants. */
export const resetButton: StyleObject = {
  appearance: "none",
  margin: 0,
  padding: 0,
  border: 0,
  background: "none",
  font: "inherit",
  fontFamily: vars.fontFamily.sans,
  color: "inherit",
  textAlign: "inherit",
  textDecoration: "none",
  cursor: "pointer",
};
