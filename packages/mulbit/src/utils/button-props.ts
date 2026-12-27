import type { ComponentPropsWithoutRef, KeyboardEvent, MouseEvent } from "react";

interface Options {
  /** What it is drawn as, if not as a `<button>`. */
  render?: unknown;
  /** Turns presses away and stays focusable, as while it loads. */
  busy?: boolean | undefined;
}

/**
 * The props of a button that `render` can draw as something else. What is no button knows neither `disabled`
 * nor a `type`, so it says itself that it is disabled, and turns presses away.
 */
export function buttonProps(
  { type, disabled = false, onClick, onKeyDown, ...props }: ComponentPropsWithoutRef<"button">,
  { render, busy = false }: Options,
): ComponentPropsWithoutRef<"button"> & { "data-disabled"?: string } {
  const off = disabled || busy;
  return {
    ...props,
    ...(render ? type && { type } : { type: type ?? "button", disabled }),
    ...(((render && disabled) || busy) && { "aria-disabled": true }),
    ...(disabled && { "data-disabled": "" }),
    // A menu opens by this one, before there is a click.
    ...(off && { onMouseDown: undefined }),
    onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
      // And by the arrows.
      if (!off || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) onKeyDown?.(event);
    },
    onClick(event: MouseEvent<HTMLButtonElement>) {
      if (off) return event.preventDefault();
      onClick?.(event);
    },
  };
}
