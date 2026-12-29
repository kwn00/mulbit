import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { answers, backdrop, besideCorner, centred, corners, cornerButton, overlayLevel, popOut, presence, softScroll, text } from "./utils/index.ts";

const { color, dimension, radius, scale } = vars;

export default defineSlotRecipe({
  name: "dialog",
  description: "하던 일을 잠시 멈추고 답하거나 확인해야 하는 내용을 띄웁니다.",
  slots: ["backdrop", "viewport", "popup", "content", "header", "title", "description", "body", "footer", "close"],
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
      ...corners(`calc(${radius.r8} + ${dimension.x1})`),
      // One dialog over another: the lower one steps back.
      "&[data-nested-dialog-open]": { scale: "calc(1 - 0.05 * var(--nested-dialogs))" },
      "@media (prefers-reduced-motion: reduce)": { "&[data-nested-dialog-open]": { scale: "none" } },
    },
    content: {
      ...popOut.content,
      display: "flex",
      flexDirection: "column",
      flex: "0 1 auto",
      minHeight: 0,
      gap: dimension.x4,
      paddingBlock: dimension.x6,
      // A form around the body and the footer changes nothing about how they lie.
      "& > form": { display: "contents" },
    },
    header: { display: "flex", flexDirection: "column", flexShrink: 0, gap: dimension.spacingY.betweenText, paddingInline: dimension.x6 },
    title: { margin: 0, ...text("t7", "bold"), color: color.fg.onGlass, wordBreak: "keep-all", overflowWrap: "anywhere", textWrap: "balance" },
    description: { margin: 0, ...text("t5"), color: color.fg.onGlassMuted, wordBreak: "keep-all", overflowWrap: "anywhere", textWrap: "pretty" },
    body: { ...softScroll(dimension.x6, { controls: true }), ...text("t5") },
    footer: { ...answers, paddingInline: dimension.x6 },
    // On the line of the title, as far from the side as from the top.
    close: cornerButton(dimension.x5, dimension.x9),
  },
  variants: {
    size: {
      small: { popup: { maxWidth: "320px" } },
      medium: { popup: { maxWidth: "440px" } },
      large: { popup: { maxWidth: "720px" } },
    },
    closable: { true: besideCorner("44px", dimension.x7) },
    /** The page behind stays in use, so only the pane itself is in the way of the pointer. */
    modeless: { true: { viewport: { pointerEvents: "none" }, popup: { "&[data-open]": { pointerEvents: "auto" } } } },
    footerLayout: {
      row: {},
      stack: { footer: { flexWrap: "nowrap", flexDirection: "column-reverse", "& > :nth-child(n)": { flex: "none", width: "100%" } } },
    },
  },
  defaultVariants: { size: "medium", footerLayout: "row" },
});
