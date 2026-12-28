import { vars } from "../generated/vars.ts";
import { defineSlotRecipe, type StyleObject } from "../recipe/define.ts";
import { FOCUS_RING_TRANSITION, focusRing, heldLens, iconSlot, magnified, merge, NO_EDGE, onHighlight, PLAIN_SETTING, raisedDrop, raisedFromPane, resetButton, text, truncate, underLens, unmarked } from "./utils/index.ts";

const { color, dimension, duration, easing, material, radius, zIndex } = vars;

/** An item: the icon, a gap and the label, one above the other. */
const ICON = dimension.x7;
const GAP = "1px";
const LINE = vars.lineHeight.t1;
/** It grows with the label when the reader has larger letters. */
const HEIGHT = `max(62px, calc(${ICON} + ${GAP} + ${LINE} + ${dimension.x4}))`;
/** The dock drawn in to a circle, the field for the search and what stands over the dock: one line of icons. */
const SMALL = `max(${dimension.x12}, calc(${vars.lineHeight.t3} + ${vars.lineHeight.t2} + ${dimension.x2}))`;
const BETWEEN = dimension.x2;
/** From the edges of the screen. Below it stands on the line of the home bar, which it may cover. */
const EDGE = dimension.x5;
const BELOW = `max(${EDGE}, calc(env(safe-area-inset-bottom) - ${dimension.x3_5}))`;
const beside = (side: "left" | "right") => `max(${EDGE}, env(safe-area-inset-${side}))`;

/** The magnifier in the field, as a share of the one on the button. */
const SEARCH_ICON = ".7";

/** The way from one shape to another. */
const MORPH = `calc(${duration.morph} * 1.25) ${easing.settle}`;
/** For what must not swing: an icon that would leave the middle of its glass. */
const GLIDE = `calc(${duration.morph} * .7) ${easing.standard}`;
const GONE = `${duration.d2} ${easing.standard}`;
/** What comes back waits until there is glass under it. */
const BACK = `${duration.d4} ${easing.standard} ${duration.d2}`;

/** The page from the server comes with the search open already, and no script has told the dock yet. */
const SEARCHING = ":where(:has(+ [data-trailing] > [data-open]))";
const SMALL_DOCK = `:is([data-small], ${SEARCHING})`;
/** While the dock is drawn in, because the page scrolls or because the search is open. */
const DRAWN_IN = `${SMALL_DOCK} > &`;
/** The one item that is left then. */
const STAYS = `${SMALL_DOCK} > &[data-stays]`;
/** From the start of the dock to the middle of an item, of which 100% is the width. They come after the pane and the mark. */
const PADDING = dimension.x2;
const OVERLAP = dimension.x1;
const MIDDLE = `calc(${PADDING} + (var(--mulbit-dock-at, 0) + .5) * (100% - 2 * ${OVERLAP}))`;
const places = Object.fromEntries([1, 2, 3, 4, 5, 6].map((at) => [`&:nth-child(${at + 3})`, { "--mulbit-dock-at": at }]));
/** The middle of an icon lies this much above the middle of its item. */
const ABOVE = `calc((${GAP} + ${LINE}) / 2)`;

/** The badge starts here, from the start of the icon, and has its middle this far below the top of it. */
const BADGE = { start: dimension.x4_5, middle: "4px" };
/** Cuts a badge out of the icon beneath it, just as it does itself when it holds the icon. */
const cutOut = (kind: "dot" | "count", size: string) => {
  const hole = (x: string) => `radial-gradient(circle calc(${size} / 2 + 2px) at ${x} ${BADGE.middle}, #0000 calc(100% - .5px), #000)`;
  return {
    [`:has(> * > .mulbit-notification-badge__root--kind_${kind}[data-shown]) > &`]: {
      mask: hole(`calc(${BADGE.start} + ${size} / 2)`),
      _rtl: { mask: hole(`calc(100% - ${BADGE.start} - ${size} / 2)`) },
    },
  };
};
const PRESSED = ":active:not([aria-current=page],[aria-disabled=true]) > &";

