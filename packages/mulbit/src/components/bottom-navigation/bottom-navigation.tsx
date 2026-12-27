"use client";

import { useRender } from "@base-ui/react/use-render";
import { type ComponentPropsWithoutRef, createContext, forwardRef, type ReactNode, useContext, useState } from "react";
import {
  bottomNavigation,
  type BottomNavigationSlot,
  type BottomNavigationVariants,
} from "../../generated/recipes/bottom-navigation.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { buttonProps } from "../../utils/button-props.ts";
import { cx } from "../../utils/class-name.ts";
import type { RenderProps } from "../../utils/types.ts";
import { warnOnce } from "../../utils/warn.ts";
import { useHeldLens } from "../../utils/use-held-lens.ts";
import { useTravellingMark } from "../../utils/use-travelling-mark.ts";

interface Dock {
  classes: Record<BottomNavigationSlot, string>;
  value: string | null;
  choose(value: string, event: Event): void;
}
const DockContext = createContext<Dock>({ classes: bottomNavigation(), value: null, choose() {} });

export interface BottomNavigationRootProps
  extends Omit<ComponentPropsWithoutRef<"nav">, "defaultValue">,
    BottomNavigationVariants {
  /** The item of the page that is shown. `null` when the page belongs to none of them. */
  value?: string | null | undefined;
  /** The item that is chosen at first. */
  defaultValue?: string | undefined;
  /** Called when another item is pressed. A press on the chosen one reaches only its own `onClick`. */
  onValueChange?: ((value: string, details: { event: Event }) => void) | undefined;
  /** Beside the dock, such as a `<BottomNavigation.IconButton>` for the search. */
  trailing?: ReactNode;
}

/**
 * Three to five items, the roots of an app. Give it an `aria-label` that tells what it moves between.
 * The page needs room at its end: `padding-bottom: calc(12px + max(12px, env(safe-area-inset-bottom)) + var(--mulbit-dock-space, 0px))`.
 */
export const BottomNavigationRoot = forwardRef<HTMLElement, BottomNavigationRootProps>(function BottomNavigationRoot(
  { value, defaultValue = null, onValueChange, trailing, className, children, ...props },
  ref,
) {
  const [variants, rest] = bottomNavigation.split(props);
  const classes = bottomNavigation(variants);
  const pane = useGlass({ material: "regular", elevation: "bar" });
  const lens = useHeldLens();
  const mark = useTravellingMark({ chosen: "[aria-current=page]", items: "[data-dock-item]" });
  const [own, setOwn] = useState<string | null>(defaultValue);
  const current = value === undefined ? own : value;
  const choose = (next: string, event: Event) => {
    if (next === current) return;
    if (value === undefined) setOwn(next);
    onValueChange?.(next, { event });
  };
  return (
    <DockContext.Provider value={{ classes, value: current, choose }}>
      <nav {...rest} ref={ref} className={cx(classes.root, className)}>
        <div ref={mark} className={classes.dock} data-marked="">
          <span ref={pane.ref} className={cx(pane.className, classes.pane)} aria-hidden />
          <span className={classes.indicator} aria-hidden />
          {children}
          <span ref={lens.ref} className={cx(lens.className, classes.lens)} aria-hidden />
        </div>
        {trailing}
      </nav>
    </DockContext.Provider>
  );
});

export interface BottomNavigationItemProps extends Omit<RenderProps<"button">, "value"> {
  value: string;
  icon: ReactNode;
  /** Takes the place of `icon` while the item is chosen, such as its filled version. */
  activeIcon?: ReactNode;
  /** On the corner of the icon, such as `<NotificationBadge count={3} />`. */
  badge?: ReactNode;
  /** The label: one short word. */
  children: ReactNode;
}

/** A button, or a link with `render={<a href="/home" />}`. */
export const BottomNavigationItem = forwardRef<HTMLButtonElement, BottomNavigationItemProps>(function BottomNavigationItem(
  { value, icon, activeIcon, badge, render, className, children, onClick, ...props },
  ref,
) {
  const { classes, value: current, choose } = useContext(DockContext);
  const chosen = current === value;
  return useRender({
    defaultTagName: "button",
    render,
    ref,
    props: {
      ...buttonProps(
        {
          ...props,
          onClick(event) {
            onClick?.(event);
            // A link that is opened in another tab leaves this one where it is.
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            choose(value, event.nativeEvent);
          },
        },
        { render },
      ),
      "aria-current": chosen ? "page" : undefined,
      "data-dock-item": "",
      className: cx(classes.item, className),
      children: (
        <>
          <span className={classes.icon}>
            <span className={classes.glyph} data-off={activeIcon && chosen ? "" : undefined} aria-hidden>
              {icon}
            </span>
            {activeIcon && (
              <span className={classes.glyph} data-off={chosen ? undefined : ""} aria-hidden>
                {activeIcon}
              </span>
            )}
          </span>
          <span className={classes.label}>{children}</span>
          {badge && <> {<span className={classes.badge}>{badge}</span>}</>}
        </>
      ),
    },
  });
});

export interface BottomNavigationIconButtonProps extends Omit<RenderProps<"button">, "children"> {
  icon: ReactNode;
  "aria-label"?: string | undefined;
}

/** A round button of its own glass, as high as the dock, for `trailing`. It needs an `aria-label`. */
export const BottomNavigationIconButton = forwardRef<HTMLButtonElement, BottomNavigationIconButtonProps>(
  function BottomNavigationIconButton({ icon, render, className, ...props }, ref) {
    const { classes } = useContext(DockContext);
    const pane = useGlass({ material: "regular", elevation: "bar", interactive: true, disabled: props.disabled });
    if (!props["aria-label"] && !props["aria-labelledby"]) {
      warnOnce("BottomNavigation.IconButton: a button with only an icon needs an `aria-label`.");
    }
    return useRender({
      defaultTagName: "button",
      render,
      ref: [ref, pane.ref],
      props: {
        ...buttonProps(props, { render }),
        className: cx(pane.className, classes.iconButton, className),
        children: (
          <span className={classes.glyph} aria-hidden>
            {icon}
          </span>
        ),
      },
    });
  },
);
