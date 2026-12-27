import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { FOCUS_RING_TRANSITION, focusRing, iconSlot, lineBox, onHighlight, raisedDrop, raisedFromPane, text, travellingDrop, unmarked } from "./utils/index.ts";

const { color, dimension, duration, easing, radius } = vars;

const size = (height: string, step: "t4" | "t5", icon: string) => ({
  trigger: { minHeight: lineBox(height, step), ...text(step, "semibold") },
  icon: iconSlot(icon),
});

export default defineSlotRecipe({
  name: "tabs",
  description: "한 화면에서 서로 다른 내용으로 옮겨 다닙니다.",
  slots: ["root", "bar", "list", "indicator", "trigger", "inner", "icon", "badge", "content"],
  base: {
    root: { minWidth: 0 },
    // The bar stays where it is, and the list scrolls in it when there are more tabs than room.
    bar: { position: "relative", display: "flex", maxWidth: "100%", minWidth: 0 },
    list: {
      position: "relative",
      display: "flex",
      flex: "0 1 auto",
      minWidth: 0,
      overflowX: "auto",
      overflowY: "hidden",
      overscrollBehaviorX: "contain",
      scrollbarWidth: "none",
      isolation: "isolate",
      "&::-webkit-scrollbar": { display: "none" },
      // Tabs that go on beyond an end fade out there. How far is set as the list is scrolled.
      mask: "linear-gradient(to right, transparent, #000 var(--mulbit-tabs-fade-left, 0px), #000 calc(100% - var(--mulbit-tabs-fade-right, 0px)), transparent)",
    },
    indicator: travellingDrop,
    trigger: {
      ...focusRing("inside"),
      position: "relative",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      margin: 0,
      border: 0,
      background: "none",
      whiteSpace: "nowrap",
      cursor: "pointer",
      userSelect: "none",
      transition: `color ${duration.color} ${easing.standard}, background-color ${duration.color} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
    },
    inner: { position: "relative", display: "inline-flex", alignItems: "center", gap: dimension.x1_5 },
    icon: {},
    badge: { display: "inline-flex", alignItems: "center" },
    content: { ...focusRing(), borderRadius: radius.r1, transition: FOCUS_RING_TRANSITION, "&[hidden]": { display: "none" } },
  },
  variants: {
    variant: {
      line: {
        bar: { boxShadow: `inset 0 -1px ${color.stroke.neutralWeak}` },
        list: { gap: dimension.x1 },
        indicator: { top: "auto", bottom: 0, height: "2px", zIndex: "auto", background: color.stroke.neutralContrast, _forcedColors: { background: "Highlight" } },
        trigger: {
          paddingInline: dimension.x3,
          borderRadius: radius.r3,
          color: color.fg.neutralMuted,
          ".mulbit-glass &": { color: color.fg.onGlassMuted },
          _hover: { color: color.fg.neutral },
          _selected: { color: color.fg.neutral },
          "&:active:not([data-active],[data-disabled])": { background: color.bg.transparentPressed },
          _disabled: { color: color.fg.disabled, ".mulbit-glass &": { color: color.fg.onGlassDisabled }, cursor: "not-allowed", _forcedColors: { color: "GrayText" } },
        },
      },
      pill: {
        bar: { width: "fit-content", borderRadius: radius.full },
        list: { padding: dimension.x1, borderRadius: "inherit" },
        indicator: { ...raisedDrop, ...raisedFromPane },
        trigger: {
          paddingInline: dimension.x4,
          borderRadius: radius.full,
          color: color.fg.onGlassMuted,
          _hover: { color: color.fg.onGlass },
          _selected: { color: color.fg.onGlass, _forcedColors: onHighlight },
          "&:active:not([data-active],[data-disabled])": { background: color.bg.onGlassWeak },
          _disabled: { color: color.fg.onGlassDisabled, cursor: "not-allowed", _forcedColors: { color: "GrayText" } },
          [unmarked]: { _selected: { background: color.bg.onGlassRaised } },
        },
      },
    },
    size: {
      small: size(dimension.x10, "t4", dimension.x4),
      medium: size(dimension.x11, "t5", dimension.x4_5),
    },
    /** All tabs are as wide as each other and fill the row together. */
    fullWidth: {
      true: {
        bar: { width: "100%" },
        list: { flex: "1 1 0" },
        trigger: { flex: "1 0 0", minWidth: "max-content" },
      },
    },
  },
  compoundVariants: [
    // Together with the padding of the bar a pill is as high as a line.
    { variant: "pill", size: "small", css: { trigger: { minHeight: lineBox(dimension.x8, "t4"), paddingInline: dimension.x3_5 } } },
    { variant: "pill", size: "medium", css: { trigger: { minHeight: lineBox(dimension.x9, "t5") } } },
  ],
  defaultVariants: { variant: "line", size: "medium" },
});
