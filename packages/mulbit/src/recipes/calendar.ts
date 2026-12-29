import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { FOCUS_RING_TRANSITION, focusRing, iconSlot, lineBox, resetButton, text } from "./utils/index.ts";

const { color, dimension, duration, easing, radius, scale } = vars;

/** The height of a week, and the most a day is wide. Where the calendar is narrow its days are smaller. */
const DAY = lineBox(dimension.x11, "t6");
const GAP = dimension.x0_5;
const HEAD = lineBox(dimension.x7, "t3");
/** A row of the lists of years and months. */
const ROW = lineBox(dimension.x10, "t6");
/**
 * As large as the reader has letters, up to what there is room for: the longest name of its kind has `--mulbit-calendar-letters`,
 * and `room` is a line of a single letter. Never smaller than letters are by themselves.
 */
const fitting = (step: "t3" | "t5" | "t6", own: string, room: string) => `min(${vars.fontSize[step]}, max(${own}, ${room} / var(--mulbit-calendar-letters)))`;
/** What is beside the words of the title: its own arrow, and both that turn the month. */
const BESIDE = "116px";
const muted = { color: color.fg.neutralSubtle, _onGlass: { color: color.fg.onGlassMuted } };
const round = (side: "Start" | "End") => ({ [`borderStart${side}Radius`]: radius.full, [`borderEnd${side}Radius`]: radius.full });

