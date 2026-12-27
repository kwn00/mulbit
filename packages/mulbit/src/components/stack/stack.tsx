"use client";

import { useRender } from "@base-ui/react/use-render";
import { type CSSProperties, type ForwardedRef, forwardRef } from "react";
import { stack, type StackVariants } from "../../generated/recipes/stack.ts";
import type { vars } from "../../generated/vars.ts";
import { cx } from "../../utils/class-name.ts";
import type { RenderProps } from "../../utils/types.ts";

/** A step of the dimension scale. Each is 4px: `x2` is 8px, `x4` is 16px. */
export type StackGap = Extract<keyof typeof vars.dimension, `x${string}`>;

export interface StackProps extends RenderProps<"div">, Omit<StackVariants, "direction"> {
  /** The room between the elements, from `x0_5` (2px) to `x16` (64px). @default none */
  gap?: StackGap | undefined;
  /** Where the elements stand across the direction of the stack. @default "center" in HStack, "stretch" in VStack */
  align?: StackVariants["align"];
  /** How the elements share the room along the stack. @default "start" */
  justify?: StackVariants["justify"];
  /** Goes on in a new line when there is no more room. */
  wrap?: boolean | undefined;
}

function useStack(
  direction: "horizontal" | "vertical",
  { gap, render, className, style, ...props }: StackProps,
  ref: ForwardedRef<HTMLDivElement>,
) {
  const [variants, rest] = stack.split(props);
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: {
      ...rest,
      className: cx(stack({ ...variants, direction }), className),
      style: gap ? ({ "--mulbit-stack-gap": `var(--mulbit-dimension-${gap})`, ...style } as CSSProperties) : style,
    },
  });
}

export interface HStackProps extends StackProps {}
/** Elements side by side. */
export const HStack = forwardRef<HTMLDivElement, HStackProps>(function HStack(props, ref) {
  return useStack("horizontal", props, ref);
});

export interface VStackProps extends StackProps {}
/** Elements one under the other. */
export const VStack = forwardRef<HTMLDivElement, VStackProps>(function VStack(props, ref) {
  return useStack("vertical", props, ref);
});
