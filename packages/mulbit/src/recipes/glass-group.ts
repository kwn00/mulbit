import { vars } from "../generated/vars.ts";
import { defineSlotRecipe, type StyleObject } from "../recipe/define.ts";
import { FOCUS_RING_TRANSITION, focusRing } from "./utils/index.ts";

const { color, material, radius } = vars;

const OUTLINE = "var(--mulbit-glass-group-outline)";
const OUTSIDE = "var(--mulbit-glass-group-outside)";
const layer: StyleObject = { position: "absolute", inset: 0, pointerEvents: "none" };

/** With an edge of its own there is no light on the rim, as in the glass recipe. */
const unlit: StyleObject = { display: "none" };

/** A crescent of light along the edges that face one way: a sheet with a hole of the same outline, moved a little. */
const glint = (x: string, y: string): StyleObject => ({
  content: '""',
  ...layer,
  background: material.rim.bright,
  boxShadow: `0 0 0 48px ${material.rim.bright}`,
  clipPath: OUTSIDE,
  transform: `translate(${x}, ${y})`,
});

export default defineSlotRecipe({
  name: "glass-group",
  description: "가까운 유리끼리 물방울처럼 붙고 떨어집니다.",
  slots: ["root", "holder", "sheet", "shade", "cast", "pane", "inner", "rim", "light", "ghosts", "item"],
  base: {
    root: { position: "relative", isolation: "isolate" },
    // Under the items and in the same stacking context. It never fades, or the glass would lose the page.
    holder: { ...layer, zIndex: -1, "&:empty": { display: "none" } },
    sheet: { position: "absolute", pointerEvents: "none" },
    // The shadow lies around the glass and never under it, as the glass can be seen through.
    shade: { ...layer, clipPath: OUTSIDE },
    cast: {
      ...layer,
      width: "100%",
      height: "100%",
      overflow: "visible",
      "& > &": { clipPath: OUTLINE },
      "& > &[data-outside]": { clipPath: OUTSIDE },
    },
    pane: {
      ...layer,
      clipPath: OUTLINE,
      // Here the filter keeps to the outline. The box only keeps its own shadow in, and what is painted goes to `inner`.
      _lens: { clipPath: "inset(1px)", background: "none" },
      borderRadius: 0,
      // No motion: it is how the group hears that the shadow of its glass has changed.
      transition: "box-shadow 1ms",
      transitionBehavior: "allow-discrete",
      // What it has along its edges is that of a box. Its outline has its own, in `inner` and `rim`.
      "&::before": { display: "none" },
      _forcedColors: { "&::before": { display: "none" } },
    },
    inner: { ...layer, "[data-lens] > &": { clipPath: OUTLINE, background: "var(--mulbit-glass-tint)" } },
    rim: {
      ...layer,
      opacity: "var(--mulbit-glass-rim-opacity)",
      "[data-lens] > &": { clipPath: OUTLINE },
      _before: glint(".5px", ".5px"),
      _after: glint("-.5px", "-.5px"),
      "& > svg": { ...layer, width: "100%", height: "100%", overflow: "visible", fill: "none", stroke: material.rim.dim, strokeWidth: "2px" },
      ':where([data-mulbit-window="inactive"]) &': { opacity: "calc(var(--mulbit-glass-rim-opacity) * .3)" },
      "@media (prefers-contrast: more)": unlit,
      ':where([data-mulbit-contrast="more"], [data-mulbit-transparency="none"]) &': unlit,
      // Shadows are left out there, so this line is the edge.
      _forcedColors: { display: "block", opacity: 1, "&::before, &::after": { display: "none" }, "& > svg": { stroke: "CanvasText" } },
    },
    // It spreads from where the glass is pressed, as far as there is glass. A lens takes it up itself, and makes what is behind it brighter.
    light: {
      ...layer,
      background: `radial-gradient(var(--mulbit-glass-group-light, circle 1px at 0 0), ${material.glow.press} 20%, transparent)`,
      "&:not([data-lit])": { display: "none" },
      "[data-lens] > &": { display: "none" },
      _forcedColors: { display: "none" },
    },
    ghosts: { ...layer, "& > *": { position: "absolute", margin: 0, boxSizing: "border-box" } },
    item: {
      ...focusRing(),
      appearance: "none",
      margin: 0,
      padding: 0,
      border: 0,
      font: "inherit",
      textDecoration: "none",
      "&:is(button, a, label)": { cursor: "pointer", userSelect: "none" },
      "&:is(:disabled, [data-disabled], [aria-disabled=true])": { cursor: "not-allowed", color: color.fg.onGlassDisabled },
      transition: FOCUS_RING_TRANSITION,
      // The group writes where it is in every frame. Transitions of what it is drawn as would lag behind.
      "&[data-moving]": { transition: "none" },
      "&[hidden]": { display: "none" },
      // One pane for all of them has taken the place of their own.
      "[data-flowing] &": {
        background: "none",
        backdropFilter: "none",
        boxShadow: "none",
        "&::before": { display: "none" },
      },
    },
  },
  variants: {
    shape: {
      pill: { item: { borderRadius: radius.full } },
      rounded: { item: { borderRadius: radius.r6 } },
      none: {},
    },
  },
  defaultVariants: { shape: "pill" },
});