export default defineSlotRecipe({
  name: "calendar",
  description: "한 달을 펼쳐 날짜 하나나 기간을 고릅니다.",
  slots: ["root", "header", "title", "titleIcon", "turns", "turn", "body", "grid", "week", "weekdays", "weekday", "weeks", "cell", "day", "wheels", "wheel", "option"],
  base: {
    root: {
      // What is only for screen readers in it would otherwise make a page longer of which only a part scrolls.
      position: "relative",
      display: "flex",
      flexDirection: "column",
      gap: dimension.x1,
      width: "100%",
      maxWidth: `calc(7 * ${DAY})`,
      minWidth: 0,
      color: color.fg.neutral,
      fontVariantNumeric: "tabular-nums",
      _onGlass: { color: color.fg.onGlass },
      "&[data-disabled]": { color: color.fg.disabled, _onGlass: { color: color.fg.onGlassDisabled } },
    },
    header: { display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: dimension.x11, containerType: "inline-size" },
    title: {
      ...resetButton,
      ...focusRing(),
      display: "flex",
      alignItems: "center",
      gap: dimension.x1,
      minWidth: 0,
      minHeight: dimension.x11,
      // The words begin where the calendar does, in line with a title above it.
      marginInlineStart: `calc(${dimension.x2} * -1)`,
      paddingInline: dimension.x2,
      borderRadius: radius.full,
      textAlign: "start",
      ...text("t5", "bold"),
      fontSize: fitting("t5", "16px", `(100cqi - ${BESIDE}) / 0.7`),
      // Of its own letters, or two lines would lie far apart where those stay smaller than the reader's.
      lineHeight: 1.5,
      wordBreak: "keep-all",
      _disabled: { cursor: "not-allowed" },
    },
    titleIcon: {
      ...iconSlot(dimension.x4),
      color: color.fg.brandContrast,
      transition: `rotate ${duration.morph} ${easing.liquid}`,
      _rtl: { rotate: "180deg" },
      "[aria-expanded=true] > &": { rotate: "90deg" },
      "[data-disabled] &": { color: "inherit" },
    },
    turns: { display: "flex", flexShrink: 0 },
    turn: {
      ...resetButton,
      ...focusRing(),
      display: "grid",
      placeItems: "center",
      width: dimension.x11,
      height: dimension.x11,
      borderRadius: radius.full,
      color: color.fg.brandContrast,
      transition: `scale ${duration.press} ${easing.standard}, background-color ${duration.color} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
      "& > svg": { width: "22px", height: "22px", _rtl: { transform: "scaleX(-1)" } },
      _hover: { background: color.bg.onGlassWeak },
      "&:active:not([aria-disabled])": { background: color.bg.onGlassWeakPressed, scale: scale.pressSink },
      _disabled: { color: color.fg.disabled, cursor: "not-allowed", _onGlass: { color: color.fg.onGlassDisabled }, _forcedColors: { color: "GrayText" } },
    },
    // It grows and shrinks with the number of weeks, so that a month with one more does not jump.
    body: {
      "--mulbit-calendar-height": `calc(${HEAD} + var(--mulbit-calendar-weeks) * (${DAY} + ${GAP}))`,
      height: "var(--mulbit-calendar-height)",
      transition: `height ${duration.morph} ${easing.standard}`,
      _reducedMotion: { transition: "none" },
      // The header is a container, and has no width of its own. So the words of the title are here once more, unseen and
      // without a height: in a box that is as wide as what is in it the calendar gets no narrower than they need.
      _before: { content: "attr(data-title)", display: "block", height: 0, overflow: "hidden", visibility: "hidden", paddingInlineEnd: BESIDE, ...text("t5", "bold"), wordBreak: "keep-all" },
    },
    grid: {},
    week: { display: "grid", gridTemplateColumns: `repeat(7, minmax(0, ${DAY}))` },
    weekdays: { containerType: "inline-size" },
    weekday: { display: "grid", placeItems: "center", height: HEAD, ...text("t3", "medium"), fontSize: fitting("t3", "13px", "17cqi"), ...muted, "[data-disabled] &": { color: "inherit" } },
    // The next month comes from where the finger or the arrow points.
    weeks: {
      touchAction: "pan-y",
      "--mulbit-calendar-side": "1",
      _rtl: { "--mulbit-calendar-side": "-1" },
      transition: `translate ${duration.morph} ${easing.enter}, opacity ${duration.enter} ${easing.standard}`,
      "&[data-turned]": {
        "@starting-style": { opacity: 0, translate: "calc(var(--mulbit-calendar-turned) * var(--mulbit-calendar-side) * 32px) 0" },
        _reducedMotion: { "@starting-style": { translate: "none" } },
      },
    },
    cell: {
      position: "relative",
      display: "grid",
      placeItems: "center",
      height: DAY,
      marginBottom: GAP,
      containerType: "inline-size",
      // From the middle of the first day to the middle of the last, round where a week ends.
      "&[data-band]": {
        _before: { content: '""', position: "absolute", insetBlock: 0, insetInline: 0, margin: "auto 0", height: `min(100cqi, ${DAY})`, background: color.bg.onGlassWeak, _forcedColors: { borderBlock: "1px solid Highlight" } },
        "&:first-child": { _before: round("Start") },
        "&:last-child": { _before: round("End") },
      },
      "&[data-band=start]": { _before: { insetInlineStart: "50%" } },
      "&[data-band=end]": { _before: { insetInlineEnd: "50%" } },
    },
    day: {
      ...resetButton,
      ...focusRing(),
      outlineOffset: 0,
      position: "static",
      zIndex: 1,
      display: "grid",
      placeItems: "center",
      width: `min(100%, ${DAY})`,
      aspectRatio: "1",
      borderRadius: radius.full,
      ...text("t6"),
      // Large letters end at the cell where there is no room for it to grow with them.
      fontSize: `min(${vars.fontSize.t6}, 48cqi)`,
      lineHeight: 1,
      whiteSpace: "nowrap",
      userSelect: "none",
      transition: `scale ${duration.press} ${easing.standard}, background-color ${duration.color} ${easing.standard}, color ${duration.color} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
      // All of the cell can be pressed.
      _after: { content: '""', position: "absolute", inset: 0 },
      _hover: { backgroundColor: color.bg.onGlassWeak },
      "&:active:not(:disabled,[aria-disabled])": { scale: scale.pressSink },
      "&[aria-disabled]": { cursor: "not-allowed" },
      "&:is([aria-disabled],[data-beyond]):not([data-selected])": { color: color.fg.disabled, _onGlass: { color: color.fg.onGlassDisabled }, _forcedColors: { color: "GrayText" } },
      // Today is told by its dot as well as by its colour.
      "&[aria-current=date]:not([aria-disabled],[data-beyond],[data-selected],:disabled)": {
        color: color.fg.brandContrast,
        fontWeight: vars.fontWeight.semibold,
      },
      "&[aria-current=date]": {
        backgroundImage: "radial-gradient(circle, currentColor 2px, transparent 2.5px)",
        backgroundSize: "6px 6px",
        backgroundPosition: "50% calc(100% - 4px)",
        backgroundRepeat: "no-repeat",
        // There such a picture is gone from all but the chosen day.
        _forcedColors: { backgroundImage: "none", textDecoration: "underline 2px", textUnderlineOffset: "4px" },
      },
      "&[data-selected]": {
        color: color.fg.onBrandSolid,
        backgroundColor: color.bg.brandSolid,
        fontWeight: vars.fontWeight.semibold,
        _hover: { backgroundColor: color.bg.brandSolidPressed, _forcedColors: { backgroundColor: "Highlight" } },
        // The ring of the focus has the same colour there, so it keeps away from it.
        _forcedColors: { color: "HighlightText", backgroundColor: "Highlight", forcedColorAdjust: "none", outlineOffset: "2px" },
      },
      _disabled: { cursor: "not-allowed" },
      "&:disabled[data-selected]": {
        color: color.fg.neutralInverted,
        backgroundColor: color.fg.disabled,
        _forcedColors: { color: "Canvas", backgroundColor: "GrayText" },
      },
    },
    // The pill lies behind both lists, where what is chosen comes to stand.
    wheels: {
      position: "relative",
      display: "grid",
      // As wide as the days.
      gridTemplateColumns: `repeat(2, minmax(0, calc(3.5 * ${DAY})))`,
      height: "100%",
      _before: { content: '""', position: "absolute", insetInline: 0, top: "50%", height: ROW, marginTop: `calc(${ROW} / -2)`, borderRadius: radius.full, background: color.bg.onGlassWeak, _forcedColors: { border: "1px solid Highlight" } },
    },
    wheel: {
      ...focusRing("inside"),
      position: "relative",
      height: "var(--mulbit-calendar-height)",
      paddingBlock: `calc((var(--mulbit-calendar-height) - ${ROW}) / 2)`,
      borderRadius: radius.r4,
      overflowX: "hidden",
      overflowY: "auto",
      overscrollBehavior: "contain",
      scrollSnapType: "y mandatory",
      containerType: "inline-size",
      scrollbarWidth: "none",
      "&::-webkit-scrollbar": { display: "none" },
      mask: "linear-gradient(transparent, #000 40%, #000 60%, transparent)",
      _focusVisible: { mask: "none" },
    },
    option: {
      display: "grid",
      placeItems: "center",
      height: ROW,
      scrollSnapAlign: "center",
      ...text("t6"),
      fontSize: fitting("t6", "18px", "140cqi"),
      ...muted,
      cursor: "pointer",
      userSelect: "none",
      transition: `color ${duration.color} ${easing.standard}`,
      "&[aria-selected=true]": { color: color.fg.neutral, fontWeight: vars.fontWeight.semibold, _onGlass: { color: color.fg.onGlass } },
      _disabled: { color: color.fg.disabled, cursor: "not-allowed", _onGlass: { color: color.fg.onGlassDisabled } },
    },
  },
});
