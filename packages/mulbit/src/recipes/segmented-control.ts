import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { FOCUS_RING_TRANSITION, focusRing, heldLens, iconSlot, lineBox, onHighlight, raisedDrop, raisedFromPane, text, truncate, unmarked } from "./utils/index.ts";

const { color, dimension, duration, easing, radius } = vars;

export default defineSlotRecipe({
  name: "segmented-control",
  description: "서로 배타적인 두 개에서 다섯 개의 보기 중 하나를 고릅니다.",
  slots: ["root", "pane", "indicator", "item", "icon", "label", "lens"],
  base: {
    root: {
      position: "relative",
      display: "inline-grid",
      gridAutoFlow: "column",
      gridAutoColumns: "minmax(0, 1fr)",
      maxWidth: "100%",
      padding: dimension.x1,
      borderRadius: radius.full,
      isolation: "isolate",
      // A drag sideways moves the mark and not the page.
      touchAction: "pan-y",
    },
    // A layer and not the root, so that the lens can lie over it: glass in glass would see no page.
    pane: { position: "absolute", inset: 0, zIndex: -2, borderRadius: "inherit" },
    indicator: raisedDrop,
    item: {
      ...focusRing(),
      position: "relative",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minWidth: 0,
      paddingInline: dimension.x1_5,
      // The room beside the label. It gives way before the label does.
      _before: { content: '""', flex: "0 999 auto", width: "var(--mulbit-segmented-control-room)" },
      _after: { content: '""', flex: "0 999 auto", width: "var(--mulbit-segmented-control-room)" },
      borderRadius: radius.full,
      color: color.fg.onGlassMuted,
      textAlign: "center",
      cursor: "pointer",
      userSelect: "none",
      transition: `color ${duration.color} ${easing.standard}, background-color ${duration.color} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
      _hover: { color: color.fg.onGlass },
      "&:active:not([data-checked],[data-disabled])": { background: color.bg.onGlassWeak },
      _checked: { color: color.fg.onGlass, _forcedColors: onHighlight },
      // While the lens is dragged, what lies under it is the one.
      ":has(> [data-under]) > &:not([data-under])": { color: color.fg.onGlassMuted },
      "&[data-under]": { color: color.fg.onGlass },
      _disabled: { color: color.fg.disabled, ".mulbit-glass &": { color: color.fg.onGlassDisabled }, cursor: "not-allowed", _forcedColors: { color: "GrayText" } },
      [unmarked]: { _checked: { background: color.bg.onGlassRaised } },
    },
    icon: { "&:not(:last-child)": { marginInlineEnd: dimension.x1_5 } },
    label: truncate,
    lens: heldLens,
  },
  variants: {
    variant: { filled: { root: { background: color.bg.onGlassWeak, _forcedColors: { outline: "1px solid CanvasText", outlineOffset: "-1px" } } }, glass: { indicator: raisedFromPane, item: { _disabled: { color: color.fg.onGlassDisabled } } } },
    size: {
      small: { item: { height: lineBox(dimension.x8, "t4"), "--mulbit-segmented-control-room": dimension.x2, ...text("t4", "semibold") }, icon: iconSlot(dimension.x4) },
      medium: { item: { height: lineBox(dimension.x9, "t5"), "--mulbit-segmented-control-room": dimension.x3, ...text("t5", "semibold") }, icon: iconSlot(dimension.x4_5) },
    },
    fullWidth: { true: { root: { display: "grid", width: "100%" } } },
  },
  defaultVariants: { variant: "filled", size: "medium" },
});
