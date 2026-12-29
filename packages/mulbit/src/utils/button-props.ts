import type { Toggle } from "@base-ui/react/toggle";
import type { ComponentPropsWithoutRef, KeyboardEvent, MouseEvent } from "react";

interface Options {
  /** What it is drawn as, if not as a `<button>`. */
  render?: unknown;
  /** Turns presses away and stays focusable, as while it loads. */
  busy?: boolean | undefined;
  /** Looks disabled: it is so itself, or a fieldset has turned it off, which the browser sees to. */
  off?: boolean | undefined;
}

/**
 * Whether a press is on a button that is off. React knows only of its `disabled`, and older browsers tell of a press on the
 * words of one that a fieldset has turned off.
 */
export const isInVain = ({ currentTarget }: MouseEvent) => currentTarget.matches(":disabled");

/**
 * The props of a button that `render` can draw as something else. What is no button knows neither `disabled`
 * nor a `type`, so it says itself that it is disabled, and turns presses away.
 */
export function buttonProps(
  { type, disabled = false, onClick, onKeyDown, ...props }: ComponentPropsWithoutRef<"button">,
  { render, busy = false, off = disabled }: Options,
): ComponentPropsWithoutRef<"button"> & { "data-disabled"?: string } {
  const deaf = disabled || busy;
  return {
    ...props,
    ...(render ? type && { type } : { type: type ?? "button", disabled }),
    ...(((render && disabled) || busy) && { "aria-disabled": true }),
    ...(off && { "data-disabled": "" }),
    // A menu opens by this one, before there is a click.
    ...(deaf && { onMouseDown: undefined }),
    onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
      // And by the arrows.
      if (!deaf || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) onKeyDown?.(event);
    },
    onClick(event: MouseEvent<HTMLButtonElement>) {
      if (deaf || isInVain(event)) return event.preventDefault();
      onClick?.(event);
    },
  };
}

/** The props of a `Toggle` that is `disabled` itself, or looks `off` because a fieldset has turned it off. */
export function toggleProps({ onClick, ...props }: Toggle.Props<string>, disabled: boolean | undefined, off: boolean): Toggle.Props<string> {
  return {
    ...props,
    ...(off && { "data-disabled": "" }),
    disabled,
    onClick(event) {
      if (isInVain(event)) event.preventBaseUIHandler();
      else onClick?.(event);
    },
  };
}
