import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { corners, FOCUS_RING_TRANSITION, focusRing, iconSlot, resetButton, text, touchTarget } from "./utils/index.ts";

const { color, dimension, duration, easing, material, radius, scale, zIndex } = vars;

const GAP = dimension.x2;
/** Between the pill and what is round in it: 24 − 6 = 18, half of a button of 36. */
const PADDING = dimension.x1_5;
const edge = (side: "top" | "bottom") => `max(${dimension.dockGap}, env(safe-area-inset-${side})) + var(--mulbit-snackbar-offset, 0px)`;
/**
 * A `BottomNavigation` at the bottom of the page says how much room it takes, and snackbars land above it. So does the
 * footer of an open `BottomSheet`, which lies over the dock and all else at the bottom.
 */
const bottom = `max(${edge("bottom")} + var(--mulbit-dock-space, 0px), var(--mulbit-sheet-space, 0px) + ${GAP})`;

/**
 * Base UI moves a snackbar with `transform` while it is swiped and reads its place back from there,
 * so everything that moves it is in `transform`, and nothing in `translate` or `scale`.
 */
const at = (x: string, y: string, size: string) => `translateX(${x}) translateY(${y}) scale(${size})`;
const swipeX = "var(--toast-swipe-movement-x)";
const swipeY = "var(--toast-swipe-movement-y)";
/** Its place in the stack. `--mulbit-snackbar-away` is −1 or 1: the way that leads away from the edge of the screen. */
const stacked = `calc(${swipeY} + var(--mulbit-snackbar-away) * var(--toast-index) * 7px)`;
const listed = `calc(${swipeY} + var(--mulbit-snackbar-away) * (var(--toast-offset-y) + var(--toast-index) * ${GAP}))`;
const small = "calc(1 - min(var(--toast-index), 4) * .07)";
/** Where it comes from and goes to: a little towards the edge of the screen. */
const gone = at("0px", "calc(var(--mulbit-snackbar-away) * -70%)", ".8");

const moves = `transform ${duration.morph} ${easing.liquid}, opacity ${duration.enter} ${easing.enter}, width ${duration.morph} ${easing.standard}, height ${duration.morph} ${easing.standard}, border-radius ${duration.morph} ${easing.standard}, corner-shape ${duration.morph} ${easing.standard}, ${FOCUS_RING_TRANSITION}`;

