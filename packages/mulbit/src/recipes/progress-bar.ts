import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { text } from "./utils/index.ts";

const { color, dimension, duration, easing, material, radius } = vars;

/**
 * One of two drops that go the same way, one hurrying and one taking its time. They never lose touch,
 * so they look like a single drop that stretches and pulls itself together again.
 */
const drop = (name: string) => ({
  content: '""',
  position: "absolute",
  insetBlock: 0,
  left: 0,
  width: "34%",
  borderRadius: "inherit",
  background: "var(--mulbit-progress-bar-fill)",
  transform: "translateX(-101%)",
  animation: `mulbit-progress-bar-${name} 2s infinite`,
  _forcedColors: { background: "Highlight" },
});

/** Light along the top that fades before the round front. If it stopped there, the front would look square. */
const glint = (to: string) => `linear-gradient(to ${to}, transparent, ${material.glow.press} calc(100% - 6px), transparent)`;

const tail = (to: string) => `linear-gradient(to ${to}, ${material.glow.inner}, transparent), var(--mulbit-progress-bar-fill)`;

export default defineSlotRecipe({
  name: "progress-bar",
  description: "일이 얼마나 진행되었는지 막대로 보여줍니다.",
  slots: ["root", "header", "label", "value", "track", "indicator"],
  base: {
    root: { position: "relative", display: "flex", flexDirection: "column", gap: dimension.x2, width: "100%", minWidth: 0, color: color.fg.neutral },
    header: { display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: dimension.x3, ...text("t4") },
    label: { minWidth: 0, fontWeight: vars.fontWeight.semibold, wordBreak: "keep-all", overflowWrap: "anywhere" },
    value: { flexShrink: 0, marginInlineStart: "auto", color: color.fg.neutralMuted, fontVariantNumeric: "tabular-nums", ".mulbit-glass &": { color: color.fg.onGlassMuted } },
    track: {
      position: "relative",
      overflow: "hidden",
      height: "var(--mulbit-progress-bar-height)",
      borderRadius: radius.full,
      background: color.bg.neutralAlphaPressed,
      _forcedColors: { outline: "1px solid CanvasText" },
    },
    indicator: {
      position: "relative",
      height: "100%",
      overflow: "hidden",
      borderRadius: "inherit",
      // Shallow where it comes from and deep where it is going.
      background: tail("right"),
      transition: `width ${duration.d10} ${easing.enter}, min-width ${duration.d10} ${easing.enter}`,
      _rtl: { background: tail("left") },
      _reducedMotion: { transition: "none" },
      _forcedColors: { background: "Highlight" },
      // However little is done, it is a whole drop.
      "&:not([data-empty])": { minWidth: "var(--mulbit-progress-bar-height)" },
      // The light that passes while something is going on.
      "&[data-progressing]::after": {
        content: '""',
        position: "absolute",
        insetBlock: 0,
        left: 0,
        width: "200px",
        background: `linear-gradient(90deg, transparent, ${material.glow.inner}, transparent)`,
        transform: "translateX(-200px)",
        animation: "mulbit-progress-bar-light 2.8s cubic-bezier(0.4, 0.1, 0.6, 0.9) infinite",
        _reducedMotion: { display: "none" },
      },
      "&[data-indeterminate]": {
        width: "100%",
        background: "none",
        _before: drop("lead"),
        _after: drop("follow"),
        '[dir="rtl"] &::before, [dir="rtl"] &::after': { animationDirection: "reverse" },
        _reducedMotion: {
          animation: "mulbit-progress-bar-pulse 1.8s ease-in-out infinite",
          _before: { width: "100%", transform: "none", animation: "none" },
          _after: { display: "none" },
        },
      },
    },
  },
  keyframes: {
    "progress-bar-light": { "56%": { opacity: "1" }, "70%, 100%": { transform: "translateX(min(100vw, 1200px))", opacity: "0" } },
    "progress-bar-lead": {
      "0%": { transform: "translateX(-101%)", animationTimingFunction: "cubic-bezier(0.4, 0.15, 0.5, 0.95)" },
      "92%, 100%": { transform: "translateX(295%)" },
    },
    "progress-bar-follow": {
      "0%": { transform: "translateX(-101%)", animationTimingFunction: "cubic-bezier(0.5, 0.05, 0.6, 0.85)" },
      "92%, 100%": { transform: "translateX(295%)" },
    },
    "progress-bar-pulse": { "50%": { opacity: "0.4" } },
  },
  variants: {
    size: {
      small: { track: { "--mulbit-progress-bar-height": dimension.x1 } },
      medium: {
        track: { "--mulbit-progress-bar-height": dimension.x2 },
        // A glint that runs to the front, as on something wet and round.
        indicator: {
          "&:not([data-indeterminate])::before": {
            content: '""',
            position: "absolute",
            top: "1.5px",
            insetInline: "3px",
            height: "1.5px",
            borderRadius: "inherit",
            background: glint("right"),
            _forcedColors: { display: "none" },
          },
          '[dir="rtl"] &:not([data-indeterminate])::before': { background: glint("left") },
        },
      },
    },
    tone: {
      brand: { indicator: { "--mulbit-progress-bar-fill": color.bg.brandSolid } },
      neutral: { indicator: { "--mulbit-progress-bar-fill": color.bg.neutralSolid } },
    },
  },
  defaultVariants: { size: "medium", tone: "brand" },
});
