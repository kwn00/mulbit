import { vars } from "../generated/vars.ts";
import { defineSlotRecipe, type StyleObject } from "../recipe/define.ts";
import { ON_CORNER } from "./notification-badge.ts";
import { backdrop, buttonIcon, corners, FOCUS_RING_TRANSITION, focusRing, heldLens, iconSlot, magnified, merge, overlayLevel, raisedDrop, raisedFromPane, resetButton, softScroll, text, truncate } from "./utils/index.ts";

const { color, dimension, duration, easing, radius, zIndex } = vars;

const WIDTH = "var(--mulbit-sidebar-width, 264px)";
const GAP = "var(--mulbit-sidebar-gap)";
/** What the screen keeps for itself at the edge that it stands at, such as the notch of a phone that is held sideways. */
const NOTCH = "var(--mulbit-sidebar-notch)";
const [TOP, BOTTOM] = ["env(safe-area-inset-top)", "env(safe-area-inset-bottom)"];
const [START, END] = ["var(--mulbit-safe-start)", "var(--mulbit-safe-end)"];
/** From that edge to the pane. */
const OUT = "var(--mulbit-sidebar-out)";
/** Past the edge, with its shadow. */
const [PAST_LEFT, PAST_RIGHT] = [`calc(-100% - 48px - ${OUT})`, `calc(100% + 48px + ${OUT})`];
/** From this width on it stands beside the page. `sidebar.tsx` asks for the same. */
const NARROW = "@media (max-width: 767.98px)";
const WIDE = "@media (min-width: 768px)";
const slide = `transform ${duration.d8} ${easing.enter}`;
/** The finger has it this far from its place. Base UI keeps that up to date. */
const HERE = "translateX(var(--drawer-swipe-movement-x, 0px))";
const AWAY = "translateX(var(--mulbit-sidebar-away))";
/** How far a row lies in from the pane, and its icon and label in the row. */
const INSET = dimension.x2_5;
const ROOM = dimension.x3_5;

/** While the mark is on its way or held, it lies over the rows by itself and they have no ground of their own. */
const LIFTED = "[data-mark][data-lifted] &[data-sidebar-item]";
/** What is written under the lens is larger, and begins where it did. */
const magnifiedLabel = merge(magnified, { transformOrigin: "left", _rtl: { transformOrigin: "right" } });

/** The edge of a bar beside it goes on beneath its glass. */
const OVER_BARS = `calc(${zIndex.bar} + 1)`;

/** The light ends where the window does, so far from the pane. */
const BLOCK = "var(--mulbit-ambience-top) var(--mulbit-ambience-bottom)";
const BEYOND = `calc(${dimension.x8} * -1)`;

const SPACE = "var(--mulbit-sidebar-space, 0px)";
/** Seen from one share of the sidebar's width on, counted from the edge of the picture, and wholly from another. */
const beyond = (from: number, to: number) => {
  const at = (share: number) => `calc(100% - ${SPACE} * ${1 - share})`;
  return `linear-gradient(var(--mulbit-bleed-to), transparent ${at(from)}, #000 ${at(to)})`;
};

/** One thing at each end of a row. */
const ends: StyleObject = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: dimension.x2 };

/** Without the plate that browsers put behind text there. */
const onHighlight: StyleObject = { background: "Highlight", color: "HighlightText", forcedColorAdjust: "none" };

