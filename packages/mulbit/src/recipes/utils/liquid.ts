import { vars } from "../../generated/vars.ts";
import type { StyleObject } from "../../recipe/define.ts";

const { material, color, duration, easing } = vars;

/**
 * A thumb that is a solid drop at rest and turns into a lens while it is held (Switch, Slider,
 * SegmentedControl). It wears the `clear` glass; the filter is only on while it is held, as it costs
 * something and nothing would be seen of it under an opaque thumb.
 *
 * `held` is the selector for "being held", with `&` for the thumb: `"[data-dragging] &"`.
 */
export function liquidThumb(held: string, grow: string): StyleObject {
  return {
    "--mulbit-glass-tint": color.palette.staticWhite,
    "--mulbit-glass-solid": color.palette.staticWhite,
    "--mulbit-glass-rim-opacity": "0",
    "--mulbit-glass-inner": "transparent",
    backdropFilter: "none",
    boxShadow: "0 0 0 .5px #0d1c331f, 0 2px 6px #0d1c332e",
    transition: `scale ${duration.morph} ${easing.liquid}, translate ${duration.morph} ${easing.liquid}, background-color ${duration.d4} ${easing.standard}, box-shadow ${duration.d4} ${easing.standard}`,
    [held]: {
      "--mulbit-glass-tint": material.tint.clear,
      "--mulbit-glass-rim-opacity": "1",
      scale: grow,
      backdropFilter: `blur(${material.blurLens.clear}) var(--mulbit-glass-lens) brightness(${material.brightness.clear}) saturate(${material.saturate.clear})`,
      boxShadow: `0 0 0 .5px ${material.rim.line}, 0 6px 16px #0d1c3333, inset 0 0 6px ${material.glow.inner}`,
    },
    _reducedMotion: { [held]: { scale: "1" } },
    // Without a blur behind it the thumb stays the drop it is.
    "@media (prefers-reduced-transparency: reduce), (prefers-contrast: more)": {
      [held]: { "--mulbit-glass-tint": color.palette.staticWhite, backdropFilter: "none" },
    },
    '[data-mulbit-transparency="reduced"] &': { background: color.palette.staticWhite, backdropFilter: "none" },
  };
}
