import { vars } from "../generated/vars.ts";
import { defineSlotRecipe, type StyleObject } from "../recipe/define.ts";
import { aloneIcons, buttonBase, buttonSizes, lit, litGlass, merge } from "./utils/index.ts";

const { color, scale, shadow } = vars;

const glassy = (colors: StyleObject) => ({ root: { ...litGlass.pane, ...colors }, label: litGlass.light });
/** In another pane it is a plain fill, without the light and the shade of an edge. */
const deep = (colors: StyleObject) => glassy(merge(colors, { _onGlass: { "--mulbit-glass-rim-opacity": 0, boxShadow: shadow.none } }));

const weak = (ink: string, fill: string, pressed: string) => ({
  root: {
    color: ink,
    background: fill,
    _hover: { background: pressed },
    _open: { background: pressed },
    _active: { background: pressed, scale: scale.pressSink },
  },
});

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
      brandSolid: deep(lit.brand),
      neutralSolid: deep(lit.neutral),
      criticalSolid: deep(lit.critical),
      glass: glassy(lit.thin),
      // In another pane it is a flat fill and no longer over a picture.
      clear: glassy({ ...lit.clear, _onGlass: { "--mulbit-lit-rim": "transparent" }, ":is(.mulbit-glass, .mulbit-on-glass) &:not(:disabled,[data-disabled])": { color: color.fg.onGlass } }),
      neutralWeak: weak(color.fg.neutral, color.bg.onGlassWeak, color.bg.onGlassWeakPressed),
      brandWeak: weak(color.fg.brandContrast, color.bg.brandWeak, color.bg.brandWeakPressed),
      criticalWeak: weak(color.fg.criticalContrast, color.bg.criticalWeak, color.bg.criticalWeakPressed),
      ghost: weak(color.fg.neutral, color.bg.transparent, color.bg.transparentPressed),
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
    ...aloneIcons,
    { variant: "ghost", disabled: true, css: { root: { background: color.bg.transparent } } },
    ...(["neutralWeak", "brandWeak", "criticalWeak", "ghost"] as const).map((variant) => ({
      fullWidth: true,
      variant,
      css: { root: { _active: { scale: `calc(1 + (${scale.pressSink} - 1) * .5)` } } },
    })),
  ],
  defaultVariants: { variant: "brandSolid", size: "medium", layout: "withText" },
});
