import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { disabledText, FOCUS_RING_TRANSITION, focusRing, heldLens, iconSlot, lineBox, magnified, merge, onHighlight, raisedDrop, raisedFromPane, sunkenTrack, text, truncate, underLens, unmarked } from "./utils/index.ts";

const { color, dimension, duration, easing, material, radius, shadow } = vars;

/** An icon alone is larger than one beside a label. */
const icon = (size: string, alone: string) => ({ ...iconSlot(size), "&:only-child": { width: alone, height: alone } });

export default defineSlotRecipe({
  name: "segmented-control",
  description: "서로 배타적인 두 개에서 다섯 개의 보기 중 하나를 고릅니다.",
  slots: ["root", "pane", "track", "indicator", "item", "content", "icon", "label", "lens"],
  base: {
    root: {
      "--mulbit-mark-reach": "9px",
      position: "relative",
      display: "inline-grid",
      gridAutoFlow: "column",
      gridAutoColumns: "minmax(0, 1fr)",
      maxWidth: "100%",
      padding: dimension.x0_5,
      borderRadius: radius.full,
      isolation: "isolate",
      // A drag sideways moves the mark and not the page.
      touchAction: "pan-y",
    },
    // A layer and not the root, so that the lens can lie over it: glass in glass would see no page.
    pane: { position: "absolute", inset: 0, zIndex: -2, borderRadius: "inherit" },
    // The row when it is no glass. Under the lens it is seen smaller.
    track: sunkenTrack({ background: color.bg.onGlassWeak, _forcedColors: { outline: "1px solid CanvasText", outlineOffset: "-1px" } }),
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
      ...underLens(color.fg.onGlass, color.fg.onGlassMuted),
      _disabled: { ...disabledText, cursor: "not-allowed" },
      [unmarked]: { _checked: { background: material.drop.mark, boxShadow: material.drop.markRim, _forcedColors: { background: "Highlight" } } },
    },
    content: merge(magnified, { display: "inline-flex", alignItems: "center", minWidth: 0 }),
    icon: { "&:not(:last-child)": { marginInlineEnd: dimension.x1_5 } },
    label: truncate,
    lens: heldLens,
  },
  variants: {
    variant: { filled: {}, glass: { indicator: raisedFromPane, item: { _disabled: { color: color.fg.onGlassDisabled }, [unmarked]: { _checked: { background: material.drop.markOnPane, boxShadow: shadow.none, _forcedColors: { background: "Highlight" } } } } } },
    size: {
      small: { item: { height: lineBox(dimension.x9, "t4"), "--mulbit-segmented-control-room": dimension.x2, ...text("t4", "semibold") }, icon: icon(dimension.x4, dimension.x5) },
      medium: { item: { height: lineBox(dimension.x10, "t5"), "--mulbit-segmented-control-room": dimension.x3, ...text("t5", "semibold") }, icon: icon(dimension.x4_5, dimension.x6) },
    },
    fullWidth: { true: { root: { display: "grid", width: "100%" } } },
  },
  defaultVariants: { variant: "filled", size: "medium" },
});
