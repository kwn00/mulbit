import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { answers, backdrop, besideCorner, cornerButton, FOCUS_RING_TRANSITION, focusRing, overlayLevel, softScroll, text, touchTarget } from "./utils/index.ts";

const { color, dimension, duration, easing, radius } = vars;

/** How far the finger has it from where it rests. Base UI keeps both up to date. */
const moved = "var(--drawer-snap-point-offset, 0px) + var(--drawer-swipe-movement-y, 0px)";
const move = `transform ${duration.d8} ${easing.enter}, padding-bottom ${duration.d8} ${easing.enter}, opacity ${duration.enter} ${easing.enter}`;
/** Under the edge of the screen, shadow and all. */
const away = `translateY(calc(100% + ${dimension.dockGap} + ${dimension.x12} + var(--drawer-keyboard-inset, 0px)))`;

export default defineSlotRecipe({
  name: "bottom-sheet",
  description: "화면 아래에서 올라와 내용이나 할 일을 보여줍니다. 아래로 쓸어내려 닫습니다.",
  slots: ["backdrop", "viewport", "popup", "grabber", "header", "title", "description", "body", "footer", "close"],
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
      paddingBottom: `calc(${dimension.dockGap} + var(--drawer-keyboard-inset, 0px))`,
      paddingInline: `max(${dimension.dockGap}, env(safe-area-inset-left), env(safe-area-inset-right))`,
      touchAction: "none",
      "&[hidden]": { display: "none" },
    },
    popup: {
      outline: "none",
      "--mulbit-sheet-bottom": `max(${dimension.x5}, calc(env(safe-area-inset-bottom) - ${dimension.dockGap}))`,
      display: "flex",
      flexDirection: "column",
      gap: dimension.x4,
      width: "100%",
      maxWidth: "480px",
      maxHeight: "100%",
      paddingTop: dimension.x6,
      paddingBottom: "var(--mulbit-sheet-bottom)",
      // Round about the same centre as the corners of a phone's screen, with the gap between them.
      borderRadius: `calc(${radius.r8} + ${dimension.dockGap})`,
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
      "&:active, [data-swiping] > &": { opacity: 0.5, cursor: "grabbing" },
      "&:focus-visible": { opacity: 1 },
      "@media (forced-colors: active)": { background: "ButtonText", opacity: 1 },
    },
    header: {
      display: "flex",
      flexDirection: "column",
      flexShrink: 0,
      gap: dimension.spacingY.betweenText,
      paddingInline: dimension.x5,
      userSelect: "none",
    },
    title: { margin: 0, ...text("t7", "bold"), color: color.fg.onGlass, wordBreak: "keep-all", overflowWrap: "anywhere", textWrap: "balance" },
    description: { margin: 0, ...text("t5"), color: color.fg.onGlassMuted, wordBreak: "keep-all", overflowWrap: "anywhere", textWrap: "pretty" },
    body: { ...softScroll(dimension.x5), touchAction: "auto", ...text("t5") },
    footer: { ...answers, paddingInline: dimension.x5 },
    close: cornerButton(dimension.x5, dimension.x9),
  },
  variants: {
    closable: { true: besideCorner("44px", dimension.x7) },
    /** The page behind stays in use, so only the sheet itself is in the way of the pointer. */
    modeless: { true: { viewport: { pointerEvents: "none" }, popup: { "&[data-open]": { pointerEvents: "auto" } } } },
    /**
     * With heights to rest at. The sheet keeps the size of its largest and slides under the edge of the
     * screen; the padding gives back what is hidden, so that the footer is in sight at every height.
     * Pulled down from the lowest one, it moves as a whole.
     */
    snapping: {
      true: {
        backdrop: { opacity: "calc(1 - 0.5 * var(--drawer-swipe-progress, 0))" },
        popup: {
          height: "100%",
          paddingBottom: `calc(var(--mulbit-sheet-bottom) + clamp(0px, ${moved}, 100dvh - var(--mulbit-sheet-top) - ${dimension.dockGap} - var(--mulbit-sheet-lowest, 0px)))`,
        },
        body: { flexGrow: 1 },
      },
    },
  },
});
