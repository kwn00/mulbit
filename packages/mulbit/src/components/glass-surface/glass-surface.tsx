"use client";

import { useRender } from "@base-ui/react/use-render";
import { forwardRef } from "react";
import { glass, type GlassVariants } from "../../generated/recipes/glass.ts";
import { useAmbientGlass } from "../../glass/ambience.tsx";
import { useGlass } from "../../glass/use-glass.ts";
import { cx } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import type { RenderProps } from "../../utils/types.ts";

export interface GlassSurfaceProps extends RenderProps<"div">, GlassVariants {
  /**
   * What the glass is like: `thin` for small controls, `regular` for bars, `thick` for menus and what is
   * read at length, `clear` over photos, and `brand`, `neutral` and `critical` for tinted glass.
   * @default "regular"
   */
  material?: GlassVariants["material"];
  /** How high it floats, which is how far its shadow reaches. @default "control" */
  elevation?: GlassVariants["elevation"];
  /** `none` leaves the corners to your own `border-radius`. @default "rounded" */
  shape?: GlassVariants["shape"];
  /** Lights up under a touch, swells and gives way to the finger. For a surface that is pressed, or that holds what is. */
  interactive?: GlassVariants["interactive"];
  /**
   * Bends what is behind the rim, in browsers that can (Chromium). `false` leaves it frosted.
   * @default true
   */
  refraction?: boolean | undefined;
  /**
   * Turns dark over what is dark and light over what is light, and throws a deeper shadow over text. `false` keeps
   * the theme around it.
   * @default true
   */
  adaptive?: boolean | undefined;
  /**
   * Lets it come out of nothing when it is put on the page: it bends more and more what is behind it.
   * @default false
   */
  materialize?: boolean | undefined;
  /**
   * Takes in the light of what is beside it: colours spill onto its edge and into its shadow. For one large pane
   * that floats, of `regular` or `thick` glass. The glass is then a layer under the content, and `interactive`
   * does nothing.
   * @default false
   */
  ambient?: boolean | undefined;
}

/** A pane of glass for what this system has no component for. Its text is `color.fg.onGlass`. */
export const GlassSurface = forwardRef<HTMLDivElement, GlassSurfaceProps>(function GlassSurface(
  { refraction, adaptive, materialize, ambient = false, render, className, children, ...props },
  ref,
) {
  const [variants, rest] = glass.split(props);
  const { shape = "rounded", interactive, ...look } = variants;
  const options = { ...look, refraction, adaptive, materialize };
  const pane = useGlass({ ...options, shape, interactive, disabled: ambient });
  const lit = useAmbientGlass({ ...options, shape, disabled: !ambient });
  return useRender({
    defaultTagName: "div",
    render,
    ref: useMergedRefs<HTMLElement>(ref, pane.ref),
    props: ambient
      ? { ...rest, className: cx(lit.className, className), children: <>{lit.layers}{children}</> }
      : { ...rest, className: cx(pane.className, className), ...(children !== undefined && { children }) },
  });
});