export default defineSlotRecipe({
  name: "snackbar",
  description: "방금 한 일의 결과를 잠깐 알려주고 스스로 사라집니다.",
  slots: ["region", "root", "clip", "content", "message", "icon", "text", "title", "description", "action", "close"],
  base: {
    region: {
      position: "fixed",
      insetInline: 0,
      zIndex: zIndex.snackbar,
      width: `calc(100% - ${dimension.dockGap} * 2)`,
      maxWidth: "440px",
      // The snackbars lie in it one over the other, so it has no height of its own.
      height: 0,
      marginInline: "auto",
      containerType: "inline-size",
      pointerEvents: "none",
      outline: "none",
      transition: `top ${duration.morph} ${easing.standard}, bottom ${duration.morph} ${easing.standard}`,
    },
    root: {
      ...focusRing(),
      position: "absolute",
      // Wider than the region, so that a pill in the middle of a change is centred too.
      insetInline: "-50vw",
      marginInline: "auto",
      zIndex: "calc(9 - var(--toast-index))",
      // In the stack each takes the size of the one in front. The sizes are measured by the component.
      width: "var(--mulbit-snackbar-front-width, fit-content)",
      height: "var(--mulbit-snackbar-front-height, auto)",
      borderRadius: radius.r6,
      cornerShape: "round",
      // One line is a pill, whose ends are round. The component says when there is more in it, or in the one in front.
      "&[data-tall][data-expanded], [data-front-tall] > &:not([data-expanded])": { ...corners(radius.r6) },
      pointerEvents: "auto",
      userSelect: "none",
      touchAction: "none",
      cursor: "default",
      transform: at(swipeX, stacked, small),
      transition: moves,
      "&[data-expanded]": {
        width: "var(--mulbit-snackbar-width, fit-content)",
        height: "var(--toast-height, auto)",
        transform: at(swipeX, listed, "1"),
      },
      // In the stack only the edge of the ones behind is seen, so the tint of the rest runs out: it would
      // shine through the glass in front. A size can be animated, which a gradient cannot.
      "--mulbit-glass-tint": `linear-gradient(var(--mulbit-snackbar-under), ${material.tint.thick} 30%, transparent 70%)`,
      backgroundSize: "100% 400%",
      // Glass with a lens has its colour from a filter and no tint.
      _lens: { "--mulbit-glass-tint": "transparent" },
      "&:not([data-front],[data-expanded],[data-ending-style])": {
        backgroundSize: "100% 100%",
        transition: `${moves}, background-size ${duration.morph} ${easing.standard}`,
      },
      "&[data-limited]": { opacity: 0, pointerEvents: "none" },
      // F6 puts the focus on the region, which cannot be seen. The one in front shows it.
      ":focus-visible > &[data-front]": { outlineColor: color.stroke.focusRing },
      // Between two of them, so that the pointer does not fall through on its way.
      "&[data-expanded]::after": { content: '""', position: "absolute", insetInline: 0, height: `calc(${GAP} + 1px)` },
      _starting: { opacity: 0, transform: gone },
      _ending: {
        opacity: 0,
        transform: gone,
        pointerEvents: "none",
        transition: `transform ${duration.exit} ${easing.exit}, opacity ${duration.exit} ${easing.exit}`,
      },
      "&[data-ending-style][data-swipe-direction=left]": { transform: at(`calc(${swipeX} - 60%)`, "0px", "1") },
      "&[data-ending-style][data-swipe-direction=right]": { transform: at(`calc(${swipeX} + 60%)`, "0px", "1") },
      "&[data-ending-style][data-swipe-direction=down]": { transform: at("0px", `calc(${swipeY} + 100%)`, "1") },
      "&[data-ending-style][data-swipe-direction=up]": { transform: at("0px", `calc(${swipeY} - 100%)`, "1") },
      _reducedMotion: {
        _starting: { transform: at("0px", "0px", "1") },
        _ending: { transform: at(swipeX, swipeY, "1") },
      },
    },
    // Cuts off what is wider than the pill while its size changes.
    clip: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      height: "100%",
      overflow: "hidden",
      borderRadius: "inherit",
      cornerShape: "inherit",
    },
    // Always as large as it would like to be, whatever the size of the pill is just now.
    content: {
      display: "flex",
      flexWrap: "wrap",
      flexShrink: 0,
      alignItems: "center",
      justifyContent: "flex-end",
      width: "max-content",
      maxWidth: "100cqi",
      minHeight: dimension.x12,
      padding: PADDING,
      transition: `opacity ${duration.d4} ${easing.standard}`,
      "&[data-behind]": { opacity: 0 },
      "&[data-expanded]": { opacity: 1 },
    },
    // On one line with the action if there is room for both, and otherwise over it.
    message: { display: "flex", flex: "1 1 auto", maxWidth: "100%" },
    icon: { ...iconSlot(dimension.x5), width: dimension.x9, height: dimension.x9, "& > svg": { width: dimension.x5, height: dimension.x5, display: "block" } },
    text: {
      flex: "1 1 auto",
      minWidth: 0,
      // The first line is level with the icon.
      paddingBlock: dimension.x2,
      paddingInline: dimension.x3_5,
      wordBreak: "keep-all",
      overflowWrap: "anywhere",
      textWrap: "pretty",
      "[data-icon] &": { paddingInlineStart: 0 },
    },
    title: { margin: 0, ...text("t4", "medium"), color: color.fg.onGlass },
    description: { margin: 0, marginTop: "1px", ...text("t3"), color: color.fg.onGlassMuted },
    action: {
      ...resetButton,
      ...focusRing(),
      ...touchTarget(),
      position: "relative",
      flexShrink: 0,
      height: dimension.x9,
      paddingInline: dimension.x3_5,
      borderRadius: radius.full,
      ...text("t4", "semibold"),
      color: color.fg.onGlass,
      background: color.bg.onGlassWeak,
      whiteSpace: "nowrap",
      userSelect: "none",
      transition: `scale ${duration.morph} ${easing.liquid}, background-color ${duration.color} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
      _hover: { background: color.bg.onGlassWeakPressed },
      _active: { background: color.bg.onGlassWeakPressed, scale: scale.pressSink },
      // Its fill is left out there, and nothing else says that it is a button.
      _forcedColors: { outline: "1px solid ButtonText", _focusVisible: { outline: "2px solid Highlight" } },
    },
    close: {
      ...resetButton,
      ...focusRing(),
      ...touchTarget(),
      position: "relative",
      display: "grid",
      placeItems: "center",
      flexShrink: 0,
      width: dimension.x9,
      height: dimension.x9,
      marginInlineStart: "-6px",
      borderRadius: radius.full,
      color: color.fg.onGlassMuted,
      _hover: { background: color.bg.onGlassWeak },
      _active: { background: color.bg.onGlassWeakPressed, scale: scale.pressSink },
    },
  },
  variants: {
    placement: {
      bottom: { region: { bottom }, root: { "--mulbit-snackbar-away": -1, "--mulbit-snackbar-under": "to bottom", bottom: 0, transformOrigin: "50% 0", _after: { top: "100%" } } },
      top: { region: { top: `calc(${edge("top")})` }, root: { "--mulbit-snackbar-away": 1, "--mulbit-snackbar-under": "to top", backgroundPosition: "0 100%", top: 0, transformOrigin: "50% 100%", _after: { bottom: "100%" } } },
    },
    tone: {
      neutral: {},
      success: { icon: { color: color.fg.positiveContrast } },
      error: { icon: { color: color.fg.criticalContrast } },
      info: { icon: { color: color.fg.informativeContrast } },
      loading: { icon: { color: color.fg.onGlassMuted } },
    },
  },
  defaultVariants: { placement: "bottom", tone: "neutral" },
});
