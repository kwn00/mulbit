import { vars } from "../../generated/vars.ts";
import type { StyleObject } from "../../recipe/define.ts";

/** Splice it into the element's `transition`. */
export const FOCUS_RING_TRANSITION = `outline-color ${vars.duration.color} ${vars.easing.standard}`;

/**
 * The ring of the keyboard's focus. It is there all the time and only takes its colour on focus, so
 * that nothing but the colour changes. `inside` is for elements whose surroundings would cut the ring off (rows of a list, menu items).
 */
export function focusRing(position: "outside" | "inside" = "outside"): StyleObject {
  return {
    outline: "2px solid transparent",
    outlineOffset: position === "outside" ? "2px" : "-2px",
    _focusVisible: { outlineColor: vars.color.stroke.focusRing, outlineStyle: "solid", outlineWidth: "2px" },
    // A transparent outline is painted there, and would look like focus that never goes.
    _forcedColors: { outlineWidth: 0, _focusVisible: { outlineColor: "Highlight", outlineWidth: "2px" } },
  };
}

/** The same ring around an element whose focusable part is inside it, such as a field or a slider's thumb. */
export function focusRingWithin(position: "outside" | "inside" = "outside"): StyleObject {
  return {
    outline: "2px solid transparent",
    outlineOffset: position === "outside" ? "2px" : "-2px",
    _focusWithin: { outlineColor: vars.color.stroke.focusRing, outlineStyle: "solid", outlineWidth: "2px" },
    _forcedColors: { outlineWidth: 0, _focusWithin: { outlineColor: "Highlight", outlineWidth: "2px" } },
  };
}
