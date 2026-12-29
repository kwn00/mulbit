import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { besideCorner, corners, cornerButton, popOut, presence, shield, softScroll, text } from "./utils/index.ts";

const { color, dimension, radius, scale, zIndex } = vars;

export default defineSlotRecipe({
  name: "popover",
  description: "누른 요소 옆에 관련된 설명이나 간단한 설정을 띄웁니다.",
  slots: ["positioner", "popup", "content", "header", "title", "description", "body", "close"],
  base: {
    positioner: { zIndex: zIndex.popup, ...shield },
    popup: {
      // It grows out of what opened it. This is for when there is nothing, or less motion is wanted.
      ...presence({ from: { scale: scale.enter } }),
      ...popOut.pane,
      outline: "none",
      // What has the focus lies out of sight beneath it.
      "&[data-opener-focused]": { outline: `2px solid ${color.stroke.focusRing}`, outlineOffset: "2px", _forcedColors: { outlineColor: "Highlight" } },
      transformOrigin: "var(--transform-origin)",
      display: "flex",
      flexDirection: "column",
      width: "320px",
      maxWidth: "var(--available-width)",
      maxHeight: "min(var(--available-height), 600px)",
      ...corners(radius.r8),
      ...text("t4"),
      "&[hidden]": { display: "none" },
    },
    content: {
      ...popOut.content,
      display: "flex",
      flexDirection: "column",
      flex: "0 1 auto",
      minHeight: 0,
      gap: dimension.x3,
      paddingBlock: dimension.x5,
    },
    header: { display: "flex", flexDirection: "column", flexShrink: 0, gap: dimension.x1, paddingInline: dimension.x5 },
    title: { margin: 0, ...text("t5", "bold"), color: color.fg.onGlass, wordBreak: "keep-all", overflowWrap: "anywhere", textWrap: "balance" },
    description: { margin: 0, ...text("t4"), color: color.fg.onGlassMuted, wordBreak: "keep-all", overflowWrap: "anywhere", textWrap: "pretty" },
    body: softScroll(dimension.x5, { controls: true }),
    close: cornerButton(dimension.x3_5, dimension.x8),
  },
  variants: {
    closable: { true: besideCorner(dimension.x9, dimension.x6) },
  },
});
