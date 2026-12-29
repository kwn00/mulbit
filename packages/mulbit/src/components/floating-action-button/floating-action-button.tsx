"use client";

import { useRender } from "@base-ui/react/use-render";
import { forwardRef, type ReactNode } from "react";
import { type FloatingActionButtonVariants, floatingActionButton } from "../../generated/recipes/floating-action-button.ts";
import { type GlassMaterial, useGlass } from "../../glass/use-glass.ts";
import { buttonProps } from "../../utils/button-props.ts";
import { cx } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { useDisabled } from "../../utils/use-disabled.ts";
import type { RenderProps } from "../../utils/types.ts";
import { warnOnce } from "../../utils/warn.ts";

export interface FloatingActionButtonProps
  extends Omit<RenderProps<"button">, "children">,
    Omit<FloatingActionButtonVariants, "extended" | "disabled"> {
  icon: ReactNode;
  /** What it does, in a word or two. Without one the button needs an `aria-label`. */
  label?: ReactNode;
  /**
   * Shows the label beside the icon. `false` draws the button in to a circle, for instance while the page
   * scrolls down. The label is still its name then.
   * @default true
   */
  extended?: boolean | undefined;
  /** Cannot be used, for now. */
  disabled?: boolean | undefined;
}

const MATERIALS: Record<NonNullable<FloatingActionButtonVariants["tone"]>, GlassMaterial> = {
  brand: "brand",
  neutral: "neutral",
  glass: "regular",
};

/** The one thing to do on a screen. Where it floats is up to the page: it has no position of its own. */
export const FloatingActionButton = forwardRef<HTMLButtonElement, FloatingActionButtonProps>(function FloatingActionButton(
  { icon, label, extended = true, disabled: own = false, render, className, ...props },
  ref,
) {
  const [variants, rest] = floatingActionButton.split(props);
  const [off, within] = useDisabled(own);
  // A fieldset turns off its buttons, and not the links in it.
  const disabled = render ? own : off;
  const material = MATERIALS[variants.tone ?? floatingActionButton.defaults.tone!];
  const pane = useGlass({ material, elevation: "bar", interactive: true, disabled });
  const classes = floatingActionButton({ ...variants, extended: extended && !!label, disabled });
  if (!label && !rest["aria-label"] && !rest["aria-labelledby"]) {
    warnOnce("FloatingActionButton: without a `label` it needs an `aria-label`.");
  }
  return useRender({
    defaultTagName: "button",
    render,
    ref: useMergedRefs<HTMLElement>(ref, within, pane.ref),
    props: {
      ...buttonProps({ ...rest, disabled }, { render }),
      className: cx(pane.className, classes.root, className),
      children: (
        <>
          <span className={classes.icon} aria-hidden>
            {icon}
          </span>
          {label && (
            <span className={classes.label}>
              <span className={classes.text}>{label}</span>
            </span>
          )}
        </>
      ),
    },
  });
});
