"use client";

import { useRender } from "@base-ui/react/use-render";
import { forwardRef, type ReactNode } from "react";
import { type ActionButtonVariants, actionButton } from "../../generated/recipes/action-button.ts";
import { type GlassMaterial, useGlass } from "../../glass/use-glass.ts";
import { buttonProps } from "../../utils/button-props.ts";
import { cx } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { useDisabled } from "../../utils/use-disabled.ts";
import { warnOnce } from "../../utils/warn.ts";
import type { RenderProps } from "../../utils/types.ts";
import { ProgressCircle } from "../progress-circle/progress-circle.tsx";

export interface ActionButtonProps extends RenderProps<"button">, Omit<ActionButtonVariants, "layout" | "disabled"> {
  /** An icon before the label. */
  prefixIcon?: ReactNode;
  /** An icon after the label, such as a chevron. */
  suffixIcon?: ReactNode;
  /** An icon in place of the label. The button then needs an `aria-label`. */
  icon?: ReactNode;
  /** Shows a spinner in place of the label and ignores presses. The button keeps its width and its focus. */
  loading?: boolean | undefined;
  /** Cannot be used, for now. */
  disabled?: boolean | undefined;
}

/** Which glass a variant is made of. The others are flat, for use on glass and in content. */
const MATERIALS: Partial<Record<NonNullable<ActionButtonVariants["variant"]>, GlassMaterial>> = {
  brandSolid: "brand",
  neutralSolid: "neutral",
  criticalSolid: "critical",
  glass: "thin",
  clear: "clear",
};

export const ActionButton = forwardRef<HTMLButtonElement, ActionButtonProps>(function ActionButton(
  { prefixIcon, suffixIcon, icon, loading = false, disabled: own = false, render, className, children, ...props },
  ref,
) {
  const [variants, rest] = actionButton.split(props);
  const variant = variants.variant ?? actionButton.defaults.variant!;
  const [off, within] = useDisabled(own);
  // A fieldset turns off its buttons, and not the links in it. The one that sends it still shows that it is at work.
  const disabled = render || loading ? own : off;
  const material = MATERIALS[variant];
  const pane = useGlass({ material, interactive: true, disabled: !material || disabled });
  const shown = children !== undefined && children !== null && children !== false;
  const layout = icon ? "iconOnly" : "withText";
  const classes = actionButton({ ...variants, layout, disabled });
  if (icon && !rest["aria-label"] && !rest["aria-labelledby"]) {
    warnOnce("ActionButton: a button with only an icon needs an `aria-label`.");
  }
  return useRender({
    defaultTagName: "button",
    render,
    ref: useMergedRefs<HTMLElement>(ref, within, pane.ref),
    props: {
      // It keeps its focus while it loads, so it is not `disabled` then.
      ...buttonProps({ ...rest, disabled }, { render, busy: loading }),
      ...(loading && { "aria-busy": true, "data-loading": "" }),
      className: cx(pane.className, classes.root, className),
      children: (
        <>
          <span className={classes.label}>
            {icon ? (
              <span className={classes.icon} aria-hidden>
                {icon}
              </span>
            ) : (
              <>
                {prefixIcon && (
                  <span className={classes.icon} aria-hidden>
                    {prefixIcon}
                  </span>
                )}
                {shown && <span className={classes.text}>{children}</span>}
                {suffixIcon && (
                  <span className={classes.icon} aria-hidden>
                    {suffixIcon}
                  </span>
                )}
              </>
            )}
          </span>
          {loading && (
            <span className={classes.spinner}>
              <ProgressCircle size="inherit" tone="inherit" />
            </span>
          )}
        </>
      ),
    },
  });
});
