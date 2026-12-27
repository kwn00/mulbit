import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { FOCUS_RING_TRANSITION, focusRing, text, touchTarget } from "./utils/index.ts";

const { color, dimension, duration, easing, radius } = vars;

/** Pressed anywhere on its row, but not on a link in the label. */
const HELD = "label:active:not(:has([data-disabled],[data-readonly],a:active,button:active)) &, &:active:not([data-disabled],[data-readonly])";
const HOVERED = "label:hover:not(:has([data-disabled],[data-readonly])) &, &:hover:not([data-disabled],[data-readonly])";

/**
 * Rows of a group are 44px apart from middle to middle, so that what can be touched never overlaps.
 * Mark and gap make up the same width in both sizes: labels line up under a larger "choose all".
 */
const size = (mark: string, corner: string, gap: string, step: "t5" | "t6", rows: string) => ({
  root: { gap, ...text(step) },
  control: { "--mulbit-checkbox-size": mark, borderRadius: corner },
  group: { rowGap: rows },
});

const fill = (rest: string, pressed: string, ink: string) => ({
  control: { "--mulbit-checkbox-fill": rest, "--mulbit-checkbox-fill-pressed": pressed, "--mulbit-checkbox-ink": ink },
});

const filled = { background: "var(--mulbit-checkbox-fill)", "--mulbit-checkbox-edge": "transparent" };
/** A line that is there but not drawn yet. The gap is longer than the line, or its round end would show. */
const undrawn = { strokeDasharray: "1 2", strokeDashoffset: "1.2" };
const drawn = { strokeDashoffset: "0", transition: `stroke-dashoffset ${duration.d6} ${easing.enter} ${duration.d1}` };

export default defineSlotRecipe({
  name: "checkbox",
  description: "여러 개를 고르거나, 저장할 때 적용되는 한 가지에 동의합니다.",
  slots: ["root", "control", "mark", "check", "dash", "text", "label", "description", "group"],
  base: {
    root: {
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
      "--mulbit-checkbox-rest": color.bg.onGlassWeak,
      "--mulbit-checkbox-edge": color.fg.neutralSubtle,
      position: "relative",
      display: "inline-grid",
      flexShrink: 0,
      width: "var(--mulbit-checkbox-size)",
      height: "var(--mulbit-checkbox-size)",
      background: "var(--mulbit-checkbox-rest)",
      boxShadow: "inset 0 0 0 1.25px var(--mulbit-checkbox-edge)",
      color: "var(--mulbit-checkbox-ink)",
      cursor: "inherit",
      transition: `scale ${duration.press} ${easing.standard}, background-color ${duration.color} ${easing.standard}, box-shadow ${duration.color} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
      // Centred on the first line of the label, however long that is and whatever the reader's font size.
      "label > &": { marginBlock: "calc((1lh - var(--mulbit-checkbox-size)) / 2)" },
      _invalid: { "--mulbit-checkbox-edge": color.stroke.criticalSolid },
      _checked: filled,
      _indeterminate: filled,
      "@media (hover: hover) and (pointer: fine)": {
        [HOVERED]: {
          "--mulbit-checkbox-rest": color.bg.onGlassWeakPressed,
          "--mulbit-checkbox-fill": "var(--mulbit-checkbox-fill-pressed)",
        },
      },
      [HELD]: {
        "--mulbit-checkbox-rest": color.bg.onGlassWeakPressed,
        "--mulbit-checkbox-fill": "var(--mulbit-checkbox-fill-pressed)",
        scale: ".9",
      },
      "&[data-disabled]": { opacity: 0.45 },
      _reducedMotion: { [HELD]: { scale: "1" } },
      "@media (forced-colors: active)": {
        border: "1px solid ButtonText",
        outlineWidth: 0,
        _focusVisible: { outlineColor: "Highlight", outlineWidth: "2px" },
        _invalid: { border: "2px dashed ButtonText" },
        "&:is([data-checked],[data-indeterminate])": { background: "Highlight", borderColor: "Highlight", color: "HighlightText" },
      },
    },
    mark: { gridArea: "1 / 1", width: "100%", height: "100%", overflow: "visible" },
    check: {
      ...undrawn,
      transition: `stroke-dashoffset ${duration.d3} ${easing.standard}`,
      "[data-checked] > &": drawn,
      _reducedMotion: { "&, [data-checked] > &": { transition: "none" } },
    },
    dash: {
      ...undrawn,
      transition: `stroke-dashoffset ${duration.d3} ${easing.standard}`,
      "[data-indeterminate] > &": drawn,
      _reducedMotion: { "&, [data-indeterminate] > &": { transition: "none" } },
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
    group: { display: "flex", flexDirection: "column", alignItems: "flex-start", minWidth: 0, marginBlock: dimension.x1 },
  },
  variants: {
    size: {
      medium: size("22px", radius.r1_5, dimension.x3, "t5", dimension.x5),
      large: size("26px", radius.r2, dimension.x2, "t6", dimension.x4_5),
    },
    tone: {
      brand: fill(color.bg.brandSolid, color.bg.brandSolidPressed, color.fg.onBrandSolid),
      neutral: fill(color.bg.neutralSolid, color.bg.neutralSolidPressed, color.fg.onNeutralSolid),
    },
    orientation: {
      vertical: {},
      horizontal: { group: { flexDirection: "row", flexWrap: "wrap", columnGap: dimension.x6 } },
    },
  },
  defaultVariants: { size: "medium", tone: "brand", orientation: "vertical" },
});
