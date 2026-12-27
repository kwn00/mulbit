"use client";

import { Toggle } from "@base-ui/react/toggle";
import { Toolbar } from "@base-ui/react/toolbar";
import { createContext, forwardRef, type ReactNode, useContext } from "react";
import { type ButtonGroupVariants, buttonGroup } from "../../generated/recipes/button-group.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { cx, withClass } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { warnOnce } from "../../utils/warn.ts";

const Size = createContext<ButtonGroupVariants["size"]>(undefined);

export interface ButtonGroupProps extends Omit<Toolbar.Root.Props, "color">, Omit<ButtonGroupVariants, "layout"> {
  /** `thin` lets more of what is behind through, `regular` is calmer. @default "regular" */
  material?: "thin" | "regular" | undefined;
}

/**
 * Buttons that belong together, on one pane of glass. It is one stop for the tab key; the arrow keys go
 * from button to button. Give it an `aria-label`.
 */
export const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  { material = "regular", size, className, ...props },
  ref,
) {
  const pane = useGlass({ material, elevation: "bar" });
  return (
    <Size.Provider value={size}>
      <Toolbar.Root
        {...props}
        ref={useMergedRefs<HTMLDivElement>(ref, pane.ref)}
        className={withClass(cx(pane.className, buttonGroup({ size }).root), className)}
      />
    </Size.Provider>
  );
});

export interface ButtonGroupItemProps extends Omit<Toolbar.Button.Props, "color"> {
  /** An icon before the label, or alone. Alone, the button needs an `aria-label`. */
  icon?: ReactNode;
  /** Makes it a toggle, such as "굵게" in an editor. */
  pressed?: boolean | undefined;
  /** Makes it a toggle that looks after itself, and says how it starts. */
  defaultPressed?: boolean | undefined;
  onPressedChange?: ((pressed: boolean, details: Toggle.ChangeEventDetails) => void) | undefined;
}

export const ButtonGroupItem = forwardRef<HTMLButtonElement, ButtonGroupItemProps>(function ButtonGroupItem(
  { icon, pressed, defaultPressed, onPressedChange, className, children, ...props },
  ref,
) {
  const alone = !!icon && !children;
  const classes = buttonGroup({ size: useContext(Size), layout: alone ? "iconOnly" : "withText" });
  if (alone && !props["aria-label"] && !props["aria-labelledby"]) {
    warnOnce("ButtonGroupItem: a button with only an icon needs an `aria-label`.");
  }
  const toggles = pressed !== undefined || defaultPressed !== undefined || !!onPressedChange;
  return (
    <Toolbar.Button
      {...(toggles && { render: <Toggle pressed={pressed} defaultPressed={defaultPressed} onPressedChange={onPressedChange} /> })}
      {...props}
      ref={ref}
      className={withClass(classes.item, className)}
    >
      {icon && (
        <span className={classes.icon} aria-hidden>
          {icon}
        </span>
      )}
      {children && <span className={classes.text}>{children}</span>}
    </Toolbar.Button>
  );
});

export interface ButtonGroupSeparatorProps extends Omit<Toolbar.Separator.Props, "orientation"> {}

/** A hairline between two buttons that do different kinds of things. */
export const ButtonGroupSeparator = forwardRef<HTMLDivElement, ButtonGroupSeparatorProps>(function ButtonGroupSeparator(
  { className, ...props },
  ref,
) {
  return <Toolbar.Separator {...props} ref={ref} className={withClass(buttonGroup().separator, className)} />;
});
