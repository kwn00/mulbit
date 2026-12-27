import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { besideCorner, cornerButton, presence, shield, softScroll, text } from "./utils/index.ts";

const { color, dimension, radius, scale, zIndex } = vars;

export default defineSlotRecipe({
  name: "popover",
  description: "누른 요소 옆에 관련된 설명이나 간단한 설정을 띄웁니다.",
  slots: ["positioner", "popup", "header", "title", "description", "body", "close"],
  base: {
    positioner: { zIndex: zIndex.popup, ...shield },
    popup: {
      ...presence({ from: { scale: scale.enter } }),
      outline: "none",
      // It grows out of what opened it.
      transformOrigin: "var(--transform-origin)",
      display: "flex",
      flexDirection: "column",
      gap: dimension.x3,
      width: "320px",
      maxWidth: "var(--available-width)",
      maxHeight: "min(var(--available-height), 600px)",
      paddingBlock: dimension.x5,
      borderRadius: radius.r6,
      ...text("t4"),
      "&[hidden]": { display: "none" },
    },
    header: { display: "flex", flexDirection: "column", flexShrink: 0, gap: dimension.x1, paddingInline: dimension.x5 },
    title: { margin: 0, ...text("t5", "bold"), color: color.fg.onGlass, wordBreak: "keep-all", overflowWrap: "anywhere", textWrap: "balance" },
    description: { margin: 0, ...text("t4"), color: color.fg.onGlassMuted, wordBreak: "keep-all", overflowWrap: "anywhere", textWrap: "pretty" },
    body: softScroll(dimension.x5),
    close: cornerButton(dimension.x4, dimension.x8),
  },
  variants: {
    closable: { true: besideCorner(dimension.x9, dimension.x6) },
  },
});
