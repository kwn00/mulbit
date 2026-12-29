import { vars } from "../generated/vars.ts";
import { defineSlotRecipe, type StyleObject } from "../recipe/define.ts";
import { buttonBase, buttonIcon, focusRing, lineBox, lit, litGlass, resetButton, softSides, text, touchTarget } from "./utils/index.ts";

const { color, dimension, duration, easing, radius, scale } = vars;

const USABLE = ":not(:disabled,[data-disabled],[aria-disabled=true])";
/** The chip is pressed itself, or holds a button to press beside the one that removes it. */
const state = (name: string) => `&:not([data-removable]):${name}${USABLE}, &:has(> [data-body]:is(button,a):${name}${USABLE})`;
const hovered = (style: StyleObject) => ({ "@media (hover: hover) and (pointer: fine)": { [state("hover")]: style } });
const held = (style: StyleObject) => ({ [state("active")]: style });

const size = (height: string, paddingX: string, gap: string, step: "t3" | "t4", icon: string, remove: string) => ({
  root: { height: lineBox(height, step), paddingInline: paddingX, gap, ...text(step, "medium") },
  icon: buttonIcon(icon),
  // As far from the end as from above and below, so that its circle and the end of the chip share a centre.
  remove: { width: remove, height: remove, marginInlineStart: "-4px", marginInlineEnd: `calc((${lineBox(height, step)} - ${remove}) / 2 - ${paddingX})` },
});

const highlight = { background: "Highlight" };
const forcedOn = { color: "HighlightText", ...highlight, forcedColorAdjust: "none", ...hovered(highlight), ...held(highlight) };

/** Black on a light page and white on a dark one: the choice is seen without telling colours apart. */
const filledOn = {
  color: color.fg.onNeutralSolid,
  background: color.bg.neutralSolid,
  ...hovered({ background: color.bg.neutralSolidPressed }),
  ...held({ background: color.bg.neutralSolidPressed }),
  _forcedColors: forcedOn,
};
const disabledOn = { color: color.fg.neutralInverted, background: color.fg.disabled, _forcedColors: { color: "Canvas", background: "GrayText" } };
const glassOn = {
  ...lit.neutral,
  _forcedColors: forcedOn,
};

export default defineSlotRecipe({
  name: "chip",
  description: "고른 값이나 추천하는 값을 짧게 보여주고, 누르거나 고르거나 지울 수 있습니다.",
  slots: ["group", "root", "body", "label", "text", "icon", "remove"],
  base: {
    group: {
      // The inputs that are hidden in it scroll along with it.
      position: "relative",
      display: "flex",
      flexWrap: "wrap",
      gap: dimension.spacingX.betweenChips,
      minWidth: 0,
    },
    root: {
      ...buttonBase.root,
      "&[data-removable]": { cursor: "default", _after: { content: "none" } },
      "&:has(> [data-body]:focus-visible)": { outlineColor: color.stroke.focusRing, outlineWidth: "2px", _forcedColors: { outlineColor: "Highlight" } },
    },
    body: {
      ...resetButton,
      ...touchTarget(),
      display: "inline-flex",
      alignItems: "center",
      alignSelf: "stretch",
      minWidth: 0,
      gap: "inherit",
      borderRadius: "inherit",
      outline: "none",
      "&:not(button,a)": { cursor: "default", userSelect: "text", _after: { content: "none" } },
      _disabled: { cursor: "not-allowed" },
    },
    label: buttonBase.label,
    text: buttonBase.text,
    icon: buttonBase.icon,
    remove: {
      ...resetButton,
      ...focusRing("inside"),
      position: "relative",
      display: "grid",
      placeItems: "center",
      flexShrink: 0,
      borderRadius: radius.full,
      transition: `background-color ${duration.color} ${easing.standard}, scale ${duration.morph} ${easing.liquid}`,
      "& > svg": { width: "62%", height: "62%" },
      _after: { content: '""', position: "absolute", insetBlock: "-10px", insetInline: "-4px -6px" },
      _hover: { background: color.bg.onGlassWeakPressed },
      _active: { background: color.bg.onGlassWeakPressed, scale: scale.pressSink },
      _disabled: { cursor: "not-allowed" },
    },
  },
  variants: {
    variant: {
      filled: {
        root: {
          color: color.fg.neutral,
          background: color.bg.onGlassWeak,
          ...hovered({ background: color.bg.onGlassWeakPressed }),
          ...held({ background: color.bg.onGlassWeakPressed, scale: scale.pressSink }),
          _open: { background: color.bg.onGlassWeakPressed },
          _pressed: filledOn,
          _checked: filledOn,
        },
      },
      glass: {
        root: {
          ...hovered({ "--mulbit-lit-veil": "var(--mulbit-lit-veil-on)" }),
          ...held({ "--mulbit-lit-veil": "var(--mulbit-lit-veil-on)", scale: scale.pressLift }),
          _open: { "--mulbit-lit-veil": "var(--mulbit-lit-veil-on)" },
          ...lit.thin,
          // The button that removes it does not lift it.
          "&[data-removable]:not(:has(> [data-body]:active)):active": { scale: "1" },
          _pressed: glassOn,
          _checked: glassOn,
        },
        label: litGlass.light,
      },
    },
    size: {
      small: size(dimension.x8, dimension.x3, dimension.x1, "t3", dimension.x3_5, dimension.x5),
      medium: size(dimension.x9, dimension.x3_5, dimension.x1_5, "t4", dimension.x4, dimension.x6),
    },
    // What a row of chips does when it is too long.
    overflow: {
      wrap: {},
      scroll: {
        group: {
          flexWrap: "nowrap",
          overflowX: "auto",
          overflowY: "hidden",
          overscrollBehaviorX: "contain",
          scrollbarWidth: "none",
          // Room for the focus ring and the shadow, which the edge of a scrolling box would cut off.
          padding: dimension.x2,
          margin: `calc(${dimension.x2} * -1)`,
          scrollPaddingInline: dimension.x8,
          "&::-webkit-scrollbar": { display: "none" },
        },
        root: { maxWidth: "none" },
      },
    },
    disabled: {
      true: {
        root: {
          color: color.fg.disabled,
          background: color.bg.disabled,
          _pressed: disabledOn,
          _checked: disabledOn,
        },
      },
    },
  },
  compoundVariants: [
    { variant: "filled", overflow: "scroll", css: { group: softSides } },
    {
      variant: "glass",
      overflow: "scroll",
      css: {
        group: {
          // The shadow of glass reaches further down. What lies there on the page can be pressed all the same.
          paddingBottom: dimension.x5,
          marginBottom: `calc(${dimension.x5} * -1)`,
          pointerEvents: "none",
          "& > *": { pointerEvents: "auto" },
        },
      },
    },
  ],
  defaultVariants: { variant: "filled", size: "medium", overflow: "wrap" },
});
