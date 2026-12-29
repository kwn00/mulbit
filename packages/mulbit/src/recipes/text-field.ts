import { vars } from "../generated/vars.ts";
import { defineSlotRecipe, type StyleObject } from "../recipe/define.ts";
import { corners, disabledText, FOCUS_RING_TRANSITION, focusRing, iconSlot, lineBox, resetButton, text } from "./utils/index.ts";

const { color, dimension, duration, easing, radius } = vars;

const edge = (width: string, ink: string): StyleObject => ({ boxShadow: `inset 0 0 0 ${width} ${ink}` });

const INVALID = ":is([data-invalid],:has([data-invalid]))";
const DISABLED = "&:is(:disabled,[data-disabled],:has(:is(input,textarea):disabled))";

/** Its edge in forced colours, where shadows are not drawn and red is not red: what is wrong has dashes. */
export const forcedEdge = (active: string): StyleObject => ({
  outline: "1px solid ButtonBorder",
  outlineOffset: "-1px",
  [`&${INVALID}`]: { outline: "2px dashed ButtonBorder" },
  [active]: { outline: "2px solid Highlight" },
  [`${active}${INVALID}`]: { outlineStyle: "dashed" },
  [DISABLED]: { color: "GrayText", outlineColor: "GrayText" },
});

/**
 * The box of everything that is filled in: TextField, TextArea, Select, QuantityPicker. Its states are its own or
 * those of the input inside. `active` is the selector for "being filled in just now", with `&` for the box.
 */
