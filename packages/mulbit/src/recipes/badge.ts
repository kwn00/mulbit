import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { iconSlot, text, truncate } from "./utils/index.ts";

const { color, dimension, material, radius } = vars;

/** What a tone brings; the variants pick from it. */
const tone = (weak: string, onWeak: string, solid: string, onSolid: string, edge: string) => ({
  root: {
    "--mulbit-badge-weak": weak,
    "--mulbit-badge-on-weak": onWeak,
    "--mulbit-badge-solid": solid,
    "--mulbit-badge-on-solid": onSolid,
    "--mulbit-badge-edge": edge,
  },
});

export default defineSlotRecipe({
  name: "badge",
  description: "대상의 상태나 속성을 짧은 말로 보여주는 표시입니다.",
  slots: ["root", "icon", "label"],
  base: {
    root: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      maxWidth: "100%",
      verticalAlign: "middle",
      userSelect: "none",
      _forcedColors: { outline: "1px solid CanvasText", outlineOffset: "-1px" },
    },
    // An icon has air of its own around it, a letter does not.
    icon: { marginInlineStart: "-2px" },
    label: { minWidth: 0, ...truncate },
  },
  variants: {
    tone: {
      neutral: {
        root: {
          ...tone(color.bg.neutralWeak, color.fg.neutralMuted, color.bg.neutralSolid, color.fg.onNeutralSolid, color.stroke.neutralWeak).root,
          ".mulbit-glass &": { "--mulbit-badge-weak": color.bg.onGlassWeak, "--mulbit-badge-on-weak": color.fg.onGlassMuted },
        },
      },
      brand: tone(color.bg.brandWeak, color.fg.brandContrast, color.bg.brandSolid, color.fg.onBrandSolid, color.stroke.brandWeak),
      informative: tone(color.bg.informativeWeak, color.fg.informativeContrast, color.bg.informativeSolid, color.fg.onInformativeSolid, color.stroke.informativeWeak),
      positive: tone(color.bg.positiveWeak, color.fg.positiveContrast, color.bg.positiveSolid, color.fg.onPositiveSolid, color.stroke.positiveWeak),
      warning: tone(color.bg.warningWeak, color.fg.warningContrast, color.bg.warningSolid, color.fg.onWarningSolid, color.stroke.warningWeak),
      critical: tone(color.bg.criticalWeak, color.fg.criticalContrast, color.bg.criticalSolid, color.fg.onCriticalSolid, color.stroke.criticalWeak),
    },
    variant: {
      weak: { root: { color: "var(--mulbit-badge-on-weak)", background: "var(--mulbit-badge-weak)" } },
      solid: { root: { color: "var(--mulbit-badge-on-solid)", background: "var(--mulbit-badge-solid)" } },
      outline: { root: { color: "var(--mulbit-badge-on-weak)", boxShadow: "inset 0 0 0 1px var(--mulbit-badge-edge)" } },
      glass: {
        root: {
          color: "var(--mulbit-badge-on-weak)",
          // Over a picture in a glass card there is no blur to rely on.
          ".mulbit-glass &": { "--mulbit-glass-tint": material.tint.thick },
        },
      },
    },
    size: {
      small: {
        root: { minHeight: dimension.x5, paddingInline: dimension.x1_5, gap: dimension.x0_5, borderRadius: radius.r1_5, ...text("t1", "semibold") },
        icon: iconSlot(dimension.x3),
      },
      medium: {
        root: { minHeight: dimension.x6, paddingInline: dimension.x2, gap: dimension.x1, borderRadius: radius.r2, ...text("t2", "semibold") },
        icon: iconSlot(dimension.x3_5),
      },
    },
  },
  compoundVariants: [{ tone: "neutral", variant: "glass", css: { root: { color: color.fg.onGlass } } }],
  defaultVariants: { tone: "neutral", variant: "weak", size: "medium" },
});