export default defineSlotRecipe({
  name: "sidebar",
  description: "넓은 화면의 옆에 떠 있는 유리 위에 앱의 갈래를 늘어놓습니다. 내용은 그 뒤로 이어집니다.",
  slots: ["root", "content", "backdrop", "viewport", "header", "title", "body", "footer", "group", "groupLabel", "chevron", "panel", "list", "item", "icon", "label", "suffix", "trigger", "bleed", "copy", "drop", "lens"],
  base: {
    // Only holds the width that the pane takes, so that the page can keep clear of it.
    root: {
      "--mulbit-sidebar-space": "0px",
      transition: `--mulbit-sidebar-space ${duration.d8} ${easing.enter}`,
      "&[data-open]": { "--mulbit-sidebar-space": `calc(${WIDTH} + ${GAP} + max(${GAP}, ${NOTCH}))` },
      _reducedMotion: { transition: "none" },
      "@media (scripting: none)": { "& [data-sidebar-trigger]": { display: "none" } },
    },
    content: {
      display: "flex",
      flexDirection: "column",
      width: WIDTH,
      // The window ends there, and with it the light.
      "--mulbit-ambience-top": GAP,
      "--mulbit-ambience-bottom": GAP,
      outline: "none",
      ...corners("var(--mulbit-sidebar-radius)"),
      fontFamily: vars.fontFamily.sans,
      // It comes from beside the screen and does not fade: that would cut its glass off from the page.
      transform: HERE,
      transition: `${slide}, visibility 0s`,
      "&:not([data-open])": { transform: AWAY, visibility: "hidden", transition: `${slide}, visibility 0s ${duration.d8}` },
      _starting: { transform: AWAY },
      _ending: { transform: AWAY, visibility: "visible", transition: `transform ${duration.d6} ${easing.standard}` },
      "&[data-swiping]": { transitionDuration: "0ms" },
      _reducedMotion: { "&, &:not([data-open])": { transition: "none" } },
    },
    backdrop: { ...backdrop(), ...overlayLevel },
    viewport: { ...overlayLevel, position: "fixed", inset: 0, overflow: "clip" },
    header: {
      display: "flex",
      alignItems: "center",
      flexShrink: 0,
      gap: dimension.x1,
      minHeight: dimension.touchTarget,
      paddingBlockStart: dimension.x0_5,
      paddingInline: INSET,
    },
    title: { ...truncate, flex: "1 1 0", minWidth: 0, margin: 0, paddingInlineStart: dimension.x2_5, ...text("t5", "bold"), color: color.fg.onGlass },
    body: {
      ...softScroll("0px"),
      flex: "1 1 auto",
      margin: 0,
      padding: `${dimension.x2} ${INSET}`,
      display: "flex",
      flexDirection: "column",
      gap: dimension.x1,
      borderRadius: 0,
      // The mark goes from one row to another in it, under what is written there.
      position: "relative",
      isolation: "isolate",
    },
    drop: merge(raisedDrop, raisedFromPane, {
      "--mulbit-mark-fill": color.bg.onGlassSelected,
      _onGlass: { "--mulbit-mark-fill": color.bg.onGlassSelected },
      "[data-mark] > &": { visibility: "hidden" },
      "[data-lifted] > &": { visibility: "inherit" },
    }),
    lens: heldLens,
    footer: { flexShrink: 0, padding: `${dimension.x1} ${INSET} ${INSET}`, display: "flex", flexDirection: "column" },
    // Without a label to tell where it begins.
    group: { "* + &:not(:has(> [id]))": { marginBlockStart: dimension.x3 } },
    groupLabel: {
      ...resetButton,
      ...ends,
      // A label of several things, such as a name and a button, does the same with them. A name that is too long goes on in
      // another line, as nothing can end it in dots there. The ring of the button is not cut off.
      "& > .mulbit-sidebar__label:has(> *)": { ...ends, margin: "-4px", padding: "4px", whiteSpace: "normal", wordBreak: "keep-all", overflowWrap: "break-word" },
      width: "100%",
      minHeight: dimension.touchTarget,
      paddingInline: `${dimension.x2_5} ${dimension.x3}`,
      borderRadius: radius.full,
      ...text("t5", "semibold"),
      color: color.fg.onGlassMuted,
      cursor: "default",
      "&:is(button)": {
        ...focusRing("inside"),
        cursor: "pointer",
        userSelect: "none",
        transition: `color ${duration.color} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
        _hover: { color: color.fg.onGlass },
      },
    },
    chevron: {
      ...iconSlot("18px"),
      color: color.fg.onGlass,
      transition: `rotate ${duration.d6} ${easing.standard}`,
      "[data-panel-open] > &": { rotate: "0deg" },
      rotate: "-90deg",
      '[dir="rtl"] :not([data-panel-open]) > &': { rotate: "90deg" },
      _reducedMotion: { transition: "none" },
    },
    panel: {
      height: "var(--collapsible-panel-height)",
      overflow: "hidden",
      transition: `height ${duration.d6} ${easing.standard}`,
      _starting: { height: 0 },
      _ending: { height: 0 },
      _reducedMotion: { transition: "none" },
      // The rings of the rows are not cut off at rest.
      "&[data-open]:not([data-starting-style],[data-ending-style])": { overflow: "visible" },
    },
    list: { margin: 0, padding: 0, listStyle: "none", "& > li": { display: "flex" } },
    item: {
      ...resetButton,
      ...focusRing("inside"),
      position: "relative",
      display: "flex",
      alignItems: "center",
      // In a sidebar that is only a rail.
      "&[data-icon-only]": { justifyContent: "center" },
      // It fills its line in a list, and keeps its height where it stands in the sidebar by itself.
      "li > &": { flex: "1 1 0" },
      flexShrink: 0,
      gap: dimension.x3,
      minWidth: 0,
      minHeight: dimension.touchTarget,
      paddingInline: ROOM,
      paddingBlock: dimension.x2,
      borderRadius: radius.full,
      ...text("t5"),
      color: color.fg.onGlass,
      userSelect: "none",
      WebkitTouchCallout: "none",
      transition: `background-color ${duration.color} ${easing.standard}, color ${duration.color} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
      _hover: { background: color.bg.onGlassWeak },
      _active: { background: color.bg.onGlassWeakPressed },
      // It has its ground at once: the mark lay there until now.
      _selected: { ...text("t5", "semibold"), background: color.bg.onGlassSelected, transition: `color ${duration.color} ${easing.standard}, ${FOCUS_RING_TRANSITION}`, _forcedColors: onHighlight },
      // The mark is picked up there and nowhere else, so that a finger on any other row scrolls.
      "[data-mark] &[aria-current=page]": { touchAction: "pan-x" },
      [LIFTED]: { background: "none", transition: `color ${duration.color} ${easing.standard}, ${FOCUS_RING_TRANSITION}` },
      [`${LIFTED}[aria-current=page]:not([data-under])`]: { color: color.fg.onGlass, _forcedColors: { color: "CanvasText" } },
      [`${LIFTED}[data-under]`]: { _forcedColors: { color: "HighlightText" } },
      _disabled: { color: color.fg.onGlassDisabled, cursor: "not-allowed", _forcedColors: { color: "GrayText" } },
    },
    icon: merge(buttonIcon("22px"), magnified),
    label: merge(magnifiedLabel, { ...truncate, flex: "1 1 0", minWidth: 0 }),
    suffix: {
      flexShrink: 0,
      display: "flex",
      alignItems: "center",
      ...text("t4"),
      color: color.fg.onGlassMuted,
      _forcedColors: { color: "inherit" },
      // Beside an icon alone there is no room for it. It is on the corner of that, as in the dock, and grows away from it
      // as far as the edge of the pane.
      "[data-icon-only] > &": {
        "--mulbit-notification-badge-corner": ON_CORNER,
        position: "absolute",
        top: "calc(50% - 8px)",
        insetInlineStart: "calc(50% + 3px)",
        whiteSpace: "nowrap",
        translate: `min(0px, calc(${WIDTH} / 2 - 5px - 100%)) -50%`,
        _rtl: { translate: `max(0px, calc(100% + 5px - ${WIDTH} / 2)) -50%` },
      },
    },
    trigger: {
      ...resetButton,
      ...focusRing("inside"),
      display: "grid",
      placeItems: "center",
      flexShrink: 0,
      width: dimension.touchTarget,
      height: dimension.touchTarget,
      marginInlineStart: "auto",
      borderRadius: radius.full,
      color: color.fg.onGlass,
      userSelect: "none",
      transition: `background-color ${duration.color} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
      _hover: { background: color.bg.onGlassWeak },
      _active: { background: color.bg.onGlassWeakPressed },
      "& > svg": { display: "block", width: "22px", height: "22px" },
    },
    // The picture, and beside it copies that are turned over at its edge: a sharp one, and over it blurred ones.
    bleed: { position: "relative" },
    copy: {
      position: "absolute",
      insetBlock: 0,
      overflow: "clip",
      // The pointer finds it, or the sidebar would not know that it lies over a picture.
      userSelect: "none",
      "& > *": { position: "absolute", insetBlock: 0, transform: "scaleX(-1)" },
      "&[data-blur=some]": { mask: beyond(0, 0.28), "& > *": { filter: "blur(4px)" } },
      "&[data-blur=more]": { mask: beyond(0.14, 0.62), "& > *": { filter: "blur(16px)" } },
    },
  },
  variants: {
    side: {
      // The room it takes under the name of its side as well: a bar in the page may stand between two sidebars.
      start: {
        root: { "--mulbit-sidebar-notch": START, "--mulbit-sidebar-start": SPACE },
        content: { "--mulbit-sidebar-notch": START, "--mulbit-sidebar-away": PAST_LEFT, insetInlineStart: OUT, "--mulbit-ambience-left": OUT, _rtl: { "--mulbit-sidebar-away": PAST_RIGHT, "--mulbit-ambience-left": "initial", "--mulbit-ambience-right": OUT } },
        copy: {
          "--mulbit-bleed-to": "to left",
          insetInline: `calc(${SPACE} * -1) 0`,
          "& > *": { insetInline: `${SPACE} 0`, transformOrigin: "left" },
          _rtl: { "--mulbit-bleed-to": "to right", "& > *": { transformOrigin: "right" } },
        },
      },
      end: {
        root: { "--mulbit-sidebar-notch": END, "--mulbit-sidebar-end": SPACE },
        content: { "--mulbit-sidebar-notch": END, "--mulbit-sidebar-away": PAST_RIGHT, insetInlineEnd: OUT, "--mulbit-ambience-right": OUT, _rtl: { "--mulbit-sidebar-away": PAST_LEFT, "--mulbit-ambience-right": "initial", "--mulbit-ambience-left": OUT } },
        copy: {
          "--mulbit-bleed-to": "to right",
          insetInline: `0 calc(${SPACE} * -1)`,
          "& > *": { insetInline: `0 ${SPACE}`, transformOrigin: "right" },
          _rtl: { "--mulbit-bleed-to": "to left", "& > *": { transformOrigin: "left" } },
        },
      },
    },
    variant: {
      floating: {
        root: { "--mulbit-sidebar-gap": dimension.x2 },
        content: { "--mulbit-sidebar-gap": dimension.x2, "--mulbit-sidebar-out": `max(${GAP}, ${NOTCH})`, "--mulbit-ambience-top": `max(${GAP}, ${TOP})`, "--mulbit-ambience-bottom": `max(${GAP}, ${BOTTOM})`, "--mulbit-sidebar-radius": `max(${radius.r3}, calc(var(--mulbit-window-radius, ${radius.r8}) - ${dimension.x2}))` },
      },
      docked: {
        root: { "--mulbit-sidebar-gap": "0px" },
        // Its glass goes on to the edge, and what is in it keeps clear of that.
        content: { "--mulbit-sidebar-gap": "0px", "--mulbit-sidebar-out": "0px", "--mulbit-sidebar-radius": "0px", width: `calc(${WIDTH} + ${NOTCH})`, paddingBlock: `${TOP} ${BOTTOM}` },
      },
    },
    position: {
      fixed: {
        root: {
          [NARROW]: { "&[data-open]": { "--mulbit-sidebar-space": "0px" } },
          // The server leaves both triggers in the page, as it does not know which one is wanted.
          [WIDE]: { '& [data-sidebar-trigger="spare"]': { display: "none" } },
        },
        content: {
          position: "fixed",
          zIndex: OVER_BARS,
          insetBlock: BLOCK,
          // From the server it comes for any width. Later on it is not there when the page is too narrow. To hide it
          // here then as well would take the focus away from what is in it.
          [NARROW]: { "&[data-unsure]": { display: "none" } },
          // Nothing could ever open it there, so it stands before the page.
          [`${NARROW} and (scripting: none)`]: {
            "&[data-unsure]": { display: "flex", position: "relative", inset: 0, zIndex: "auto", width: "auto", margin: GAP, transform: "none", visibility: "visible" },
          },
        },
      },
      // In a frame in the page it is nowhere near the edges of the screen.
      absolute: {
        root: { "--mulbit-sidebar-notch": "0px" },
        content: { "--mulbit-sidebar-notch": "0px", "--mulbit-ambience-top": GAP, "--mulbit-ambience-bottom": GAP, position: "absolute", zIndex: OVER_BARS, insetBlock: BLOCK, paddingBlock: 0 },
      },
    },
    tone: {
      brand: { item: { _selected: { color: color.fg.brandContrast, _forcedColors: onHighlight }, "&[data-under]": { color: color.fg.brandContrast, _forcedColors: { color: "HighlightText" } } } },
      neutral: {},
    },
  },
  // The pane goes on outside of the window, so that it has no rim there. Not at the bottom and on the right: what
  // Chromium finds beyond those is black.
  compoundVariants: [
    { side: "start", variant: "docked", css: { content: { paddingInlineStart: NOTCH, "--mulbit-ambience-pane": `${BEYOND} 0 0 ${BEYOND}`, _rtl: { "--mulbit-ambience-pane": `${BEYOND} 0 0` } } } },
    { side: "end", variant: "docked", css: { content: { paddingInlineEnd: NOTCH, "--mulbit-ambience-pane": `${BEYOND} 0 0`, _rtl: { "--mulbit-ambience-pane": `${BEYOND} 0 0 ${BEYOND}` } } } },
  ],
  defaultVariants: { side: "start", variant: "floating", position: "fixed", tone: "brand" },
});
