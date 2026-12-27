"use client";

import { Separator } from "@base-ui/react/separator";
import { forwardRef } from "react";
import { divider, type DividerVariants } from "../../generated/recipes/divider.ts";
import { withClass } from "../../utils/class-name.ts";

export interface DividerProps extends Omit<Separator.Props, "orientation">, DividerVariants {
  /** A vertical one is as high as the row it stands in. @default "horizontal" */
  orientation?: "horizontal" | "vertical" | undefined;
  /** Stops short of both ends: by 16px, or by 4px when it is vertical. */
  inset?: boolean | undefined;
  /** `weak` parts sections, `subtle` parts rows that repeat. @default "weak" */
  tone?: DividerVariants["tone"];
}

/** A thin line between two parts. Screen readers read it as a border between them. */
export const Divider = forwardRef<HTMLDivElement, DividerProps>(function Divider({ className, ...props }, ref) {
  const [variants, rest] = divider.split(props);
  return <Separator {...rest} orientation={variants.orientation} ref={ref} className={withClass(divider(variants), className)} />;
});
