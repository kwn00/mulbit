import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { aloneIcons, buttonBase, buttonSizes, lit, litGlass, whenFlat } from "./utils/index.ts";

const { color, duration, easing, scale } = vars;

const highlight = { background: "Highlight" };
const forcedOn = { color: "HighlightText", ...highlight, forcedColorAdjust: "none", _hover: highlight, _active: highlight };

/** Two icons in one place. The one that comes pops in, the one that goes makes room for it. */
const layer = {
  gridArea: "1 / 1",
  width: "100%",
  height: "100%",
  // An avatar or an emoji may be higher than the place, and is in its middle all the same.
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  "& > svg": { width: "100%", height: "100%", display: "block" },
};

export default defineSlotRecipe({
  name: "toggle-button",
  description: "누를 때마다 켜지고 꺼지며, 켜진 채로 남는 버튼입니다.",
  slots: ["root", "label", "text", "icon", "iconOff", "iconOn"],
  base: {
    root: buttonBase.root,
    label: buttonBase.label,
    text: buttonBase.text,
    // Heavier than the size of an icon alone, which takes two class names.
    icon: { ...buttonBase.icon, "&&&": { display: "grid", gridTemplateRows: "minmax(0, 1fr)" } },
    iconOff: {
      ...layer,
      transition: `opacity ${duration.color} ${easing.standard}, scale ${duration.morph} ${easing.liquid}`,
      "[data-pressed] &:not(:only-child)": { opacity: 0, scale: ".5" },
    },
    iconOn: {
      ...layer,
      opacity: 0,
      scale: ".5",
      transition: `opacity ${duration.color} ${easing.standard}, scale ${duration.morph} ${easing.liquid}`,
      "[data-pressed] &": { opacity: 1, scale: "1" },
    },
  },
  variants: {
    // What it is filled with while it is on.
    tone: {
      brand: {
        root: {
          "--mulbit-toggle-fill": color.bg.brandSolid,
          "--mulbit-toggle-fill-pressed": color.bg.brandSolidPressed,
          "--mulbit-toggle-ink": color.fg.onBrandSolid,
          "--mulbit-toggle-veil": lit.brand["--mulbit-lit-veil-color"],
        },
      },
      neutral: {
        root: {
          "--mulbit-toggle-fill": color.bg.neutralSolid,
          "--mulbit-toggle-fill-pressed": color.bg.neutralSolidPressed,
          "--mulbit-toggle-ink": color.fg.onNeutralSolid,
          "--mulbit-toggle-veil": lit.neutral["--mulbit-lit-veil-color"],
        },
      },
    },
    variant: {
      filled: {
        root: {
          color: color.fg.neutral,
          background: color.bg.onGlassWeak,
          _hover: { background: color.bg.onGlassWeakPressed },
          _active: { background: color.bg.onGlassWeakPressed, scale: scale.pressSink },
          _pressed: {
            color: "var(--mulbit-toggle-ink)",
            background: "var(--mulbit-toggle-fill)",
            _hover: { background: "var(--mulbit-toggle-fill-pressed)" },
            _active: { background: "var(--mulbit-toggle-fill-pressed)" },
            _forcedColors: forcedOn,
          },
        },
      },
      glass: {
        root: {
          ...litGlass.pane,
          ...lit.thin,
          _pressed: {
            ...lit.neutral,
            "--mulbit-lit-veil-color": "var(--mulbit-toggle-veil)",
            ...whenFlat({ "--mulbit-lit-veil-color": "var(--mulbit-toggle-fill-pressed)" }),
            _forcedColors: forcedOn,
          },
        },
        label: litGlass.light,
      },
    },
    size: buttonSizes,
    layout: {
      withText: {},
      iconOnly: { root: { paddingInline: 0, aspectRatio: "1" } },
    },
    disabled: {
      true: {
        root: {
          color: color.fg.disabled,
          background: color.bg.disabled,
          _pressed: { color: color.fg.neutralInverted, background: color.fg.disabled, _forcedColors: { color: "Canvas", background: "GrayText" } },
        },
      },
    },
  },
  compoundVariants: aloneIcons,
  defaultVariants: { variant: "filled", tone: "brand", size: "medium", layout: "withText" },
});
