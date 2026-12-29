import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { optionPane, optionRows, ROW_RING } from "./select.ts";
import { fieldBox, fieldInput, glassBox } from "./text-field.ts";
import { corners, FOCUS_RING_TRANSITION, focusRing, iconSlot, lineBox, merge, resetButton, shield, text, truncate, whenContrast } from "./utils/index.ts";

const { color, dimension, duration, easing, radius, zIndex } = vars;

const muted = { color: color.fg.neutralMuted, _onGlass: { color: color.fg.onGlassMuted }, "[data-disabled] > &": { color: "inherit" } };

/** A round button in the field, whose mark ends where the text would. */
const mark = {
  ...resetButton,
  ...focusRing(),
  outlineOffset: 0,
  position: "relative",
  display: "grid",
  placeItems: "center",
  flexShrink: 0,
  width: dimension.x6,
  height: dimension.x6,
  marginInlineEnd: "-4px",
  borderRadius: radius.full,
  userSelect: "none",
  // Easy to hit, but never over the text before it.
  _after: { content: '""', position: "absolute", insetBlock: "-10px", insetInline: "-4px" },
} as const;

/** `beside` is how far a chip is from the edge of the box, all around. */
const size = (height: string, paddingX: string, gap: string, corner: string, icon: string, chip: string) => ({
  root: {
    minHeight: lineBox(height, "t5"),
    paddingInline: paddingX,
    gap,
    ...corners(corner),
    "&[data-multiple]": { paddingBlock: `calc((${lineBox(height, "t5")} - ${lineBox(chip, "t4")}) / 2)` },
    // The first chip is as far from the side as from above.
    "&:has([data-chip])": { paddingInlineStart: `calc((${lineBox(height, "t5")} - ${lineBox(chip, "t4")}) / 2)` },
  },
  prefixIcon: iconSlot(icon),
  chip: { minHeight: lineBox(chip, "t4"), borderRadius: `calc(${corner} - (${height} - ${chip}) / 2)` },
  // As high as the chips, so that all lines of them are as far from each other.
  input: { "[data-multiple] &": { height: lineBox(chip, "t4") } },
  // The arrow is where that of a Select is.
  trigger: { marginInlineEnd: `calc((${dimension.x6} - ${icon}) / -2 - 4px)`, "& > svg": { width: icon, height: icon } },
});

export default defineSlotRecipe({
  name: "combobox",
  description: "글자를 쳐서 목록을 좁혀 가며 고릅니다.",
  slots: [
    "root", "prefixIcon", "chips", "chip", "chipText", "chipRemove", "input", "clear", "trigger",
    "positioner", "popup", "list", "group", "groupLabel", "item", "itemIcon", "itemText", "itemLabel", "itemDescription", "indicator", "empty", "status",
  ],
  base: {
    root: { ...fieldBox("&:has(input:focus)"), display: "flex", alignItems: "center", width: "100%", cursor: "text", ...text("t5") },
    prefixIcon: { ...muted, flexShrink: 0, userSelect: "none" },
    chips: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: dimension.x1_5, flex: "1 1 0", minWidth: 0 },
    chip: {
      ...focusRing(),
      outlineOffset: 0,
      display: "inline-flex",
      alignItems: "center",
      minWidth: 0,
      maxWidth: "100%",
      paddingInlineStart: dimension.x2_5,
      background: color.bg.onGlassWeakPressed,
      cursor: "default",
      userSelect: "none",
      ...text("t4", "medium"),
      "&:is([data-readonly],[data-disabled])": { paddingInlineEnd: dimension.x2_5 },
      _forcedColors: { outline: "1px solid ButtonBorder", outlineOffset: "-1px", _focusVisible: { outline: "2px solid Highlight" } },
    },
    chipText: { ...truncate, minWidth: 0 },
    chipRemove: {
      ...resetButton,
      position: "relative",
      display: "grid",
      placeItems: "center",
      flexShrink: 0,
      alignSelf: "stretch",
      width: dimension.x7,
      ...muted,
      transition: `color ${duration.color} ${easing.standard}`,
      "& > svg": { width: "14px", height: "14px" },
      _hover: { color: "inherit" },
      _active: { color: "inherit" },
      _after: { content: '""', position: "absolute", insetBlock: "-4px", insetInline: "0" },
      "[data-chip]:is([data-readonly],[data-disabled]) > &": { display: "none" },
    },
    input: {
      ...fieldInput,
      flex: "1 1 0",
      width: 0,
      // Where there is less room for it beside the chips, it goes on in a line of its own.
      minWidth: "min(48px, 100%)",
      alignSelf: "stretch",
      textOverflow: "ellipsis",
      // As wide as what is written, it does so only when it has to, and an empty one never.
      "@supports (field-sizing: content)": {
        "[data-chip] ~ &": { fieldSizing: "content", flex: "1 1 auto", width: "auto", minWidth: dimension.x4, maxWidth: "100%" },
      },
      // Nothing can be written there, so beside chips it needs no room.
      "[data-chip] ~ &:is(:read-only,:disabled)": { minWidth: "1px" },
    },
    clear: {
      ...mark,
      "& > svg": { width: dimension.x5, height: dimension.x5 },
      color: color.fg.neutralSubtle,
      transition: `color ${duration.color} ${easing.standard}, opacity ${duration.color} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
      _starting: { opacity: 0 },
      _ending: { opacity: 0 },
      _onGlass: { color: color.fg.onGlassMuted, "& > svg": { opacity: 0.75 } },
      "[data-readonly] > &, [data-disabled] > &": { display: "none" },
      _hover: { color: color.fg.neutral },
      _active: { color: color.fg.neutral },
    },
    trigger: {
      ...mark,
      ...muted,
      "& > svg": { transition: `rotate ${duration.morph} ${easing.liquid}` },
      "&[data-popup-open] > svg": { rotate: "180deg" },
    },
    positioner: { zIndex: zIndex.popup, outline: "none", ...shield },
    ...optionPane,
    list: { ...optionPane.list, "&[data-empty]": { padding: 0 } },
    ...optionRows,
    // The first row is also marked while one types, in a pale shade.
    item: merge(optionRows.item, { "@media (forced-colors: none)": whenContrast({ "&[data-highlighted]:not(:hover)": ROW_RING }) }),
    empty: { padding: `${dimension.x4} ${dimension.x5}`, color: color.fg.onGlassMuted, wordBreak: "keep-all" },
    status: { display: "flex", alignItems: "center", gap: dimension.x2, padding: `${dimension.x4} ${dimension.x5}`, color: color.fg.onGlassMuted },
  },
  variants: {
    variant: {
      filled: { root: { background: color.bg.onGlassWeak } },
      glass: { root: glassBox },
    },
    size: {
      medium: size(dimension.x11, dimension.x3_5, dimension.x2, radius.r3, dimension.x4_5, dimension.x7),
      large: size(dimension.x13, dimension.x4_5, dimension.x2_5, radius.r4, dimension.x5, dimension.x8),
    },
  },
  defaultVariants: { variant: "filled", size: "large" },
});
