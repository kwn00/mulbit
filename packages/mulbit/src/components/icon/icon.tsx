"use client";

import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { icon, type IconVariants } from "../../generated/recipes/icon.ts";
import { cx } from "../../utils/class-name.ts";

export interface IconProps extends ComponentPropsWithoutRef<"span">, IconVariants {
  /** 16px, 20px, 24px, or as large as the letters around it. @default "medium" */
  size?: IconVariants["size"];
  /** What the icon says. Leave it out when the text beside it already does: screen readers then skip the icon. */
  label?: string | undefined;
}

/** Gives an `<svg>` a size of the system. It takes the colour of the text around it. */
export const Icon = forwardRef<HTMLSpanElement, IconProps>(function Icon({ label, className, ...props }, ref) {
  const [variants, rest] = icon.split(props);
  const named = label || rest["aria-label"] || rest["aria-labelledby"];
  return (
    <span
      {...(named ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      {...rest}
      ref={ref}
      className={cx(icon(variants), className)}
    />
  );
});
