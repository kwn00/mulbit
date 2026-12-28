"use client";

import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { createContext, type CSSProperties, forwardRef, type ReactNode, useContext } from "react";
import { tabs, type TabsSlot, type TabsVariants } from "../../generated/recipes/tabs.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { cx, withClass } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { splitTheme } from "../../utils/split-theme.ts";
import { useOverflowFade } from "../../utils/use-overflow-fade.ts";
import { LENS, ROOM, useTravellingMark } from "../../utils/use-travelling-mark.ts";

const Classes = createContext<Record<TabsSlot, string>>(tabs());

export interface TabsRootProps extends Omit<BaseTabs.Root.Props, "value" | "defaultValue" | "onValueChange" | "orientation"> {
  /** The tab that is open. */
  value?: string | undefined;
  /** The tab that is open at first. Give it unless you give `value`. */
  defaultValue?: string | undefined;
  onValueChange?: ((value: string, details: BaseTabs.Root.ChangeEventDetails) => void) | undefined;
}

export const TabsRoot = forwardRef<HTMLDivElement, TabsRootProps>(function TabsRoot({ className, ...props }, ref) {
  return <BaseTabs.Root {...props} ref={ref} className={withClass(tabs().root, className)} />;
});

export interface TabsListProps extends Omit<BaseTabs.List.Props, "className" | "style" | "render">, TabsVariants {
  className?: string | undefined;
  style?: CSSProperties | undefined;
  /**
   * The arrow keys open the tab they reach. Set it to `false` when a tab takes a while to load: Enter opens it then.
   * @default true
   */
  activateOnFocus?: boolean | undefined;
}

/** The row of tabs. It scrolls sideways when they do not fit, and keeps the open one in view. Give it an `aria-label`. */
export const TabsList = forwardRef<HTMLDivElement, TabsListProps>(function TabsList(
  { className, style, activateOnFocus = true, children, ...props },
  ref,
) {
  const [variants, own] = tabs.split(props);
  const [theme, rest] = splitTheme(own);
  const pill = variants.variant === "pill";
  const classes = tabs(variants);
  const pane = useGlass({ material: "regular", elevation: "bar", disabled: !pill });
  // The line is as wide as what is written on the tab, the pill as wide as the tab. Only the pill can be dragged.
  const mark = useTravellingMark({ chosen: pill ? "[data-active]" : "[data-active] > span", items: pill ? "[role=tab]" : undefined, reveal: true });
  return (
    <Classes.Provider value={classes}>
      {/* The lens lies over the list and not in it, where it would be cut off. */}
      <div {...theme} className={cx(classes.bar, className)} style={style} {...(pill ? { [ROOM]: "" } : {})}>
        {pill && <span ref={pane.ref} className={cx(pane.className, classes.pane)} data-mulbit-layer="" aria-hidden />}
        <BaseTabs.List
          // A sheet around it leaves a finger that drags the pill to the side alone.
          data-base-ui-swipe-ignore={pill ? "x" : undefined}
          {...rest}
          ref={useMergedRefs<HTMLDivElement>(ref, mark, useOverflowFade())}
          activateOnFocus={activateOnFocus}
          className={classes.list}
          data-marked=""
        >
          <span className={classes.indicator} aria-hidden />
          {children}
        </BaseTabs.List>
        {pill && <span className={classes.lens} {...{ [LENS]: "" }} aria-hidden />}
      </div>
    </Classes.Provider>
  );
});

export interface TabsTriggerProps extends Omit<BaseTabs.Tab.Props, "value"> {
  /** Ties it to the `Tabs.Content` of the same value. */
  value: string;
  icon?: ReactNode;
  /** After the label, such as `<NotificationBadge>`. */
  badge?: ReactNode;
}

export const TabsTrigger = forwardRef<HTMLButtonElement, TabsTriggerProps>(function TabsTrigger(
  { icon, badge, className, children, ...props },
  ref,
) {
  const classes = useContext(Classes);
  return (
    <BaseTabs.Tab {...props} ref={ref} className={withClass(classes.trigger, className)}>
      <span className={classes.inner}>
        {icon && (
          <span className={classes.icon} aria-hidden>
            {icon}
          </span>
        )}
        {children}
        {badge && <span className={classes.badge}>{badge}</span>}
      </span>
    </BaseTabs.Tab>
  );
});

export interface TabsContentProps extends Omit<BaseTabs.Panel.Props, "value"> {
  /** The value of the tab that shows it. */
  value: string;
}

/** What a tab shows. Only the open one is in the page, unless it is `keepMounted`. */
export const TabsContent = forwardRef<HTMLDivElement, TabsContentProps>(function TabsContent({ className, ...props }, ref) {
  return <BaseTabs.Panel {...props} ref={ref} className={withClass(tabs().content, className)} />;
});
