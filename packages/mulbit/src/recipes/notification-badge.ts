import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { text } from "./utils/index.ts";

const { color, dimension, duration, easing, radius } = vars;

/** Where the badge sits: on the rim of a round target, which is also the corner of what is drawn in an icon. An eighth is a whole pixel in most sizes. */
const top = `min(12.5%, ${dimension.x3})`;
/** A number stands a little further out, or it would cover the icon. */
const end = `(${top} - var(--mulbit-notification-badge-out))`;
/**
 * How large a number is on the corner of something. In a line of text it grows with the reader's letters. An icon does
 * not, and a badge that did would cover it. The dock and a narrow sidebar, which put badges on corners themselves, say so
 * with `--mulbit-notification-badge-corner`.
 */
export const ON_CORNER = "min(1.125rem, 18px)";
const cut = (x: string) =>
  `radial-gradient(circle calc(var(--mulbit-notification-badge-size) / 2 + 2px) at ${x} ${top}, #0000 calc(100% - .5px), #000)`;

export default defineSlotRecipe({
  name: "notification-badge",
  description: "새로운 소식이 있음을 아이콘이나 버튼의 모서리에 알립니다.",
  slots: ["root", "target", "badge"],
  base: {
    // As wide as what is in it, also where the box around it would stretch it: the badge goes by its end.
    root: { position: "relative", display: "inline-flex", flexShrink: 0, width: "fit-content", maxWidth: "100%", maxHeight: "100%", verticalAlign: "middle" },
    target: {
      display: "inline-flex",
      maxWidth: "100%",
      maxHeight: "100%",
      // An icon without a size of its own: 24px, or less where the slot around it is smaller.
      "& > svg:not([width])": { display: "block", width: dimension.x6, height: dimension.x6, maxWidth: "100%", maxHeight: "100%" },
      // The badge is cut out of an icon or a picture. Never out of glass, which a mask would cut off
      // from the page, nor out of a button, whose shadow and ring it would cut away.
      "[data-shown] > &:not(:has(a,button,input,[tabindex],.mulbit-glass))": {
        mask: cut(`calc(100% - ${end})`),
        "[dir=rtl] &": { mask: cut(`calc${end}`) },
      },
    },
    badge: {
      display: "inline-grid",
      placeItems: "center",
      boxSizing: "border-box",
      flexShrink: 0,
      minWidth: "var(--mulbit-notification-badge-size)",
      height: "var(--mulbit-notification-badge-size)",
      borderRadius: radius.full,
      color: color.fg.onCriticalSolid,
      background: color.bg.criticalSolid,
      ...text("t1", "bold"),
      // `t1`, as long as the badge is 1.125rem.
      fontSize: "calc(var(--mulbit-notification-badge-size) * 11 / 18)",
      lineHeight: 1,
      fontVariantNumeric: "tabular-nums",
      whiteSpace: "nowrap",
      pointerEvents: "none",
      userSelect: "none",
      scale: "0",
      opacity: 0,
      transition: `scale ${duration.exit} ${easing.exit}, opacity ${duration.exit} ${easing.exit}`,
      "[data-shown] > &": {
        scale: "1",
        opacity: 1,
        transition: `scale ${duration.morph} ${easing.liquid}, opacity ${duration.color} ${easing.standard}`,
      },
      _forcedColors: { background: "Highlight", color: "HighlightText", forcedColorAdjust: "none" },
    },
  },
  variants: {
    kind: {
      dot: { root: { "--mulbit-notification-badge-size": dimension.x2, "--mulbit-notification-badge-out": "0px" } },
      count: {
        root: { "--mulbit-notification-badge-size": "var(--mulbit-notification-badge-corner, 1.125rem)", "--mulbit-notification-badge-out": dimension.x1 },
        badge: { paddingInline: "5px" },
      },
    },
    attached: {
      true: {
        root: { "--mulbit-notification-badge-corner": ON_CORNER },
        badge: {
          position: "absolute",
          top,
          // Longer numbers grow outwards and leave the target alone.
          insetInlineStart: `calc(100% - ${end} - var(--mulbit-notification-badge-size) / 2)`,
          translate: "0 -50%",
        },
      },
    },
  },
  defaultVariants: { kind: "count" },
});
