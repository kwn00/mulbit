import { vars } from "../../generated/vars.ts";
import type { StyleObject } from "../../recipe/define.ts";
import { FOCUS_RING_TRANSITION, focusRing } from "./focus-ring.ts";
import { iconSlot, touchTarget } from "./icon.ts";
import { merge } from "./merge.ts";
import { PLAIN_SETTING } from "./plain.ts";
import { lineBox, text, truncate } from "./text.ts";

const { color, dimension, duration, easing, material, radius } = vars;

/** Where the light fills the whole pane, more of it is in what lies behind and less is laid over it. */
const light = (share: number) =>
  `color-mix(in srgb, var(--mulbit-lit-color) calc(var(--mulbit-glass-lit) * (1 - var(--mulbit-glass-fill) * .6) * ${share * 100}%), transparent)`;
const AT = "var(--mulbit-glass-x) var(--mulbit-glass-y)";
/** With a colour that cannot be mixed, the whole declaration would fall away, and the shadow of the glass with it. */
const MIXES = "@supports (color: color-mix(in srgb, red 50%, blue))";

/**
 * The light of a touch, on the variables that `src/glass/touch.ts` keeps on a pane while it lasts. It comes
 * from where the finger is, or from the side of the glass that is pressed nearby. Most of it is not laid over
 * the pane: what is behind it gets brighter, before the glass gives it its tone. So colours stay colours, and
 * the tone still keeps it from getting too bright for white letters.
 */
export const litFromWithin: StyleObject = {
  "&[data-lit]": {
    "--mulbit-glass-gain": "brightness(calc(1 + var(--mulbit-glass-lit) * var(--mulbit-glass-fill) * var(--mulbit-lit-gain)))",
    [MIXES]: {
      // It leaves the glass below, where the shadow is at rest.
      "--mulbit-glass-bloom": `0 5px 16px -4px ${light(0.8)}`,
      backgroundImage: `radial-gradient(circle calc(40px + var(--mulbit-glass-glow) * 92px) at ${AT}, ${light(1)}, ${light(0.86)} 25%, ${light(0.5)} 52%, ${light(0.16)} 78%, transparent)`,
    },
    _forcedColors: { backgroundImage: "none" },
  },
  // The rim gathers it: most of all where it is near, and in a glint that runs round once.
  "&[data-lit]::before": {
    "--mulbit-glass-lit": "inherit",
    "--mulbit-glass-fill": "inherit",
    "--mulbit-glass-x": "inherit",
    "--mulbit-glass-y": "inherit",
    // A pane that is lit as a whole needs no bright rim to show it.
    opacity: "max(var(--mulbit-glass-rim-opacity), var(--mulbit-glass-lit) * (1.8 - var(--mulbit-glass-fill) * 1.2))",
    [MIXES]: {
      background: `radial-gradient(circle 90px at ${AT}, ${rimLight(0.6)}, transparent), conic-gradient(from var(--mulbit-glass-turn, 0deg), transparent 285deg, ${rimLight(1)} 325deg, transparent 350deg), var(--mulbit-glass-rim)`,
    },
    _forcedColors: { background: "CanvasText", opacity: 1 },
  },
};

function rimLight(share: number): string {
  return `color-mix(in srgb, ${color.palette.staticWhite} calc(var(--mulbit-glass-lit) * ${share * 100}%), transparent)`;
}

/**
 * How a small pane of glass answers a pointer that is over it: it brightens a little. `pane` goes on the
 * pane and `light` on a child of it that has no position and no `::before` of its own. It lies under the
 * content. What a press does is in the glass itself, see `litFromWithin`.
 */
export const litGlass = {
  pane: {
    _hover: { "--mulbit-lit-veil": "var(--mulbit-lit-veil-on)" },
    _active: { "--mulbit-lit-veil": "var(--mulbit-lit-veil-on)" },
    // It stays lit while what it opened is there.
    _open: { "--mulbit-lit-veil": "var(--mulbit-lit-veil-on)" },
    // The border of a button is its edge there. (Not the other way round: buttons have a `_forcedColors` of their own.)
    _before: { _forcedColors: { display: "none" } },
  },
  light: {
    borderRadius: "inherit",
    _before: {
      content: '""',
      position: "absolute",
      inset: 0,
      zIndex: -1,
      borderRadius: "inherit",
      pointerEvents: "none",
      background: "var(--mulbit-lit-veil-color)",
      boxShadow: `inset 0 0 12px var(--mulbit-lit-rim, ${material.glow.press})`,
      opacity: "var(--mulbit-lit-veil, 0)",
      transition: `opacity ${duration.color} ${easing.standard}`,
    },
  },
} satisfies Record<string, StyleObject>;

