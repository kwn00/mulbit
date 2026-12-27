import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { fieldBox, forcedEdge, glassBox } from "./text-field.ts";
import { focusRing, iconSlot, lineBox, presence, resetButton, shield, text, truncate } from "./utils/index.ts";

const { color, dimension, duration, easing, radius, scale, zIndex } = vars;

// The pane has a background of its own, which "none" would take away.
const { background: _, ...bareButton } = resetButton;
const thinEdge = { _after: { boxShadow: `inset 0 0 0 1px ${color.stroke.neutralWeak}` } };
const muted = { color: color.fg.neutralMuted, ".mulbit-glass &": { color: color.fg.onGlassMuted } };
const size = (height: string, paddingX: string, gap: string, corner: string, icon: string) => ({
  trigger: { height: lineBox(height, "t5"), paddingInline: paddingX, gap, borderRadius: corner },
  prefixIcon: iconSlot(icon),
  icon: iconSlot(icon),
});

export default defineSlotRecipe({
  name: "select",
  description: "여러 보기 중 하나를 목록에서 고릅니다.",
  slots: [
    "trigger", "value", "placeholder", "prefixIcon", "icon",
    "positioner", "popup", "list", "group", "groupLabel", "item", "itemIcon", "itemText", "itemLabel", "itemDescription", "indicator", "empty",
  ],
  base: {
    trigger: {
      ...bareButton,
      ...fieldBox("&[data-popup-open]"),
      ...focusRing(),
      display: "flex",
      alignItems: "center",
      width: "100%",
      textAlign: "start",
      userSelect: "none",
      ...text("t5"),
      // Written out, so that it comes after the focus ring and not in the place of the ring's own.
      "@media (forced-colors: active)": forcedEdge("&:is(:focus-visible,[data-popup-open])"),
    },
    value: { ...truncate, flex: "1 1 0", minWidth: 0 },
    placeholder: { color: color.fg.placeholder, ".mulbit-glass &": { color: color.fg.onGlassMuted }, ":disabled &": { color: "inherit" } },
    prefixIcon: { ...muted, ":disabled > &": { color: "inherit" } },
    icon: {
      ...muted,
      // The arrow is narrower than its square. Its tip is where the text would end.
      marginInlineEnd: "-4px",
      transition: `rotate ${duration.morph} ${easing.liquid}`,
      ":disabled > &": { color: "inherit" },
      "[data-popup-open] > &": { rotate: "180deg" },
    },
    positioner: { zIndex: zIndex.popup, outline: "none", ...shield },
    popup: {
      ...presence({ from: { scale: scale.enter } }),
      transformOrigin: "var(--transform-origin)",
      minWidth: "var(--anchor-width)",
      // Beside a narrow trigger it takes the room it needs. Under a wide one the two are one column.
      maxWidth: "max(var(--anchor-width), min(var(--available-width), 240px))",
      borderRadius: radius.r5,
      _focusVisible: { outlineStyle: "none" },
      ...text("t5"),
    },
    // It scrolls itself, up to the round corners of the glass, which stays where it is.
    list: {
      // Half a row at the end tells that there are more.
      maxHeight: `min(var(--available-height), ${dimension.x2} + 8.5 * ${dimension.touchTarget})`,
      padding: dimension.x2,
      borderRadius: "inherit",
      overflowY: "auto",
      overscrollBehavior: "contain",
      scrollPaddingBlock: dimension.x2,
      scrollbarWidth: "thin",
      scrollbarColor: `${color.bg.onGlassWeakPressed} transparent`,
      outline: "none",
    },
    group: { "& + &": { marginTop: dimension.x2 } },
    groupLabel: { ...text("t3", "semibold"), padding: `${dimension.x2} ${dimension.x2_5} ${dimension.x1}`, color: color.fg.onGlassMuted, wordBreak: "keep-all" },
    item: {
      display: "flex",
      alignItems: "flex-start",
      gap: dimension.x2_5,
      minHeight: dimension.touchTarget,
      padding: dimension.x2_5,
      borderRadius: radius.r3,
      color: color.fg.onGlass,
      outline: "none",
      cursor: "pointer",
      userSelect: "none",
      _highlighted: { background: color.bg.onGlassWeak },
      _active: { background: color.bg.onGlassWeakPressed },
      _disabled: { color: color.fg.onGlassDisabled, cursor: "not-allowed" },
      _forcedColors: { _highlighted: { background: "Highlight", color: "HighlightText", forcedColorAdjust: "none" } },
    },
    itemIcon: { ...iconSlot(dimension.x5), marginBlock: "2px", color: color.fg.onGlassMuted, "[data-disabled] > &": { color: "inherit" } },
    itemText: { display: "flex", flexDirection: "column", flex: "1 1 auto", minWidth: 0 },
    itemLabel: { wordBreak: "keep-all", overflowWrap: "anywhere" },
    itemDescription: {
      ...text("t3"),
      color: color.fg.onGlassMuted,
      wordBreak: "keep-all",
      overflowWrap: "anywhere",
      "[data-disabled] &": { color: "inherit" },
      _forcedColors: { color: "inherit" },
    },
    // Its room is always there, so that the text does not move when it comes.
    indicator: { ...iconSlot(dimension.x5), marginBlock: "2px", marginInlineEnd: "-4px" },
    empty: { padding: dimension.x2_5, color: color.fg.onGlassMuted },
  },
  variants: {
    variant: {
      filled: {
        trigger: {
          background: color.bg.onGlassWeak,
          _hover: { background: color.bg.onGlassWeakPressed },
          _active: { background: color.bg.onGlassWeakPressed },
        },
      },
      glass: {
        trigger: {
          ...glassBox,
          // The ring for the keyboard takes the place of the edge that solid glass has.
          ':where([data-mulbit-transparency="reduced"]) &': thinEdge,
          "@media (prefers-reduced-transparency: reduce), (prefers-contrast: more)": thinEdge,
        },
      },
    },
    size: {
      medium: size(dimension.x11, dimension.x3_5, dimension.x2, radius.r3, dimension.x4_5),
      large: size(dimension.x13, dimension.x4_5, dimension.x2_5, radius.r4, dimension.x5),
    },
  },
  defaultVariants: { variant: "filled", size: "large" },
});
