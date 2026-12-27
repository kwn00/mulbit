import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { FOCUS_RING_TRANSITION, focusRing, text, touchTarget } from "./utils/index.ts";

const { color, dimension, duration, easing, radius } = vars;

/** Pressed anywhere on its row, but not on a link in the label. */
const HELD = "label:active:not(:has([data-disabled],[data-readonly],a:active,button:active)) &, &:active:not([data-disabled],[data-readonly])";
const HOVERED = "label:hover:not(:has([data-disabled],[data-readonly])) &, &:hover:not([data-disabled],[data-readonly])";

/** Rows are 44px apart from middle to middle, so that what can be touched never overlaps. */
const size = (mark: string, dot: string, gap: string, step: "t5" | "t6", rows: string) => ({
  root: { rowGap: rows },
  item: { gap, ...text(step) },
  control: { "--mulbit-radio-size": mark },
  dot: { width: dot, height: dot },
});

const fill = (rest: string, pressed: string, ink: string) => ({
  control: { "--mulbit-radio-fill": rest, "--mulbit-radio-fill-pressed": pressed, "--mulbit-radio-ink": ink },
});

export default defineSlotRecipe({
  name: "radio-group",
  description: "서로 배타적인 보기 중 하나를 고릅니다. 보기를 모두 보여 주고 비교하게 할 때 씁니다.",
  slots: ["root", "item", "control", "dot", "text", "label", "description"],
  base: {
    root: { display: "flex", flexDirection: "column", alignItems: "flex-start", minWidth: 0, marginBlock: dimension.x1 },
    item: {
      position: "relative",
      display: "inline-flex",
      alignItems: "flex-start",
      maxWidth: "100%",
      color: color.fg.neutral,
      cursor: "pointer",
      userSelect: "none",
      "&:has([data-readonly])": { cursor: "default" },
      "&:has([data-disabled])": { color: color.fg.disabled, cursor: "not-allowed" },
    },
    control: {
      ...focusRing(),
      ...touchTarget(),
      "--mulbit-radio-rest": color.bg.onGlassWeak,
      "--mulbit-radio-edge": color.fg.neutralSubtle,
      position: "relative",
      display: "inline-grid",
      placeItems: "center",
      flexShrink: 0,
      width: "var(--mulbit-radio-size)",
      height: "var(--mulbit-radio-size)",
      borderRadius: radius.full,
      background: "var(--mulbit-radio-rest)",
      boxShadow: "inset 0 0 0 1.25px var(--mulbit-radio-edge)",
      cursor: "inherit",
      transition: `scale ${duration.press} ${easing.standard}, background-color ${duration.color} ${easing.standard}, box-shadow ${duration.color} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
      // Centred on the first line of the label, however long that is and whatever the reader's font size.
      "label > &": { marginBlock: "calc((1lh - var(--mulbit-radio-size)) / 2)" },
      _invalid: { "--mulbit-radio-edge": color.stroke.criticalSolid },
      _checked: { background: "var(--mulbit-radio-fill)", "--mulbit-radio-edge": "transparent" },
      "@media (hover: hover) and (pointer: fine)": {
        [HOVERED]: { "--mulbit-radio-rest": color.bg.onGlassWeakPressed, "--mulbit-radio-fill": "var(--mulbit-radio-fill-pressed)" },
      },
      [HELD]: {
        "--mulbit-radio-rest": color.bg.onGlassWeakPressed,
        "--mulbit-radio-fill": "var(--mulbit-radio-fill-pressed)",
        scale: ".9",
      },
      "&[data-disabled]": { opacity: 0.45 },
      _reducedMotion: { [HELD]: { scale: "1" } },
      "@media (forced-colors: active)": {
        border: "1px solid ButtonText",
        outlineWidth: 0,
        _focusVisible: { outlineColor: "Highlight", outlineWidth: "2px" },
        _invalid: { border: "2px dashed ButtonText" },
        _checked: { background: "Highlight", borderColor: "Highlight" },
      },
    },
    /** A drop: it swells a little past its size before it settles, and dries up faster than it came. */
    dot: {
      borderRadius: radius.full,
      background: "var(--mulbit-radio-ink)",
      scale: "0",
      transition: `scale ${duration.d3} ${easing.exit}`,
      _checked: { scale: "1", transition: `scale ${duration.morph} ${easing.liquid}` },
      _reducedMotion: { "&": { transition: "none" } },
      "@media (forced-colors: active)": { background: "HighlightText" },
    },
    text: { display: "flex", flexDirection: "column", gap: "2px", minWidth: 0, wordBreak: "keep-all", overflowWrap: "anywhere" },
    label: {},
    description: {
      ...text("t3"),
      color: color.fg.neutralMuted,
      textWrap: "pretty",
      ".mulbit-glass &": { color: color.fg.onGlassMuted },
      "label:has([data-disabled]) &": { color: "inherit" },
    },
  },
  variants: {
    size: {
      medium: size("22px", "10px", dimension.x3, "t5", dimension.x5),
      large: size("26px", "12px", dimension.x2, "t6", dimension.x4_5),
    },
    tone: {
      brand: fill(color.bg.brandSolid, color.bg.brandSolidPressed, color.fg.onBrandSolid),
      neutral: fill(color.bg.neutralSolid, color.bg.neutralSolidPressed, color.fg.onNeutralSolid),
    },
    orientation: {
      vertical: {},
      horizontal: { root: { flexDirection: "row", flexWrap: "wrap", columnGap: dimension.x6 } },
    },
  },
  defaultVariants: { size: "medium", tone: "brand", orientation: "vertical" },
});
