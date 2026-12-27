import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { FOCUS_RING_TRANSITION, focusRing, iconSlot, lineBox, resetButton, text } from "./utils/index.ts";

const { color, dimension, duration, easing, radius } = vars;

/** 391px, or more with larger letters. */
const NARROW = "@container (max-width: 24.4375rem)";
const SIZE = lineBox(dimension.x10, "t4");
const NARROW_SIZE = lineBox(dimension.x8, "t3");

export default defineSlotRecipe({
  name: "pagination",
  description: "여러 쪽으로 나뉜 목록에서 쪽 사이를 옮겨 다닙니다.",
  slots: ["root", "list", "cell", "item", "ellipsis", "icon"],
  base: {
    root: { containerType: "inline-size", width: "100%", minWidth: 0 },
    list: {
      display: "flex",
      justifyContent: "center",
      gap: dimension.x1,
      margin: 0,
      padding: 0,
      listStyle: "none",
      // The usual nine cells do not fit beside each other on a small phone. They move together there, and
      // what is narrow makes room for long numbers.
      [NARROW]: { gap: 0 },
    },
    cell: {
      flex: "0 1 auto",
      display: "flex",
      justifyContent: "center",
      minWidth: SIZE,
      [NARROW]: { minWidth: "min-content", flex: `0 1 ${dimension.x8}` },
    },
    item: {
      ...resetButton,
      ...focusRing(),
      position: "relative",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minWidth: SIZE,
      height: SIZE,
      paddingInline: dimension.x1_5,
      borderRadius: radius.full,
      ...text("t4", "semibold"),
      fontVariantNumeric: "tabular-nums",
      color: color.fg.neutralMuted,
      ".mulbit-glass &": { color: color.fg.onGlassMuted },
      userSelect: "none",
      transition: `color ${duration.color} ${easing.standard}, background-color ${duration.color} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
      // A little more to hit, up to the next cell and no further.
      _after: { content: '""', position: "absolute", inset: `calc(${dimension.x0_5} * -1)` },
      "&:not([aria-current])": {
        _hover: { color: color.fg.neutral, background: color.bg.transparentPressed },
        _active: { color: color.fg.neutral, background: color.bg.onGlassWeakPressed },
      },
      _selected: {
        color: color.fg.onNeutralSolid,
        background: color.bg.neutralSolid,
        cursor: "default",
        _forcedColors: { color: "HighlightText", background: "Highlight", forcedColorAdjust: "none" },
      },
      _disabled: { color: color.fg.disabled, ".mulbit-glass &": { color: color.fg.onGlassDisabled }, cursor: "not-allowed", _forcedColors: { color: "GrayText" } },
      [NARROW]: {
        flex: "1 1 auto",
        minWidth: "auto",
        height: NARROW_SIZE,
        paddingInline: dimension.x0_5,
        _selected: { minWidth: NARROW_SIZE },
        ...text("t3", "semibold"),
        _after: { inset: `calc(${dimension.x1_5} * -1) 0` },
      },
    },
    ellipsis: {
      display: "grid",
      placeItems: "center",
      minWidth: 0,
      height: SIZE,
      color: color.fg.neutralMuted,
      ".mulbit-glass &": { color: color.fg.onGlassMuted },
      userSelect: "none",
      [NARROW]: { height: NARROW_SIZE },
    },
    icon: { ...iconSlot(dimension.x4_5), _rtl: { scale: "-1 1" } },
  },
});
