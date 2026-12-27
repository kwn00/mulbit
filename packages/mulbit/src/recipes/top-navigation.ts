import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { FOCUS_RING_TRANSITION, focusRing, iconSlot, resetButton, text, truncate } from "./utils/index.ts";

const { color, dimension, duration, easing, radius, zIndex } = vars;

const besides = (side: "left" | "right") => `max(${dimension.dockGap}, env(safe-area-inset-${side}))`;
/** The glass a side shares. It does not rise under a button that cannot be used. */
const capsule = {
  display: "flex",
  borderRadius: radius.full,
  "&:empty": { display: "none" },
  "&:has(:is(:disabled,[aria-disabled=true]):active)": { scale: "1", "--mulbit-glass-glow": 0 },
};
const page = (share: string) => `color-mix(in srgb, var(--mulbit-scroll-edge, ${color.bg.layerDefault}) ${share}, transparent)`;

export default defineSlotRecipe({
  name: "top-navigation",
  description: "화면의 제목과, 그 양옆에 떠 있는 유리 버튼입니다.",
  slots: ["root", "leading", "heading", "title", "subtitle", "trailing", "button", "icon"],
  base: {
    root: {
      position: "relative",
      zIndex: zIndex.bar,
      display: "grid",
      alignItems: "center",
      columnGap: dimension.x2,
      minHeight: "60px",
      paddingTop: `max(${dimension.x2}, env(safe-area-inset-top))`,
      paddingBottom: dimension.x2,
      paddingLeft: besides("left"),
      paddingRight: besides("right"),
      // What passes under the gradient between the buttons can still be pressed.
      pointerEvents: "none",
      "& > *": { pointerEvents: "auto" },
    },
    leading: { gridColumn: 1, justifySelf: "start", ...capsule },
    trailing: { gridColumn: 3, justifySelf: "end", ...capsule },
    heading: { gridColumn: 2, gridRow: 1, minWidth: 0, display: "flex", flexDirection: "column" },
    title: { ...truncate, margin: 0, ...text("t6", "bold"), color: color.fg.neutral },
    subtitle: { ...truncate, margin: 0, ...text("t2"), color: color.fg.neutralMuted },
    button: {
      ...resetButton,
      ...focusRing("inside"),
      position: "relative",
      display: "grid",
      placeItems: "center",
      flexShrink: 0,
      width: dimension.touchTarget,
      height: dimension.touchTarget,
      borderRadius: radius.full,
      userSelect: "none",
      transition: FOCUS_RING_TRANSITION,
      // Over the lit rim of the glass.
      "&:focus-visible": { zIndex: 2 },
      _after: {
        content: '""',
        position: "absolute",
        inset: dimension.x1,
        zIndex: -1,
        borderRadius: radius.full,
        transition: `background-color ${duration.color} ${easing.standard}`,
      },
      _hover: { _after: { background: color.bg.onGlassWeak } },
      _active: { _after: { background: color.bg.onGlassWeakPressed } },
      _disabled: { color: color.fg.onGlassDisabled, cursor: "not-allowed", _forcedColors: { color: "GrayText" } },
    },
    icon: { ...iconSlot("22px"), '[dir="rtl"] & > [data-mirrored]': { scale: "-1 1" } },
  },
  variants: {
    position: {
      sticky: { root: { position: "sticky", top: 0 } },
      static: {},
    },
    align: {
      center: {
        // The title is in the middle of the bar for as long as it fits there, and then between the buttons.
        root: { gridTemplateColumns: "minmax(max-content, 1fr) minmax(0, auto) minmax(max-content, 1fr)" },
        heading: { textAlign: "center" },
      },
      start: {
        root: { gridTemplateColumns: "auto minmax(0, 1fr) auto" },
        heading: { paddingInline: dimension.x1, "&:first-child": { gridColumnStart: 1 }, "&:last-child": { gridColumnEnd: 4, paddingInlineEnd: 0 } },
      },
    },
    /** With a line under the title both are a step smaller. */
    withSubtitle: { true: { title: text("t5", "bold") } },
    /** What passes beneath fades into the colour of the page, so that the title stays readable. */
    scrollEdge: {
      true: {
        root: {
          _before: {
            content: '""',
            position: "absolute",
            inset: 0,
            bottom: `calc(${dimension.x5} * -1)`,
            zIndex: -1,
            pointerEvents: "none",
            // Nearly the page itself down to the last line of the title, and then gone within a few steps.
            background: `linear-gradient(to bottom, ${page("97%")}, ${page("95%")} calc(100% - 32px), ${page("80%")} calc(100% - 22px), ${page("46%")} calc(100% - 12px), ${page("14%")} calc(100% - 4px), transparent)`,
          },
          // At the very top there is nothing beneath yet. Browsers without this always show it.
          "@supports (animation-timeline: scroll())": {
            _before: {
              // Also where nothing scrolls, as the animation does not run there at all.
              opacity: 0,
              animationName: "mulbit-scroll-edge",
              animationTimingFunction: "linear",
              animationFillMode: "both",
              animationTimeline: "scroll(nearest block)",
              animationRange: "0 32px",
            },
          },
        },
      },
    },
  },
  keyframes: { "scroll-edge": { from: { opacity: "0" }, to: { opacity: "1" } } },
  defaultVariants: { position: "sticky", align: "center", scrollEdge: true },
});
