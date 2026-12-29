"use client";

import { Toggle } from "@base-ui/react/toggle";
import { forwardRef, type ReactNode } from "react";
import { type ToggleButtonVariants, toggleButton } from "../../generated/recipes/toggle-button.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { toggleProps } from "../../utils/button-props.ts";
import { cx, withClass } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { useDisabled } from "../../utils/use-disabled.ts";
import { warnOnce } from "../../utils/warn.ts";
import { usePressed } from "./use-pressed.ts";

export interface ToggleButtonProps
  extends Omit<Toggle.Props<string>, "value" | "color">,
    Omit<ToggleButtonVariants, "layout" | "disabled"> {
  /** An icon before the label. */
  prefixIcon?: ReactNode;
  /** An icon in place of the label. The button then needs an `aria-label`. */
  icon?: ReactNode;
  /** Takes the place of the icon while the button is on, such as a filled heart for an outlined one. */
  pressedIcon?: ReactNode;
}

/**
 * A button that stays on or off. Its label should say the same thing in both states: that it is on is
 * already told, on the screen and to screen readers.
 */
export const ToggleButton = forwardRef<HTMLButtonElement, ToggleButtonProps>(function ToggleButton(
  { prefixIcon, icon, pressedIcon, pressed, defaultPressed, onPressedChange, disabled: own, className, children, ...props },
  ref,
) {
  const [variants, rest] = toggleButton.split(props);
  const [disabled, within] = useDisabled(own);
  const classes = toggleButton({ ...variants, layout: icon ? "iconOnly" : "withText", disabled });
  const state = usePressed({ pressed, defaultPressed, onPressedChange });
  const pane = useGlass({
    material: state.pressed ? (variants.tone ?? toggleButton.defaults.tone) : "thin",
    interactive: true,
    disabled: disabled || (variants.variant ?? toggleButton.defaults.variant) !== "glass",
  });
  const off = icon ?? prefixIcon;
  if (icon && !rest["aria-label"] && !rest["aria-labelledby"]) {
    warnOnce("ToggleButton: a button with only an icon needs an `aria-label`.");
  }
  return (
    <Toggle
      {...toggleProps(rest, own, disabled)}
      {...state}
      ref={useMergedRefs<HTMLButtonElement>(ref, within, pane.ref)}
      className={withClass(cx(pane.className, classes.root), className)}
    >
      <span className={classes.label}>
        {off && (
          <span className={classes.icon} aria-hidden>
            <span className={classes.iconOff}>{off}</span>
            {pressedIcon && <span className={classes.iconOn}>{pressedIcon}</span>}
          </span>
        )}
        {!icon && children && <span className={classes.text}>{children}</span>}
      </span>
    </Toggle>
  );
});
