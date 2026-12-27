import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { iconSlot, resetButton, text } from "./utils/index.ts";

const { color, dimension, duration, easing, lineHeight, radius, shadow } = vars;

const ONGOING = "[data-starting-style] > &, [data-ending-style] > &";

/** An item that is a tile: the mark of a press lies inside it, and their corners have the same centre. */
const tile = (corner: string) => ({
  root: { gap: dimension.x2 },
  item: { borderRadius: corner },
  trigger: {
    paddingInline: dimension.x5,
    _before: { inset: dimension.x1_5, borderRadius: `calc(${corner} - ${dimension.x1_5})` },
  },
  content: { paddingInline: dimension.x5 },
});

export default defineSlotRecipe({
  name: "accordion",
  description: "제목만 먼저 보여주고, 누르면 내용을 펼칩니다.",
  slots: ["root", "item", "header", "trigger", "prefixIcon", "text", "title", "description", "chevron", "panel", "content"],
  base: {
    root: { display: "flex", flexDirection: "column", width: "100%", minWidth: 0, color: color.fg.neutral, "--mulbit-accordion-muted": color.fg.neutralMuted, ".mulbit-glass &": { color: color.fg.onGlass, "--mulbit-accordion-muted": color.fg.onGlassMuted } },
    item: { minWidth: 0 },
    header: { margin: 0, font: "inherit" },
    trigger: {
      ...resetButton,
      position: "relative",
      isolation: "isolate",
      display: "flex",
      alignItems: "flex-start",
      gap: dimension.x3,
      width: "100%",
      paddingBlock: dimension.x4,
      outline: "none",
      textAlign: "start",
      userSelect: "none",
      // The fill of a press and the ring of the focus are a little smaller than what can be pressed.
      _before: {
        content: '""',
        position: "absolute",
        zIndex: -1,
        outline: "2px solid transparent",
        outlineOffset: "-2px",
        background: color.bg.transparent,
        transition: `background-color ${duration.color} ${easing.standard}, outline-color ${duration.color} ${easing.standard}`,
      },
      _focusVisible: { _before: { outlineColor: color.stroke.focusRing } },
      // A transparent outline is painted there, and would look like focus that never goes.
      _forcedColors: { _before: { outlineStyle: "none" }, _focusVisible: { _before: { outline: "2px solid Highlight" } } },
      _hover: { _before: { background: color.bg.transparentPressed } },
      _active: { _before: { background: color.bg.transparentPressed } },
      _disabled: { cursor: "not-allowed", color: color.fg.disabled, "--mulbit-accordion-muted": color.fg.disabled },
    },
    // As tall as the first line, so that both stay beside it when the title needs a second one.
    prefixIcon: iconSlot(lineHeight.t5),
    text: { flex: "1 1 0", minWidth: 0, wordBreak: "keep-all", overflowWrap: "anywhere" },
    title: { display: "block", ...text("t5", "semibold"), textWrap: "pretty" },
    description: { display: "block", marginTop: dimension.x0_5, ...text("t4"), color: "var(--mulbit-accordion-muted)", textWrap: "pretty" },
    chevron: {
      ...iconSlot(dimension.x5),
      height: lineHeight.t5,
      color: "var(--mulbit-accordion-muted)",
      transition: `rotate ${duration.d6} ${easing.standard}`,
      "[data-panel-open] > &": { rotate: "180deg" },
      _reducedMotion: { transition: "none" },
    },
    panel: {
      height: "var(--accordion-panel-height)",
      overflow: "hidden",
      // Room for the focus ring of what is in it.
      marginInline: `calc(${dimension.x1} * -1)`,
      paddingInline: dimension.x1,
      transition: `height ${duration.d6} ${easing.standard}`,
      _starting: { height: 0 },
      _ending: { height: 0 },
      _reducedMotion: { transition: "none" },
    },
    content: {
      // The panel cuts off what sticks out of it, so the focus ring of what stands first needs this much.
      paddingBlock: `${dimension.x1} ${dimension.x5}`,
      ...text("t5"),
      color: "var(--mulbit-accordion-muted)",
      wordBreak: "keep-all",
      overflowWrap: "anywhere",
      transition: `opacity ${duration.d6} ${easing.standard}`,
      [ONGOING]: { opacity: 0 },
      // It starts where the title starts. An accordion in it may have icons too, which are not meant.
      ".mulbit-accordion__item:has(> .mulbit-accordion__header .mulbit-accordion__prefixIcon) > * > &": { marginInlineStart: `calc(${lineHeight.t5} + ${dimension.x3})` },
    },
  },
  variants: {
    variant: {
      plain: {
        item: { "& + &": { borderTop: `1px solid ${color.stroke.neutralWeak}` } },
        trigger: { _before: { insetBlock: dimension.x1, insetInline: `calc(${dimension.x3} * -1)`, borderRadius: radius.r3 } },
      },
      separated: {
        ...tile(radius.r5),
        item: {
          borderRadius: radius.r5,
          background: color.bg.layerDefault,
          boxShadow: `0 0 0 1px ${color.stroke.neutralSubtle}, ${shadow.s1}`,
          ".mulbit-glass &": { background: color.bg.onGlassWeak, boxShadow: "none" },
          _forcedColors: { outline: "1px solid CanvasText" },
        },
      },
      glass: {
        ...tile(radius.r6),
        item: {
          borderRadius: radius.r6,
          "--mulbit-accordion-muted": color.fg.onGlassMuted,
        },
      },
    },
  },
  defaultVariants: { variant: "plain" },
});
