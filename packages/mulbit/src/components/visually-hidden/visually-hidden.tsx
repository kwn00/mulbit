"use client";

import { useRender } from "@base-ui/react/use-render";
import { forwardRef } from "react";
import { visuallyHidden } from "../../generated/recipes/visually-hidden.ts";
import { cx } from "../../utils/class-name.ts";
import type { RenderProps } from "../../utils/types.ts";

export interface VisuallyHiddenProps extends RenderProps<"span"> {}

/** Read out by a screen reader and not seen. */
export const VisuallyHidden = forwardRef<HTMLSpanElement, VisuallyHiddenProps>(function VisuallyHidden(
  { render, className, ...props },
  ref,
) {
  return useRender({ defaultTagName: "span", render, ref, props: { ...props, className: cx(visuallyHidden(), className) } });
});
