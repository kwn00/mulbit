"use client";

import { useRender } from "@base-ui/react/use-render";
import { forwardRef, type ReactNode } from "react";
import { badge, type BadgeVariants } from "../../generated/recipes/badge.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { cx } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import type { RenderProps } from "../../utils/types.ts";

export interface BadgeProps extends RenderProps<"span">, BadgeVariants {
  /**
   * What the state means. Say it in words as well: not everybody can tell the colours apart.
   * @default "neutral"
   */
  tone?: BadgeVariants["tone"];
  /**
   * `weak` in lists, `solid` for the one that must be seen, `outline` beside other badges, `glass` over
   * pictures.
   * @default "weak"
   */
  variant?: BadgeVariants["variant"];
  prefixIcon?: ReactNode;
}

/** A word or two on what something is or how it stands. It cannot be pressed: that is a Chip. */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { prefixIcon, render, className, children, ...props },
  ref,
) {
  const [variants, rest] = badge.split(props);
  const classes = badge(variants);
  // Coloured words need deeper glass than black ones to be read over any picture.
  const material = (variants.tone ?? badge.defaults.tone) === "neutral" ? "thin" : "thick";
  // Too small for a lens: its rim would be all there is.
  const pane = useGlass({ material, elevation: "flat", refraction: false, disabled: variants.variant !== "glass" });
  return useRender({
    defaultTagName: "span",
    render,
    ref: useMergedRefs<HTMLElement>(ref, pane.ref),
    props: {
      ...rest,
      className: cx(pane.className, classes.root, className),
      children: (
        <>
          {prefixIcon && (
            <span className={classes.icon} aria-hidden>
              {prefixIcon}
            </span>
          )}
          <span className={classes.label}>{children}</span>
        </>
      ),
    },
  });
});
