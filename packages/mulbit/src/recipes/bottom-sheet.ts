import { vars } from "../generated/vars.ts";
import { defineSlotRecipe, type StyleObject } from "../recipe/define.ts";
import { answers, backdrop, besideCorner, cornerButton, FOCUS_RING_TRANSITION, focusRing, overlayLevel, softScroll, text, touchTarget } from "./utils/index.ts";

const { color, dimension, duration, easing, radius } = vars;

/** Between a sheet and the edges of the screen. */
const GAP = dimension.x2;
/** What is in it stays this far from the edges of the sheet. */
const INSET = dimension.x5;
/** Its corners. The lower ones lie in those of the screen and are rounder. */
const UPPER = `(${radius.r8} + ${dimension.x1_5}) * var(--mulbit-corner-reach)`;
const LOWER = `(${radius.r8} + ${dimension.x4}) * var(--mulbit-corner-reach)`;
/** How much of its way up a sheet has gone when it has reached the edges of the screen. */
const WIDE = 0.75;
/** 1 while it floats, 0 once it stands on the edge of the screen. */
const floats = `clamp(0, 1 - var(--mulbit-sheet-risen) / ${WIDE}, 1)`;

/** How far the finger has it from where it rests. Base UI keeps both up to date. */
const moved = "var(--drawer-snap-point-offset, 0px) + var(--drawer-swipe-movement-y, 0px)";
const move = `transform ${duration.d8} ${easing.enter}, padding-bottom ${duration.d8} ${easing.enter}, opacity ${duration.enter} ${easing.enter}`;
/** Under the edge of the screen, shadow and all. */
const away = `translateY(calc(100% + ${GAP} + ${dimension.x12} + var(--drawer-keyboard-inset, 0px)))`;

/** With less motion it fades. The glass has to do that itself, and with it what lies on it. */
const fading: StyleObject = {
  _reducedMotion: {
    transition: `opacity ${duration.exit} ${easing.standard}`,
    "[data-starting-style] &, [data-ending-style]:not([data-swipe-dismiss]) &": { opacity: 0 },
  },
};

