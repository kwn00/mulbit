import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { text } from "./utils/index.ts";

const { color, dimension } = vars;

export default defineSlotRecipe({
  name: "result-section",
  description: "화면이나 영역이 비었거나, 일이 끝났거나, 잘못되었음을 그 자리에서 알립니다.",
  slots: ["root", "asset", "text", "title", "description", "actions"],
  base: {
    root: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      flexGrow: 1,
      width: "100%",
      minWidth: 0,
      textAlign: "center",
      color: color.fg.neutral,
      wordBreak: "keep-all",
      overflowWrap: "anywhere",
    },
    asset: { display: "flex", justifyContent: "center", maxWidth: "100%", color: color.fg.neutralSubtle, ".mulbit-glass &": { color: color.fg.onGlassMuted } },
    text: { display: "flex", flexDirection: "column", maxWidth: "400px" },
    title: { margin: 0, textWrap: "balance" },
    description: { margin: 0, color: color.fg.neutralMuted, textWrap: "balance", ".mulbit-glass &": { color: color.fg.onGlassMuted } },
    actions: { display: "flex", flexDirection: "column", alignItems: "center", gap: dimension.x1, maxWidth: "100%" },
  },
  variants: {
    size: {
      medium: {
        root: { padding: `${dimension.x8} ${dimension.x6}` },
        asset: { marginBottom: dimension.x4 },
        text: { gap: dimension.x1 },
        title: text("t6", "bold"),
        description: text("t4"),
        actions: { marginTop: dimension.x5 },
      },
      large: {
        root: { padding: `${dimension.x12} ${dimension.x6}` },
        asset: { marginBottom: dimension.x6 },
        text: { gap: dimension.x2 },
        title: text("t9", "bold"),
        description: text("t5"),
        actions: { marginTop: dimension.x7 },
      },
    },
  },
  defaultVariants: { size: "large" },
});