/** How each kind of glass brightens. They go on the pane. */
export const lit = {
  thin: {
    "--mulbit-lit-veil-color": material.glow.press,
    "--mulbit-lit-veil-on": 0.4,
    // As bright as it can be already, so it answers the way an opaque surface does.
    ...whenFlat({ "--mulbit-lit-veil-color": color.bg.neutralAlpha, "--mulbit-lit-veil-on": 1 }),
  },
  clear: {
    "--mulbit-lit-veil-color": color.palette.staticWhite,
    "--mulbit-lit-veil-on": 0.12,
    ...whenFlat({}),
  },
  brand: tinted(color.bg.brandSolid, color.bg.brandSolidPressed),
  critical: tinted(color.bg.criticalSolid, color.bg.criticalSolidPressed),
  // Black in one theme and white in the other, so what "brighter" is changes too.
  neutral: {
    "--mulbit-lit-veil-color": color.bg.neutralSolidPressed,
    "--mulbit-lit-veil-on": 0.7,
    ...whenFlat({}),
  },
} satisfies Record<string, StyleObject>;

/** Deep glass brightens to the solid colour it is named after, on which its white text is known to be readable. */
function tinted(solid: string, pressed: string): StyleObject {
  return {
    "--mulbit-lit-veil-color": solid,
    "--mulbit-lit-veil-on": 0.7,
    ...whenFlat({ "--mulbit-lit-veil-color": pressed }),
  };
}

/** Glass that is a plain fill, because it lies in glass or because the reader wants to see less through it. It has no lit rim. */
export function whenFlat(style: StyleObject): StyleObject {
  const flat = { "--mulbit-lit-rim": "transparent", ...style };
  return {
    _onGlass: flat,
    "@media (prefers-reduced-transparency: reduce), (prefers-contrast: more)": flat,
    [`${PLAIN_SETTING} &`]: flat,
  };
}

/** The place of an icon beside a label. An avatar, a picture or an emoji keeps its own width in it. */
export const buttonIcon = (size: string): StyleObject => ({
  ...iconSlot(size),
  minWidth: size,
  "&:is(:has(.mulbit-avatar__root), :not(:has(svg)))": { width: "auto" },
});

const size = (
  height: string,
  paddingX: string,
  gap: string,
  step: Parameters<typeof text>[0],
  icon: string,
) => ({
  root: { "--mulbit-button-height": lineBox(height, step), height: "var(--mulbit-button-height)", minWidth: "var(--mulbit-button-height)", paddingInline: paddingX, gap, ...text(step, "semibold") },
  icon: buttonIcon(icon),
});

/** The sizes every button has, so that they line up beside each other. */
export const buttonSizes = {
  xsmall: size(dimension.x8, dimension.x3, dimension.x1, "t3", dimension.x3_5),
  small: size(dimension.x9, dimension.x3_5, dimension.x1, "t4", dimension.x4),
  medium: size(dimension.x11, dimension.x4_5, dimension.x1_5, "t5", dimension.x4_5),
  large: size(dimension.x13, dimension.x6, dimension.x2, "t6", dimension.x5),
};

/** An icon alone is larger than one beside a label. It has all the button to itself. They go into `compoundVariants`. */
export const aloneIcons = ([["xsmall", dimension.x4_5], ["small", dimension.x5], ["medium", dimension.x6], ["large", dimension.x7]] as const).map(
  ([size, icon]) => ({ size, layout: "iconOnly" as const, css: { icon: buttonIcon(icon) } }),
);

export const buttonBase = {
  root: merge(focusRing(), touchTarget(), {
    appearance: "none",
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    maxWidth: "100%",
    margin: 0,
    padding: 0,
    border: 0,
    borderRadius: radius.full,
    textDecoration: "none",
    whiteSpace: "nowrap",
    userSelect: "none",
    cursor: "pointer",
    transition: `scale ${duration.morph} ${easing.liquid}, background-color ${duration.color} ${easing.standard}, color ${duration.color} ${easing.standard}, box-shadow ${duration.color} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
    _disabled: { cursor: "not-allowed", _forcedColors: { color: "GrayText", borderColor: "GrayText" } },
    // Neither a fill nor glass is painted in forced colours.
    _forcedColors: { border: "1px solid ButtonText" },
  }),
  label: { display: "inline-flex", alignItems: "center", gap: "inherit", minWidth: 0 },
  text: { minWidth: 0, ...truncate },
  // An icon has air of its own around it, so at the edge it stands a little further out than text would.
  icon: {
    "&:first-child:not(:only-child)": { marginInlineStart: "-2px" },
    "&:last-child:not(:only-child)": { marginInlineEnd: "-2px" },
  },
} satisfies Record<string, StyleObject>;