export function fieldBox(active: string): StyleObject {
  return {
    position: "relative",
    minWidth: 0,
    color: color.fg.neutral,
    transition: `background-color ${duration.color} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
    // The edge is drawn on its own, so that a thicker one on focus moves nothing.
    _after: {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      cornerShape: "inherit",
      pointerEvents: "none",
      ...edge("1px", color.stroke.neutralWeak),
      transition: `box-shadow ${duration.color} ${easing.standard}`,
    },
    [`&${INVALID}::after`]: edge("1.5px", color.stroke.criticalSolid),
    [`${active}::after`]: edge("2px", color.stroke.neutralContrast),
    [`${active}${INVALID}::after`]: edge("2px", color.stroke.criticalSolid),
    // What can only be read is not a well to write in.
    "&:is([data-readonly],:has(:is(input,textarea):read-only:not(:disabled)))": { background: color.bg.transparent },
    [DISABLED]: {
      ...disabledText,
      background: color.bg.onGlassWeak,
      cursor: "not-allowed",
      // Glass that cannot be used is flat.
      boxShadow: "none",
      backdropFilter: "none",
      "&::before": { display: "none" },
    },
    _forcedColors: forcedEdge(active),
  };
}

/** That box made of glass. The pane has an edge already, and is opaque when it cannot be used. */
export const glassBox: StyleObject = {
  _after: { boxShadow: "none", zIndex: 1 },
  [DISABLED]: { background: color.bg.disabled },
};

/** Text that is written into a box, whatever element it is. */
export const fieldInput: StyleObject = {
  appearance: "none",
  margin: 0,
  padding: 0,
  border: 0,
  outline: "none",
  background: "none",
  color: "inherit",
  font: "inherit",
  letterSpacing: "inherit",
  cursor: "inherit",
  _placeholder: { color: color.fg.placeholder, opacity: 1 },
  ":is(.mulbit-glass, .mulbit-on-glass) &::placeholder": { color: color.fg.onGlassMuted },
  "&:disabled::placeholder": { color: "inherit" },
  _forcedColors: { "&:disabled": { color: "GrayText" } },
  // The browser paints its own colours over what it filled in. They wait until it no longer matters.
  "&:autofill": { transition: "background-color 0s 2147483s, color 0s 2147483s" },
};

const beside: StyleObject = {
  flexShrink: 0,
  color: color.fg.neutralMuted,
  userSelect: "none",
  _onGlass: { color: color.fg.onGlassMuted },
  ":has(> :disabled) > &": { color: "inherit" },
};

const HEIGHT = "var(--mulbit-text-field-height)";
/** What is above and below a line of it. */
const SPARE = `calc((${HEIGHT} - 1lh) / 2)`;
/** It has the room of a whole field with one line, and takes that of the line. So a button in it is no reason to grow. */
const lineOfIt: StyleObject = { minHeight: HEIGHT, marginBlock: `calc(${SPARE} * -1)` };
/** What the page gives. "https://" keeps its order on a page that is read from right to left. */
const given: StyleObject = { minWidth: 0, unicodeBidi: "plaintext" };

export default defineSlotRecipe({
  name: "text-field",
  description: "짧은 글자를 입력받는 필드입니다.",
  slots: ["root", "input", "prefixIcon", "affix", "prefix", "suffix", "suffixIcon", "clear"],
  base: {
    root: {
      ...fieldBox("&:has(input:focus)"),
      display: "flex",
      alignItems: "center",
      width: "100%",
      height: HEIGHT,
      cursor: "text",
      "&[data-affix]": { flexWrap: "wrap", alignContent: "center", rowGap: 0, height: "auto", paddingBlock: SPARE },
    },
    input: {
      ...fieldInput,
      flex: "1 1 0",
      width: 0,
      minWidth: 0,
      alignSelf: "stretch",
      textOverflow: "ellipsis",
      "&::-webkit-search-cancel-button": { display: "none" },
      "[data-affix] > &": {
        // It can be pressed as high as the box is.
        ...lineOfIt,
        // With large letters some of what is written can always be read. With others it gives way, as in every field.
        flexBasis: "clamp(0px, (1em - 18px) * 99, 7ch)",
        // The button that empties it lies on its end, and never goes to the next line alone.
        "&:has(+ button)": { paddingInlineEnd: "34px" },
      },
    },
    // Before or after the text, and in a line of its own where there is no room beside it. Only a word that has none there
    // either is broken.
    affix: { ...beside, ...lineOfIt, alignSelf: "stretch", display: "flex", alignItems: "center", maxWidth: "100%", overflowWrap: "break-word" },
    prefix: given,
    suffix: given,
    prefixIcon: beside,
    suffixIcon: beside,
    clear: {
      ...resetButton,
      ...focusRing(),
      outlineOffset: 0,
      position: "relative",
      display: "grid",
      placeItems: "center",
      flexShrink: 0,
      width: dimension.x6,
      height: dimension.x6,
      // The round mark ends where the text would, and sits in the middle of the end of a pill.
      marginInlineEnd: "-4px",
      "[data-affix] > &": { marginInlineStart: "-34px" },
      _disabled: { display: "none" },
      borderRadius: radius.full,
      color: color.fg.neutralSubtle,
      userSelect: "none",
      transition: `color ${duration.color} ${easing.standard}, opacity ${duration.color} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
      "@starting-style": { opacity: 0 },
      _onGlass: { color: color.fg.onGlassMuted, "& > svg": { opacity: 0.75 } },
      _hover: { color: color.fg.neutral },
      _active: { color: color.fg.neutral },
      // Easy to hit, but never over the text before it.
      _after: { content: '""', position: "absolute", insetBlock: "-10px", insetInlineStart: "-8px", insetInlineEnd: "-12px" },
    },
  },
  variants: {
    variant: {
      filled: { root: { background: color.bg.onGlassWeak } },
      glass: { root: glassBox },
    },
    size: {
      medium: {
        root: { "--mulbit-text-field-height": lineBox(dimension.x11, "t5"), paddingInline: dimension.x3_5, gap: dimension.x2, ...corners(radius.r3), ...text("t5") },
        prefixIcon: iconSlot(dimension.x4_5),
        suffixIcon: iconSlot(dimension.x4_5),
      },
      large: {
        root: { "--mulbit-text-field-height": lineBox(dimension.x13, "t5"), paddingInline: dimension.x4_5, gap: dimension.x2_5, ...corners(radius.r4), ...text("t5") },
        prefixIcon: iconSlot(dimension.x5),
        suffixIcon: iconSlot(dimension.x5),
      },
    },
    shape: { rounded: {}, pill: { root: { borderRadius: radius.full, cornerShape: "round", "&[data-affix]": { borderRadius: `calc(${HEIGHT} / 2)` } } } },
  },
  defaultVariants: { variant: "filled", size: "large", shape: "rounded" },
});
