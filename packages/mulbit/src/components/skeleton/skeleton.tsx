"use client";

import { useRender } from "@base-ui/react/use-render";
import { forwardRef } from "react";
import { skeleton, type SkeletonVariants } from "../../generated/recipes/skeleton.ts";
import { cx } from "../../utils/class-name.ts";
import type { RenderProps } from "../../utils/types.ts";

export interface SkeletonProps extends Omit<RenderProps<"span">, "children">, Omit<SkeletonVariants, "line" | "fluid"> {
  /** A number is px. Left out, it takes all the width there is, or what is left beside others in a row. */
  width?: number | string | undefined;
  /** A number is px. Left out, it takes the place of one line of the text around it. */
  height?: number | string | undefined;
  /** A radius of the tokens, the one of what is on its way. @default "r2" */
  radius?: SkeletonVariants["radius"];
}

/**
 * Keeps a place for what is still loading. Screen readers do not hear of it, so say it where it stands:
 * put `aria-busy` on the element that is being filled, and take it off when the content is there.
 */
export const Skeleton = forwardRef<HTMLSpanElement, SkeletonProps>(function Skeleton(
  { width, height, render, className, style, ...props },
  ref,
) {
  const [variants, rest] = skeleton.split(props);
  return useRender({
    defaultTagName: "span",
    render,
    ref,
    props: {
      "aria-hidden": true,
      ...rest,
      className: cx(skeleton({ ...variants, line: height === undefined, fluid: width === undefined }), className),
      // It may be squeezed in a row, but never in height.
      style: { width, height, minHeight: height, ...style },
    },
  });
});
