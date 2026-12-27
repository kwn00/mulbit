import { vars } from "../generated/vars.ts";
import { defineRecipe } from "../recipe/define.ts";
import { text, truncate } from "./utils/index.ts";

const { color, fontSize, fontWeight } = vars;

/** The weight is a variant of its own. */
const step = (name: keyof typeof fontSize) => ({ ...text(name), fontWeight: undefined });
/** A colour for opaque surfaces, and the one that takes its place in a pane, where the first would be too weak. */
const tone = (onPage: string, onGlass: string) => ({ color: onPage, ".mulbit-glass &": { color: onGlass } });

export default defineRecipe({
  name: "text",
  description: "글자 크기, 굵기, 색을 토큰에서 골라 쓰는 글자입니다.",
  base: {
    margin: 0,
    fontWeight: fontWeight.regular,
    // Korean breaks between words, and only a word longer than the line breaks inside.
    wordBreak: "keep-all",
    overflowWrap: "break-word",
    textWrap: "pretty",
  },
  variants: {
    textStyle: {
      t1: step("t1"),
      t2: step("t2"),
      t3: step("t3"),
      t4: step("t4"),
      t5: step("t5"),
      t6: step("t6"),
      t7: step("t7"),
      t8: step("t8"),
      t9: step("t9"),
      t10: step("t10"),
      t11: step("t11"),
      t12: step("t12"),
      t13: step("t13"),
      /** The title of a screen. */
      screenTitle: { ...text("t9", "bold"), textWrap: "balance" },
      /** The title of a part of a screen. */
      sectionTitle: { ...text("t7", "bold"), textWrap: "balance" },
      /** Text that is read at length, with more room between its lines. */
      articleBody: { fontSize: fontSize.t5, lineHeight: 1.75 },
      /** Remarks to a text: a source, a date, a caption. */
      articleNote: { fontSize: fontSize.t4, lineHeight: 1.6 },
    },
    weight: {
      regular: { fontWeight: fontWeight.regular },
      medium: { fontWeight: fontWeight.medium },
      semibold: { fontWeight: fontWeight.semibold },
      bold: { fontWeight: fontWeight.bold },
    },
    tone: {
      neutral: { color: color.fg.neutral },
      neutralMuted: tone(color.fg.neutralMuted, color.fg.onGlassMuted),
      neutralSubtle: tone(color.fg.neutralSubtle, color.fg.onGlassMuted),
      brand: tone(color.fg.brand, color.fg.brandContrast),
      informative: tone(color.fg.informative, color.fg.informativeContrast),
      positive: tone(color.fg.positive, color.fg.positiveContrast),
      warning: tone(color.fg.warning, color.fg.warningContrast),
      critical: tone(color.fg.critical, color.fg.criticalContrast),
      onGlass: { color: color.fg.onGlass },
      onGlassMuted: { color: color.fg.onGlassMuted },
      onMedia: { color: color.fg.onMedia },
      /** The colour of what is around it: in a button, on tinted and on clear glass. */
      inherit: { color: "inherit" },
    },
    align: {
      start: { display: "block", textAlign: "start" },
      center: { display: "block", textAlign: "center" },
      end: { display: "block", textAlign: "end" },
    },
    clamp: {
      single: { display: "block", ...truncate },
      multi: {
        display: "-webkit-box",
        overflow: "hidden",
        WebkitBoxOrient: "vertical",
        WebkitLineClamp: "var(--mulbit-text-lines)",
      },
    },
  },
  defaultVariants: { textStyle: "t5", tone: "neutral" },
});
