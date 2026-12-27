import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { text } from "./utils/index.ts";

const { color, dimension, duration, easing } = vars;

/** Small text beside an input. On glass it takes the ink that can be read there. */
const note = { ...text("t3"), color: color.fg.neutralMuted, ".mulbit-glass &": { color: color.fg.onGlassMuted } };

export default defineSlotRecipe({
  name: "field",
  description: "입력 요소에 이름, 설명, 오류를 연결하는 틀입니다.",
  slots: ["root", "header", "label", "required", "indicator", "footer", "description", "error", "count"],
  base: {
    root: { display: "flex", flexDirection: "column", gap: dimension.x2, minWidth: 0, width: "100%" },
    header: { display: "flex", alignItems: "baseline", gap: dimension.x1_5 },
    label: {
      ...text("t4", "semibold"),
      minWidth: 0,
      color: color.fg.neutral,
      wordBreak: "keep-all",
      overflowWrap: "anywhere",
      _disabled: { color: color.fg.disabled },
    },
    required: { color: color.fg.critical, marginInlineStart: "2px", ".mulbit-glass &": { color: color.fg.criticalContrast } },
    indicator: { ...note, flexShrink: 0 },
    footer: {
      display: "flex",
      alignItems: "baseline",
      // Always there, so that a screen reader hears what comes into it, but it takes no room while it is empty.
      "&[data-empty]": { position: "absolute" },
    },
    description: { ...note, margin: 0, wordBreak: "keep-all", overflowWrap: "anywhere" },
    error: {
      ...text("t3"),
      color: color.fg.critical,
      margin: 0,
      wordBreak: "keep-all",
      overflowWrap: "anywhere",
      transition: `opacity ${duration.color} ${easing.standard}`,
      "@starting-style": { opacity: 0 },
      // On glass the error's own red would be too light over a dark page.
      ".mulbit-glass &": { color: color.fg.criticalContrast },
    },
    count: {
      ...note,
      flexShrink: 0,
      marginInlineStart: "auto",
      paddingInlineStart: dimension.x3,
      fontVariantNumeric: "tabular-nums",
      _invalid: { color: color.fg.critical, ".mulbit-glass &": { color: color.fg.criticalContrast } },
    },
  },
});
