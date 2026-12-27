"use client";

import { useRender } from "@base-ui/react/use-render";
import { forwardRef } from "react";
import { glass, type GlassVariants } from "../../generated/recipes/glass.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { cx } from "../../utils/class-name.ts";
import type { RenderProps } from "../../utils/types.ts";

export interface GlassSurfaceProps extends RenderProps<"div">, GlassVariants {
  /**
   * What the glass is like: `thin` for small controls, `regular` for bars and menus, `thick` for what is
   * read at length, `clear` over photos, and `brand`, `neutral` and `critical` for tinted glass.
   * @default "regular"
   */
  material?: GlassVariants["material"];
  /** How high it floats, which is how far its shadow reaches. @default "control" */
  elevation?: GlassVariants["elevation"];
  /** `none` leaves the corners to your own `border-radius`. @default "rounded" */
  shape?: GlassVariants["shape"];
  /** Swells and lights up when pressed. For a surface that is a button or a link through `render`. */
  interactive?: GlassVariants["interactive"];
  /**
   * Bends what is behind the rim, in browsers that can (Chromium). `false` leaves it frosted.
   * @default true
   */
  refraction?: boolean | undefined;
}

/** A pane of glass for what this system has no component for. Its text is `color.fg.onGlass`. */
export const GlassSurface = forwardRef<HTMLDivElement, GlassSurfaceProps>(function GlassSurface(
  { refraction, render, className, ...props },
  ref,
) {
  const [variants, rest] = glass.split(props);
  const pane = useGlass({ ...variants, shape: variants.shape ?? "rounded", refraction });
  return useRender({
    defaultTagName: "div",
    render,
    ref: [ref, pane.ref],
    props: { ...rest, className: cx(pane.className, className) },
  });
});