/** The label has small letters, so it cannot have every colour that is right for the icon. */
const inked = (label: string, icon = label): StyleObject => ({ color: label, "--mulbit-dock-icon": icon });
const chosen = inked("var(--mulbit-dock-label)", "var(--mulbit-dock-accent)");

/** On a page that has a dock, and shows it. The server cannot know that it does not, so there it does. Whatever a page says itself wins. */
const PAGE = (part = "") => `:where(:root:has(&:not([data-gone])${part}))`;
const taken = (space: string): StyleObject => ({ "--mulbit-dock-space": `calc(${space} + ${EDGE} - ${dimension.dockGap} + ${BETWEEN})` });

/** The round glass at the end of the dock, and the search while it is closed. */
const round: StyleObject = {
  minWidth: HEIGHT,
  height: HEIGHT,
  borderRadius: radius.full,
  "[data-minimized] &": { minWidth: SMALL, height: SMALL },
};

export default defineSlotRecipe({
  name: "bottom-navigation",
  description: "앱의 가장 큰 갈래 사이를 오가는, 화면 아래에 떠 있는 유리 독입니다.",
  slots: ["root", "edge", "row", "dock", "pane", "indicator", "item", "icon", "glyph", "badge", "label", "lens", "accessory", "trailing", "iconButton", "search", "searchButton", "searchField"],
  base: {
    root: {
      display: "flex",
      justifyContent: "center",
      // What shows between and beside the panes of glass can be pressed.
      pointerEvents: "none",
    },
    // It begins behind the dock and not above it, or the dock would have nothing left to show. Twice the weight,
    // as the edge has a place of its own.
    edge: {
      "&&": { top: "auto", height: `calc(${HEIGHT} * .75 + var(--mulbit-dock-below, 0px))`, bottom: "calc(var(--mulbit-dock-below, 0px) * -1)" },
      // Glass that has turned solid needs none.
      "@media (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)": { display: "none" },
      [`${PLAIN_SETTING} &`]: { display: "none" },
    },
    row: {
      position: "relative",
      display: "flex",
      alignItems: "flex-end",
      gap: BETWEEN,
      minWidth: 0,
      maxWidth: "100%",
      // With something beside it or over it the dock has a width to fill, and its neighbour stands at the end of it.
      "&[data-spread]": { flex: "0 1 28rem", justifyContent: "space-between" },
      "&[data-raised]": { paddingTop: `calc(${SMALL} + ${BETWEEN})` },
    },
    dock: {
      position: "relative",
      display: "grid",
      gridAutoFlow: "column",
      // As wide as each other, and all narrower when the screen is.
      gridAutoColumns: "minmax(0, 96px)",
      flex: "0 1 auto",
      minWidth: 0,
      minHeight: HEIGHT,
      paddingBlock: dimension.x1,
      paddingInline: PADDING,
      borderRadius: radius.full,
      isolation: "isolate",
      pointerEvents: "auto",
      touchAction: "pan-y",
      // What a press does to the shape goes out from the middle of the glass that is left.
      [`&${SMALL_DOCK}`]: {
        pointerEvents: "none",
        transformOrigin: `calc(${SMALL} / 2) calc(100% - ${SMALL} / 2)`,
        _rtl: { transformOrigin: `calc(100% - ${SMALL} / 2) calc(100% - ${SMALL} / 2)` },
      },
    },
    // A layer and not the dock, so that the lens can lie over it: glass in glass would see no page. It is what is
    // drawn in, too: the items keep their places, and nothing in the page has to be laid out again.
    pane: {
      position: "absolute",
      insetInlineStart: 0,
      bottom: 0,
      width: "100%",
      height: "100%",
      // It may swing out a little, but not as far as its neighbour, and never gets narrower than round.
      minWidth: SMALL,
      minHeight: SMALL,
      maxWidth: `calc(100% + ${dimension.x1})`,
      zIndex: -2,
      borderRadius: radius.full,
      transition: `width ${MORPH}, height ${MORPH}`,
      [DRAWN_IN]: { width: SMALL, height: SMALL },
    },
    // A shade in the glass, as high as the dock but for a hair all round. It comes back when there is glass under it.
    indicator: merge(raisedDrop, raisedFromPane, {
      transition: ["background-color", "box-shadow"].map((each) => `${each} ${duration.d4} ${easing.standard} ${duration.d3}`).join(", "),
      [DRAWN_IN]: { background: color.bg.transparent, boxShadow: NO_EDGE, transition: "none", _forcedColors: { background: "none" } },
    }),
    item: {
      ...resetButton,
      ...focusRing("inside"),
      position: "relative",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: GAP,
      minWidth: 0,
      // The mark of one reaches a little into its neighbours.
      marginInline: `calc(${OVERLAP} * -1)`,
      paddingInline: OVERLAP,
      ...places,
      borderRadius: radius.full,
      ...text("t1", "semibold"),
      textAlign: "center",
      ...inked(color.fg.onGlass),
      userSelect: "none",
      WebkitTouchCallout: "none",
      transition: `color ${duration.color} ${easing.standard}, opacity ${BACK}, filter ${BACK}, translate ${GLIDE}, ${FOCUS_RING_TRANSITION}`,
      _selected: { ...chosen, _forcedColors: onHighlight },
      ...underLens(chosen, inked(color.fg.onGlass)),
      _disabled: { ...inked(color.fg.onGlassDisabled), cursor: "not-allowed", _forcedColors: { color: "GrayText" } },
      [unmarked.replace(" >", `:not(${SMALL_DOCK}) >`)]: { _selected: { background: material.drop.markOnPane, _forcedColors: { background: "Highlight" } } },
      [DRAWN_IN]: { opacity: 0, filter: "blur(6px)", transition: `opacity ${GONE}, filter ${GONE}, translate ${GLIDE}` },
      // The one that is left goes to the middle of the circle, with its icon and without its label.
      [STAYS]: {
        "--mulbit-dock-side": 1,
        opacity: 1,
        filter: "none",
        pointerEvents: "auto",
        outlineColor: "transparent",
        translate: `calc((${SMALL} / 2 - ${MIDDLE}) * var(--mulbit-dock-side)) calc((${HEIGHT} - ${SMALL}) / 2 + ${ABOVE})`,
        _rtl: { "--mulbit-dock-side": -1 },
        _after: {
          content: '""',
          position: "absolute",
          top: `calc(50% - ${ABOVE})`,
          left: "50%",
          width: SMALL,
          height: SMALL,
          borderRadius: radius.full,
          transform: "translate(-50%, -50%)",
          outline: "2px solid transparent",
          outlineOffset: "-2px",
        },
        _focusVisible: { outlineColor: "transparent", _after: { outlineColor: color.stroke.focusRing } },
        _forcedColors: { color: "CanvasText", _focusVisible: { outlineWidth: 0, _after: { outlineColor: "Highlight" } } },
      },
      // With the search open none of them is where one is.
      [`:is([data-searching] *, ${SEARCHING}) > &`]: { _selected: inked(color.fg.onGlass) },
      [`:is([data-searching] *, ${SEARCHING}) > &:not([data-stays])`]: { visibility: "hidden", transition: `opacity ${GONE}, filter ${GONE}, visibility 0s ${duration.d2}` },
    },
    icon: merge(magnified, {
      position: "relative",
      display: "grid",
      flexShrink: 0,
      color: "var(--mulbit-dock-icon)",
      _forcedColors: { color: "inherit" },
      transition: `color ${duration.color} ${easing.standard}, scale ${duration.morph} ${easing.liquid}`,
      [PRESSED]: { scale: "0.86", transition: `scale ${duration.press} ${easing.standard}` },
      _reducedMotion: { [PRESSED]: { scale: "1" } },
      ...cutOut("dot", dimension.x2),
      ...cutOut("count", "1.125rem"),
    }),
    // Both drawings lie on each other, and the one that is not meant is not seen.
    glyph: {
      ...iconSlot(ICON),
      gridArea: "1 / 1",
      transition: `opacity ${duration.color} ${easing.standard}`,
      "&[data-off]": { opacity: 0 },
    },
    // On the corner of the icon. It comes after the label, so that it is read after it.
    badge: {
      position: "absolute",
      top: `calc(50% - (${ICON} + ${GAP} + ${LINE}) / 2 + ${BADGE.middle})`,
      // It grows away from the icon.
      insetInlineStart: `calc(50% - ${ICON} / 2 + ${BADGE.start})`,
      translate: "0 -50%",
      display: "inline-flex",
      pointerEvents: "none",
    },
    label: merge(magnified, {
      ...truncate,
      maxWidth: "100%",
      transition: `scale ${duration.d3} ${easing.standard}, opacity ${BACK}, filter ${BACK}`,
      [`${SMALL_DOCK} > * > &`]: { opacity: 0, filter: "blur(4px)", transition: `opacity ${GONE}, filter ${GONE}` },
    }),
    lens: heldLens,
    // It stands over the dock and moves in beside it when the dock is drawn in.
    accessory: {
      position: "absolute",
      bottom: 0,
      insetInlineStart: 0,
      insetInlineEnd: 0,
      zIndex: 1,
      display: "flex",
      alignItems: "center",
      gap: dimension.x2_5,
      height: SMALL,
      paddingInline: dimension.x4,
      borderRadius: radius.full,
      // Cut off at its rounding, while there is less room than it needs.
      overflow: "hidden",
      pointerEvents: "auto",
      ...text("t3"),
      translate: `0 calc((${HEIGHT} + ${BETWEEN}) * -1)`,
      transition: `translate ${MORPH}, inset-inline-start ${MORPH}, inset-inline-end ${MORPH}`,
      "& > *": { flexShrink: 0 },
      [`:is([data-searching] *, :where(:has(> [data-trailing] > [data-open]))) > &`]: { translate: `0 calc((${SMALL} + ${BETWEEN}) * -1)` },
      "[data-minimized] &": {
        translate: "0 0",
        insetInlineStart: `calc(${SMALL} + ${BETWEEN})`,
        // It has the way to go when the dock has made room.
        transition: `translate calc(${duration.morph} * 1.5) ${easing.settle} ${duration.d1}, inset-inline-start ${MORPH}, inset-inline-end ${MORPH}`,
      },
      "[data-minimized] > :has(> [data-trailing] > :first-child) > &": { insetInlineEnd: `calc(${SMALL} + ${BETWEEN})` },
      "[data-minimized] > :has(> [data-trailing] > :nth-child(2)) > &": { insetInlineEnd: `calc((${SMALL} + ${BETWEEN}) * 2)` },
    },
    // It keeps its room while the button in it gets smaller, or the items would move.
    trailing: {
      display: "flex",
      alignItems: "flex-end",
      justifyContent: "flex-end",
      flexShrink: 0,
      gap: BETWEEN,
      minWidth: HEIGHT,
      pointerEvents: "none",
      "& > *": { pointerEvents: "auto" },
    },
    iconButton: {
      ...focusRing(),
      appearance: "none",
      margin: 0,
      padding: 0,
      border: 0,
      textDecoration: "none",
      display: "grid",
      placeItems: "center",
      flexShrink: 0,
      ...round,
      userSelect: "none",
      cursor: "pointer",
      // The page does not scroll by it: a finger that is dragged off it draws the glass along.
      touchAction: "pinch-zoom",
      transition: `min-width ${MORPH}, height ${MORPH}, scale ${duration.morph} ${easing.liquid}, ${FOCUS_RING_TRANSITION}`,
      _disabled: { color: color.fg.onGlassDisabled, background: color.bg.disabled, cursor: "not-allowed", _forcedColors: { color: "GrayText", border: "1px solid GrayText" } },
    },
    // The same glass grows from the round button into the field.
    search: {
      position: "absolute",
      insetInlineEnd: 0,
      bottom: 0,
      zIndex: 1,
      width: HEIGHT,
      ...round,
      minWidth: 0,
      display: "grid",
      transition: `width ${MORPH}, height ${MORPH}, scale ${duration.morph} ${easing.liquid}`,
      "[data-minimized] &": { width: SMALL, height: SMALL },
      "&[data-open]": { width: `calc(100% - ${SMALL} - ${BETWEEN})`, height: SMALL },
      _disabled: { color: color.fg.onGlassDisabled, background: color.bg.disabled, _forcedColors: { color: "GrayText", border: "1px solid GrayText" } },
    },
    searchButton: {
      ...resetButton,
      ...focusRing(),
      display: "grid",
      alignItems: "center",
      borderRadius: radius.full,
      color: "inherit",
      userSelect: "none",
      _disabled: { cursor: "not-allowed" },
      transition: FOCUS_RING_TRANSITION,
      // In the middle, but not of the field that is still drawing in: it comes back with the front edge of the glass.
      "& > *": {
        justifySelf: "start",
        marginInlineStart: `min(calc((100% - ${ICON}) / 2), calc((${HEIGHT} - ${ICON}) / 2))`,
        transition: `scale ${GLIDE}`,
        "@starting-style": { scale: SEARCH_ICON },
      },
    },
    // The box of a field that stands on that glass and needs none of its own.
    searchField: {
      minWidth: 0,
      height: "100%",
      "& > .mulbit-text-field__root": { height: "100%", paddingInline: dimension.x4, background: "none", _after: { content: "none" }, _forcedColors: { outline: "none" } },
      // The magnifier of the button goes on with the front edge of the glass, and the text comes out behind it.
      "& .mulbit-text-field__prefixIcon": { transition: `scale ${GLIDE}`, "@starting-style": { scale: `calc(1 / ${SEARCH_ICON})` } },
      "& .mulbit-text-field__input": {
        transition: `opacity ${duration.d4} ${easing.standard} ${duration.d1}, filter ${duration.d4} ${easing.standard} ${duration.d1}`,
        "@starting-style": { opacity: 0, filter: "blur(6px)" },
      },
    },
  },
  variants: {
    position: {
      fixed: {
        root: {
          "--mulbit-dock-below": BELOW,
          position: "fixed",
          insetInline: 0,
          bottom: BELOW,
          zIndex: zIndex.bar,
          paddingLeft: beside("left"),
          paddingRight: beside("right"),
          // How much of the bottom of the screen is taken, for what else is put there. The gap to the edge is not in
          // it. What the keyboard goes to comes to a stop above that.
          [PAGE()]: { ...taken(HEIGHT), scrollPaddingBottom: `calc(${dimension.x3} + max(${dimension.dockGap}, env(safe-area-inset-bottom)) + var(--mulbit-dock-space, 0px))` },
          [PAGE(" [data-raised]")]: taken(`${HEIGHT} + ${SMALL} + ${BETWEEN}`),
        },
      },
      static: {},
    },
    tone: {
      // On the dock and not further up: it is the dock that turns dark over dark content.
      brand: {
        dock: {
          "--mulbit-dock-accent": color.fg.brandContrast,
          "--mulbit-dock-label": color.fg.onGlass,
          // On the shade it needs a little more than on the glass itself.
          "@supports (color: color-mix(in srgb, red 50%, blue))": { "--mulbit-dock-accent": `color-mix(in srgb, ${color.fg.brandContrast} 78%, ${color.fg.onGlass})` },
          // As long as nothing behind it is against the theme, it is seen on every spot in its full colour.
          "&[data-calm]": { "--mulbit-dock-accent": color.fg.onGlassBrand, "--mulbit-dock-label": color.fg.brandContrast },
        },
      },
      neutral: { dock: { "--mulbit-dock-accent": color.fg.onGlass, "--mulbit-dock-label": color.fg.onGlass } },
    },
  },
  defaultVariants: { position: "fixed", tone: "brand" },
});
