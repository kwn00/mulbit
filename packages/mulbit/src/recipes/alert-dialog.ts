import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { answers, backdrop, centred, overlayLevel, presence, softScroll, text } from "./utils/index.ts";

const { color, dimension, radius, scale } = vars;

export default defineSlotRecipe({
  name: "alert-dialog",
  description: "되돌리기 어려운 일을 하기 전에 한 번 더 묻습니다. 답하기 전에는 닫히지 않습니다.",
  slots: ["backdrop", "viewport", "popup", "text", "title", "description", "footer"],
  base: {
    backdrop: { ...backdrop(), ...overlayLevel },
    viewport: centred,
    popup: {
      ...presence({ from: { scale: scale.enter } }),
      outline: "none",
      display: "flex",
      flexDirection: "column",
      gap: dimension.x5,
      width: "100%",
      maxHeight: "100%",
      paddingTop: dimension.x6,
      // The answers are half as far from the edge as the words: a pill of 44px is then round about the same centre as the pane.
      paddingBottom: dimension.x3,
      borderRadius: radius.r8,
    },
    text: { ...softScroll(dimension.x6), display: "flex", flexDirection: "column", gap: dimension.spacingY.betweenText },
    title: { margin: 0, ...text("t6", "bold"), color: color.fg.onGlass, wordBreak: "keep-all", overflowWrap: "anywhere", textWrap: "balance" },
    description: { margin: 0, ...text("t5"), color: color.fg.onGlassMuted, wordBreak: "keep-all", overflowWrap: "anywhere", textWrap: "pretty" },
    footer: { ...answers, paddingInline: dimension.x3 },
  },
  variants: {
    size: {
      small: { popup: { maxWidth: "320px" } },
      medium: { popup: { maxWidth: "440px" } },
    },
  },
  defaultVariants: { size: "small" },
});
