import { vars } from "../generated/vars.ts";
import { defineSlotRecipe, type StyleObject } from "../recipe/define.ts";
import { buttonBase, buttonSizes, lit, litGlass } from "./utils/index.ts";

const { color, scale } = vars;

const glassy = (colors: StyleObject) => ({ root: { ...litGlass.pane, ...colors }, label: litGlass.light });

export default defineSlotRecipe({
  name: "action-button",
  description: "명확한 행동을 실행하는 버튼입니다.",
  slots: ["root", "label", "text", "icon", "spinner"],
  base: {
    root: { ...buttonBase.root, _loading: { cursor: "progress" } },
    // The label keeps its place while the spinner is over it, so the button keeps its width.
    label: { ...buttonBase.label, "[data-loading] > &": { opacity: 0 } },
    text: buttonBase.text,
    icon: buttonBase.icon,
    spinner: { position: "absolute", inset: 0, display: "grid", placeItems: "center" },
  },
  variants: {
    variant: {
      brandSolid: glassy(lit.brand),
      neutralSolid: glassy(lit.neutral),
      criticalSolid: glassy(lit.critical),
      glass: glassy(lit.thin),
      // In another pane it is a flat fill and no longer over a picture.
      clear: glassy({ ...lit.clear, ".mulbit-glass &": { "--mulbit-lit-rim": "transparent" }, ".mulbit-glass &:not(:disabled,[data-disabled])": { color: color.fg.onGlass } }),
      neutralWeak: {
        root: {
          color: color.fg.neutral,
          background: color.bg.onGlassWeak,
          _hover: { background: color.bg.onGlassWeakPressed },
          _open: { background: color.bg.onGlassWeakPressed },
          _active: { background: color.bg.onGlassWeakPressed, scale: scale.pressSink },
        },
      },
      ghost: {
        root: {
          color: color.fg.neutral,
          background: color.bg.transparent,
          _hover: { background: color.bg.transparentPressed },
          _open: { background: color.bg.transparentPressed },
          _active: { background: color.bg.transparentPressed, scale: scale.pressSink },
        },
      },
    },
    size: buttonSizes,
    layout: {
      withText: {},
      iconOnly: { root: { paddingInline: 0, aspectRatio: "1" } },
    },
    fullWidth: {
      true: {
        // A wide pane grows by more pixels than a small one at the same scale.
        root: { width: "100%", _active: { scale: `calc(1 + (${scale.pressLift} - 1) * .35)` } },
      },
    },
    // Opaque, so that the label can be made out over a picture too. It is no glass then.
    disabled: { true: { root: { color: color.fg.disabled, background: color.bg.disabled } } },
  },
  compoundVariants: [
    { variant: "ghost", disabled: true, css: { root: { background: color.bg.transparent } } },
    { fullWidth: true, variant: "neutralWeak", css: { root: { _active: { scale: `calc(1 + (${scale.pressSink} - 1) * .5)` } } } },
    { fullWidth: true, variant: "ghost", css: { root: { _active: { scale: `calc(1 + (${scale.pressSink} - 1) * .5)` } } } },
  ],
  defaultVariants: { variant: "brandSolid", size: "medium", layout: "withText" },
});
