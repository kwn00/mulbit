import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { FOCUS_RING_TRANSITION, focusRing, liquidThumb, text, touchTarget } from "./utils/index.ts";

const { color, dimension, duration, easing, radius } = vars;

/** Pressed anywhere on its row, but not on a link in the label. */
const HELD = "label:active:not(:has([data-disabled],[data-readonly],a:active,button:active)) &, :active:not([data-disabled],[data-readonly]) > &";

const size = (width: number, height: number, thumb: number, step: "t4" | "t5") => ({
  root: { gap: dimension.x2_5, ...text(step) },
  control: { width, height, "--mulbit-switch-travel": `${width - thumb - 6}px` },
  thumb: { width: thumb, height: height - 6 },
  // The first line of the label is level with the middle of the switch.
  text: { paddingBlock: `calc((${height}px - 1lh) / 2)` },
});

export default defineSlotRecipe({
  name: "switch",
  description: "누르는 즉시 적용되는 켜기와 끄기입니다.",
  slots: ["root", "control", "thumb", "text", "label", "description"],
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
      position: "relative",
      display: "inline-flex",
      flexShrink: 0,
      padding: "3px",
      border: 0,
      borderRadius: radius.full,
      background: color.bg.onGlassWeakPressed,
      cursor: "inherit",
      transition: `background-color ${duration.d4} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
      _checked: { background: "var(--mulbit-switch-fill)" },
      "&[data-disabled]": { opacity: 0.45 },
      "@media (forced-colors: active)": {
        padding: "2px",
        border: "1px solid ButtonText",
        outlineWidth: 0,
        _focusVisible: { outlineColor: "Highlight", outlineWidth: "2px" },
        _checked: { background: "Highlight", borderColor: "Highlight" },
      },
    },
    thumb: {
      ...liquidThumb(HELD, "1.24"),
      "--mulbit-glass-solid": color.palette.staticWhite,
      display: "block",
      borderRadius: radius.full,
      outline: "none",
      translate: "0 0",
      _checked: {
        translate: "var(--mulbit-switch-travel) 0",
        '[dir="rtl"] &': { translate: "calc(var(--mulbit-switch-travel) * -1) 0" },
      },
      "@media (forced-colors: active)": { background: "ButtonText", _checked: { background: "HighlightText" } },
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
    size: { small: size(46, 26, 26, "t4"), medium: size(58, 32, 34, "t5") },
    tone: {
      brand: { control: { "--mulbit-switch-fill": color.bg.brandSolid } },
      neutral: {
        control: { "--mulbit-switch-fill": color.bg.neutralSolid },
        // In the dark theme the track is as white as the drop, which then has to be black.
        thumb: {
          _checked: {
            "--mulbit-glass-tint": color.fg.onNeutralSolid,
            "--mulbit-glass-solid": color.fg.onNeutralSolid,
            '[data-mulbit-transparency="reduced"] &': { background: color.fg.onNeutralSolid },
          },
        },
      },
    },
    labelPosition: { end: {}, start: { root: { flexDirection: "row-reverse", justifyContent: "space-between", width: "100%" } } },
  },
  defaultVariants: { size: "medium", tone: "brand", labelPosition: "end" },
});
