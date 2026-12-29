import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { answers, backdrop, centred, corners, overlayLevel, popOut, presence, softScroll, text } from "./utils/index.ts";

const { color, dimension, scale } = vars;

/** Between the answers and the edge. */
const INSET = dimension.x3_5;

export default defineSlotRecipe({
  name: "alert-dialog",
  description: "되돌리기 어려운 일을 하기 전에 한 번 더 묻습니다. 답하기 전에는 닫히지 않습니다.",
  slots: ["backdrop", "viewport", "popup", "content", "text", "title", "description", "footer", "action"],
  base: {
    backdrop: { ...backdrop(), ...overlayLevel },
    viewport: centred,
    popup: {
      // It grows out of the glass that opened it. This is for when there is none, or less motion is wanted.
      ...presence({ from: { scale: scale.enter } }),
      ...popOut.pane,
      outline: "none",
      display: "flex",
      flexDirection: "column",
      width: "100%",
      maxHeight: "100%",
      // Round about the same centre as the pills in it.
      ...corners(`calc(${dimension.x11} / 2 + ${INSET})`),
    },
    content: {
      ...popOut.content,
      display: "flex",
      flexDirection: "column",
      flex: "0 1 auto",
      minHeight: 0,
      gap: dimension.x5,
      paddingTop: dimension.x6,
      paddingBottom: INSET,
    },
    text: { ...softScroll(dimension.x7), display: "flex", flexDirection: "column", gap: dimension.spacingY.betweenText },
    title: { margin: 0, ...text("t6", "bold"), color: color.fg.onGlass, wordBreak: "keep-all", overflowWrap: "anywhere", textWrap: "balance" },
    description: {
      margin: 0,
      ...text("t5"),
      color: color.fg.onGlassMuted,
      wordBreak: "keep-all",
      overflowWrap: "anywhere",
      textWrap: "pretty",
      // Without a title it is what is asked.
      "&:first-child": { color: color.fg.onGlass },
    },
    footer: {
      ...answers,
      gap: dimension.x2_5,
      paddingInline: INSET,
      "& > :nth-child(n)": { flex: `1 1 calc(50% - ${dimension.x2_5} / 2)`, minWidth: "fit-content" },
      // For half a second it takes no press. An answer often lies where the button was that opened the dialog, and the
      // second half of a double click is no answer. Only pointers have to wait.
      "[data-open] &": { animation: "mulbit-alert-dialog-hold .5s" },
    },
  },
  keyframes: { "alert-dialog-hold": { "0%, 99.9%": { pointerEvents: "none" } } },
  variants: {
    size: {
      small: { popup: { maxWidth: "320px" } },
      medium: { popup: { maxWidth: "440px" } },
    },
    /** Of an answer of a dialog that is anchored. There the letters say it, on grey. */
    tone: { brand: {}, critical: { action: { "&:not(:disabled,[data-disabled])": { color: color.fg.criticalContrast } } } },
    /** Over the button that opened it, with the answers one over the other. */
    anchored: {
      true: {
        // The page around it is not dimmed, as with a menu. It only cannot be used.
        backdrop: { "&:has(+ * > [data-anchored])": { background: "transparent" } },
        popup: {
          maxWidth: "240px",
          ...corners(`calc(${dimension.x11} / 2 + ${dimension.x3})`),
          "&[data-anchored]": { position: "absolute", left: "var(--mulbit-anchored-x)", top: "var(--mulbit-anchored-y)" },
        },
        content: { gap: dimension.x4, paddingTop: dimension.x5, paddingBottom: dimension.x3 },
        text: { paddingInline: dimension.x2, marginInline: dimension.x3 },
        title: text("t5", "bold"),
        description: text("t4"),
        footer: { flexWrap: "nowrap", flexDirection: "column-reverse", gap: dimension.x2, paddingInline: dimension.x3, "& > :nth-child(n)": { flex: "none", width: "100%" } },
      },
    },
  },
  defaultVariants: { size: "small", tone: "brand" },
});