export default defineSlotRecipe({
  name: "bottom-sheet",
  description: "화면 아래에서 올라와 내용이나 할 일을 보여줍니다. 아래로 쓸어내려 닫습니다.",
  slots: ["backdrop", "viewport", "popup", "frame", "pane", "content", "grabber", "header", "title", "description", "body", "footer", "close"],
  base: {
    backdrop: {
      ...backdrop(),
      ...overlayLevel,
      opacity: "calc(1 - var(--drawer-swipe-progress, 0))",
      transition: `opacity ${duration.d8} ${easing.enter}`,
      _starting: { opacity: 0 },
      "&[data-swiping]": { transitionDuration: "0ms" },
      _ending: { opacity: 0, transition: `opacity ${duration.exit} ${easing.standard}` },
    },
    viewport: {
      ...overlayLevel,
      "--mulbit-sheet-top": `max(${dimension.x6}, calc(env(safe-area-inset-top) + ${dimension.x2}))`,
      position: "fixed",
      inset: 0,
      display: "grid",
      gridTemplate: "minmax(0, 1fr) / minmax(0, 1fr)",
      placeItems: "end center",
      paddingTop: "var(--mulbit-sheet-top)",
      // Over the keyboard while it is open.
      paddingBottom: `calc(${GAP} + var(--drawer-keyboard-inset, 0px))`,
      paddingInline: `max(${GAP}, env(safe-area-inset-left), env(safe-area-inset-right))`,
      touchAction: "none",
      "&[hidden]": { display: "none" },
    },
    popup: {
      outline: "none",
      "--mulbit-sheet-bottom": `max(${INSET}, calc(env(safe-area-inset-bottom) - ${GAP}))`,
      display: "flex",
      flexDirection: "column",
      gap: dimension.x4,
      width: "100%",
      maxWidth: "480px",
      maxHeight: "100%",
      paddingTop: dimension.x6,
      paddingBottom: "var(--mulbit-sheet-bottom)",
      borderRadius: `calc(${UPPER}) calc(${UPPER}) calc(${LOWER}) calc(${LOWER})`,
      cornerShape: "var(--mulbit-corner-shape)",
      // A form around the body and the footer changes nothing about how they lie.
      "& > form": { display: "contents" },
      touchAction: "none",
      // Only `transform` moves it. The swipe reads the matrix and writes the property, so `translate` and `scale` would come on top.
      transform: `translateY(calc(${moved})) scale(calc(1 - 0.05 * var(--nested-drawers, 0)))`,
      transition: move,
      _starting: { transform: away },
      // As fast as it was thrown.
      _ending: { transform: away, transition: `transform ${duration.d6} ${easing.standard}` },
      "&[data-ending-style][data-swipe-dismiss]": {
        transition: `transform calc(${duration.d8} * var(--drawer-swipe-strength, 1)) ${easing.enter}`,
      },
      _reducedMotion: {
        transform: `translateY(calc(${moved}))`,
        _starting: { transform: `translateY(calc(${moved}))`, opacity: 0 },
        "&[data-ending-style]:not([data-swipe-dismiss])": {
          transform: `translateY(calc(${moved}))`,
          opacity: 0,
          transition: `opacity ${duration.exit} ${easing.exit}`,
        },
      },
    },
    // Steps back under a sheet that lies over it. The popup cannot: the swipe reads its place from its matrix.
    frame: {
      position: "absolute",
      inset: 0,
      transition: `scale ${duration.d8} ${easing.enter}`,
      "[data-nested-drawer-open] > &": { scale: "calc(1 - 0.05 * var(--nested-drawers, 0))" },
      _reducedMotion: { "[data-nested-drawer-open] > &": { scale: "none" } },
    },
    pane: {
      position: "absolute",
      top: 0,
      bottom: "calc(var(--mulbit-sheet-cut) + var(--mulbit-sheet-gap))",
      insetInline: "var(--mulbit-sheet-gap)",
      cornerShape: "var(--mulbit-corner-shape)",
      borderRadius: `calc(${UPPER}) calc(${UPPER}) calc(${LOWER} * ${floats}) calc(${LOWER} * ${floats})`,
      _before: { opacity: "calc(var(--mulbit-glass-rim-opacity) * (1 - var(--mulbit-sheet-risen)))" },
      _after: {
        content: '""',
        position: "absolute",
        inset: 0,
        borderRadius: "inherit",
        cornerShape: "inherit",
        // A breath darker than white, or the rows in it, white on glass, would be lost on it.
        background: color.palette.gray200,
        opacity: "var(--mulbit-sheet-risen)",
        _forcedColors: { display: "none" },
      },
      ...fading,
    },
    content: {
      position: "absolute",
      inset: 0,
      color: color.fg.onGlass,
      display: "flex",
      flexDirection: "column",
      gap: dimension.x4,
      paddingTop: dimension.x6,
      // At every height the footer is in sight.
      paddingBottom: `calc(var(--mulbit-sheet-cut) + var(--mulbit-sheet-bottom) + ${GAP})`,
      // It keeps its width while the sheet widens around it, or its text would run differently on the way.
      paddingInline: GAP,
      "& > form": { display: "contents" },
      ...fading,
    },
    grabber: {
      ...focusRing(),
      ...touchTarget(),
      position: "absolute",
      top: dimension.x2,
      left: "50%",
      zIndex: 1,
      width: dimension.x9,
      height: "5px",
      marginLeft: `calc(${dimension.x9} / -2)`,
      borderRadius: radius.full,
      background: color.fg.onGlass,
      opacity: 0.28,
      cursor: "grab",
      transition: `opacity ${duration.color} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
      "&:active, [data-swiping] &": { opacity: 0.5, cursor: "grabbing" },
      "&:focus-visible": { opacity: 1 },
      "@media (forced-colors: active)": { background: "ButtonText", opacity: 1 },
    },
    header: {
      display: "flex",
      flexDirection: "column",
      flexShrink: 0,
      gap: dimension.spacingY.betweenText,
      paddingInline: INSET,
      userSelect: "none",
    },
    title: { margin: 0, ...text("t7", "bold"), color: color.fg.onGlass, wordBreak: "keep-all", overflowWrap: "anywhere", textWrap: "balance" },
    description: { margin: 0, ...text("t5"), color: color.fg.onGlassMuted, wordBreak: "keep-all", overflowWrap: "anywhere", textWrap: "pretty" },
    body: { ...softScroll(INSET, { controls: true }), touchAction: "auto", ...text("t5") },
    footer: { ...answers, paddingInline: INSET },
    close: cornerButton(dimension.x5, dimension.x9),
  },
  variants: {
    closable: { true: besideCorner("44px", dimension.x7) },
    /** The page behind stays in use, so only the sheet itself is in the way of the pointer. */
    modeless: { true: { viewport: { pointerEvents: "none" }, popup: { "&[data-open]": { pointerEvents: "auto" } } } },
    /**
     * With heights to rest at. The popup is as high as the screen and slides under its edge. The pane in it ends
     * where the screen does: up to where it stands at the lowest height it is cut shorter, and pulled down from there
     * it moves as a whole. On its last way up it leaves the glass behind: it widens to the edges of the screen, its
     * lower corners go, and it turns opaque. All of that follows from `--mulbit-sheet-moved`, so it follows the finger.
     */
    snapping: {
      true: {
        backdrop: { opacity: "calc(1 - 0.5 * var(--drawer-swipe-progress, 0))" },
        viewport: {
          paddingBottom: "var(--drawer-keyboard-inset, 0px)",
          paddingInline: "env(safe-area-inset-left) env(safe-area-inset-right)",
        },
        popup: {
          "--mulbit-sheet-moved": `calc(${moved})`,
          "--mulbit-sheet-cut": "min(var(--mulbit-sheet-moved), 100dvh - var(--mulbit-sheet-top) - var(--mulbit-sheet-lowest, 0px))",
          // The arc turns the share of two lengths into a number, which not every browser can do in a division.
          "--mulbit-sheet-way": "max(1px, 100dvh - var(--mulbit-sheet-top) - var(--mulbit-sheet-below, 0px))",
          "--mulbit-sheet-risen": "clamp(0, 1 - tan(atan2(max(0px, var(--mulbit-sheet-moved)), var(--mulbit-sheet-way))), 1)",
          "--mulbit-sheet-gap": `calc(${GAP} * ${floats})`,
          display: "block",
          height: "100%",
          maxWidth: `calc(480px + 2 * ${GAP})`,
          padding: 0,
          transform: "translateY(var(--mulbit-sheet-moved))",
          transition: `--mulbit-sheet-moved ${duration.d8} ${easing.enter}`,
          _starting: { "--mulbit-sheet-moved": "100dvh", transform: "translateY(var(--mulbit-sheet-moved))" },
          _ending: {
            "--mulbit-sheet-moved": "100dvh",
            transform: "translateY(var(--mulbit-sheet-moved))",
            transition: `--mulbit-sheet-moved ${duration.d8} ${easing.standard}`,
          },
          "&[data-ending-style][data-swipe-dismiss]": {
            transition: `--mulbit-sheet-moved calc(${duration.d8} * var(--drawer-swipe-strength, 1)) ${easing.enter}`,
          },
          _reducedMotion: {
            transition: "none",
            _starting: { "--mulbit-sheet-moved": `calc(${moved})`, opacity: 1 },
            "&[data-ending-style]:not([data-swipe-dismiss])": {
              "--mulbit-sheet-moved": `calc(${moved})`,
              opacity: 1,
              // Its glass fades, and it stays for as long as that takes.
              visibility: "hidden",
              transition: `visibility ${duration.exit}`,
            },
          },
        },
        body: { flexGrow: 1 },
      },
    },
  },
});
