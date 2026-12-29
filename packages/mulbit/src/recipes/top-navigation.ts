import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { FOCUS_RING_TRANSITION, focusRing, heldLens, iconSlot, itemRow, lineBox, merge, pillRow, resetButton, text, truncate, underLens } from "./utils/index.ts";

/** What stands beside the glass has to turn light by itself when dark content passes beneath. */
const OVER_DARK = ":has(> [data-over-dark]) > * > &";
const { color, dimension, duration, easing, radius, zIndex } = vars;

const turn = `color ${duration.d8} ${easing.standard}`;
/** Clear of the notch of a phone that is held sideways, unless a sidebar stands there, which keeps clear of it itself. */
const besides = (side: "start" | "end") => `max(${dimension.dockGap}, var(--mulbit-safe-${side}) - var(--mulbit-sidebar-${side}, 0px))`;
/** The glass a side shares. It does not rise under a button that cannot be used. */
const capsule = {
  display: "flex",
  borderRadius: radius.full,
  // The page does not scroll by it. A finger that is dragged off it draws the glass along.
  touchAction: "pinch-zoom",
  "&:empty": { display: "none" },
  "&:has(:is(:disabled,[aria-disabled=true]):active)": { scale: "1" },
};

export default defineSlotRecipe({
  name: "top-navigation",
  description: "화면의 제목이나 앱의 갈래와, 그 양옆에 떠 있는 유리 버튼입니다.",
  slots: ["root", "leading", "heading", "title", "subtitle", "trailing", "button", "icon", "tabs", "tabsPane", "tabList", "tabMark", "tab", "tabInner", "tabIcon", "tabBadge", "tabsLens"],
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
      paddingInline: `${besides("start")} ${besides("end")}`,
      // What passes under between the buttons can still be pressed.
      pointerEvents: "none",
      "& > :not([aria-hidden])": { pointerEvents: "auto" },
      // What the keyboard goes to in the page comes to a stop below the bar, which has 8px above and below what is in it,
      // and 12px more. Not while the focus is on anything that sticks or hangs over the page, as in the bar: browsers take
      // that for a part of the page, and would scroll to bring it below the bar, and once more with every letter typed there.
      // Nor while a list or a menu is open, whose items are scrolled to when they are reached.
      // No `rem`, as WebKit does not know the letters of the page yet when it asks the page itself.
      ':where(:root:has(&[data-over-page]):not(:has([aria-haspopup][aria-expanded="true"])))': {
        scrollPaddingTop: `calc(max(${dimension.x2}, env(safe-area-inset-top)) + max(64px, 20px + 2.5em))`,
      },
    },
    leading: { gridColumn: 1, justifySelf: "start", ...capsule },
    trailing: { gridColumn: 3, justifySelf: "end", ...capsule },
    heading: { gridColumn: 2, gridRow: 1, minWidth: 0, display: "flex", flexDirection: "column" },
    title: { ...truncate, margin: 0, ...text("t6", "bold"), color: color.fg.neutral, transition: turn, [OVER_DARK]: { color: color.fg.onMedia } },
    subtitle: { ...truncate, margin: 0, ...text("t2"), color: color.fg.onGlassMuted, transition: turn, [OVER_DARK]: { color: color.fg.onMedia } },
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
    // As high as the buttons beside it.
    tabs: merge(itemRow.bar, pillRow.bar),
    tabsPane: pillRow.pane,
    tabList: merge(itemRow.list, pillRow.list),
    tabMark: pillRow.mark,
    // All of them are read on the way somewhere, over whatever passes beneath, so none is written any weaker.
    tab: merge(itemRow.item, pillRow.item, underLens(color.fg.onGlass, color.fg.onGlass), {
      minHeight: lineBox(dimension.x10, "t5"),
      ...text("t5", "semibold"),
      color: color.fg.onGlass,
      textDecoration: "none",
      _hover: { background: color.bg.onGlassWeak },
      "&:active:not([data-active],[aria-current=page],[data-disabled])": { background: color.bg.onGlassWeakPressed },
      // The mark is its ground.
      _selected: { background: "none" },
    }),
    tabInner: merge(itemRow.inner, pillRow.inner),
    tabIcon: iconSlot(dimension.x4_5),
    tabBadge: { display: "inline-flex", alignItems: "center" },
    tabsLens: heldLens,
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
        heading: { paddingInline: dimension.x1, "&:first-child, [aria-hidden] + &": { gridColumnStart: 1 }, "&:last-child": { gridColumnEnd: 4, paddingInlineEnd: 0 } },
      },
    },
    /** With a line under the title both are a step smaller. */
    withSubtitle: {
      true: {
        // The small line stands lower than a title alone, where the page is fading only just.
        root: { "--mulbit-edge-further": dimension.x2_5 },
        title: text("t5", "bold"),
      },
    },
    /** Only buttons, which have glass of their own to be read on. What lies under them at first is left as it is. */
    bare: { true: { root: { "--mulbit-edge-rest": 0 } } },
  },
  defaultVariants: { position: "sticky", align: "center" },
});
