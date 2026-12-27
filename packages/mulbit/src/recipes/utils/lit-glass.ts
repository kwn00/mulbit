import { vars } from "../../generated/vars.ts";
import type { StyleObject } from "../../recipe/define.ts";
import { FOCUS_RING_TRANSITION, focusRing } from "./focus-ring.ts";
import { iconSlot, touchTarget } from "./icon.ts";
import { merge } from "./merge.ts";
import { lineBox, text, truncate } from "./text.ts";

const { color, dimension, duration, easing, material, radius } = vars;

const PRESSED = ":active:not(:disabled,[data-disabled],[aria-disabled=true]) > &";

/**
 * How a small pane of glass answers a pointer: it brightens under it, and a press sends light through the
 * glass from where it came down, which fades once it is let go. `pane` goes on the pane and `light` on a
 * child of it that has no position and no pseudo-elements of its own. Both lie under the content.
 */
export const litGlass = {
  pane: {
    // The light of the glass recipe shrinks back to a point. This one stays where it is and fades.
    backgroundImage: "none",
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
    _after: {
      content: '""',
      position: "absolute",
      inset: 0,
      zIndex: -1,
      borderRadius: "inherit",
      pointerEvents: "none",
      background: `radial-gradient(circle at var(--mulbit-glass-x, 50%) var(--mulbit-glass-y, 50%), var(--mulbit-lit-color), transparent calc(var(--mulbit-glass-glow) * 100%))`,
      opacity: 0,
      transition: `opacity ${duration.d8} ${easing.standard}, --mulbit-glass-glow 0s ${duration.d8}`,
    },
    [PRESSED]: {
      _after: {
        opacity: "var(--mulbit-lit-strength)",
        "--mulbit-glass-glow": 1,
        transition: `opacity ${duration.d1} ${easing.standard}, --mulbit-glass-glow ${duration.d8} ${easing.enter}`,
      },
    },
    _reducedMotion: { _after: { "--mulbit-glass-glow": 1 } },
  },
} satisfies Record<string, StyleObject>;

/** The colours of that light on each kind of glass. They go on the pane. */
export const lit = {
  thin: {
    "--mulbit-lit-veil-color": material.glow.press,
    "--mulbit-lit-veil-on": 0.5,
    "--mulbit-lit-color": material.rim.bright,
    "--mulbit-lit-strength": 0.9,
    // As bright as it can be already, so it answers the way an opaque surface does.
    ...whenFlat({ "--mulbit-lit-veil-color": color.bg.neutralAlpha, "--mulbit-lit-veil-on": 1, "--mulbit-lit-strength": 0 }),
  },
  clear: {
    "--mulbit-lit-veil-color": color.palette.staticWhite,
    "--mulbit-lit-veil-on": 0.12,
    "--mulbit-lit-color": color.palette.staticWhite,
    "--mulbit-lit-strength": 0.4,
    ...whenFlat({}),
  },
  brand: tinted(color.bg.brandSolid, color.bg.brandSolidPressed),
  critical: tinted(color.bg.criticalSolid, color.bg.criticalSolidPressed),
  // Black in one theme and white in the other, so what "brighter" is changes too.
  neutral: {
    "--mulbit-lit-veil-color": color.bg.neutralSolidPressed,
    "--mulbit-lit-veil-on": 0.7,
    "--mulbit-lit-color": color.palette.staticWhite,
    "--mulbit-lit-strength": 0.26,
    ...whenFlat({}),
  },
} satisfies Record<string, StyleObject>;

/** Deep glass brightens to the solid colour it is named after, on which its white text is known to be readable. */
function tinted(solid: string, pressed: string): StyleObject {
  return {
    "--mulbit-lit-veil-color": solid,
    "--mulbit-lit-veil-on": 0.7,
    "--mulbit-lit-color": color.palette.staticWhite,
    "--mulbit-lit-strength": 0.26,
    ...whenFlat({ "--mulbit-lit-veil-color": pressed }),
  };
}

/** Glass that is a plain fill, because it lies in glass or because the reader wants it `solid`. It has no lit rim. */
export function whenFlat(style: StyleObject): StyleObject {
  const flat = { "--mulbit-lit-rim": "transparent", ...style };
  return {
    ".mulbit-glass &": flat,
    "@media (prefers-reduced-transparency: reduce), (prefers-contrast: more)": flat,
    '[data-mulbit-transparency="reduced"] &': flat,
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
  root: { height: lineBox(height, step), minWidth: lineBox(height, step), paddingInline: paddingX, gap, ...text(step, "semibold") },
  icon: buttonIcon(icon),
});

/** The sizes every button has, so that they line up beside each other. */
export const buttonSizes = {
  xsmall: size(dimension.x8, dimension.x3, dimension.x1, "t3", dimension.x3_5),
  small: size(dimension.x9, dimension.x3_5, dimension.x1, "t4", dimension.x4),
  medium: size(dimension.x11, dimension.x4_5, dimension.x1_5, "t5", dimension.x4_5),
  large: size(dimension.x13, dimension.x6, dimension.x2, "t6", dimension.x5),
};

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
