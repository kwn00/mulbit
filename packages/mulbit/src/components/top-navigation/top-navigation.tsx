"use client";

import { useRender } from "@base-ui/react/use-render";
import { type ComponentPropsWithoutRef, createContext, forwardRef, type ReactNode, useContext, useState } from "react";
import { topNavigation, type TopNavigationVariants } from "../../generated/recipes/top-navigation.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { ArrowLeftIcon } from "../../icons.tsx";
import { useLabels } from "../../labels.tsx";
import { buttonProps } from "../../utils/button-props.ts";
import { cx } from "../../utils/class-name.ts";
import { useAttached, useMergedRefs } from "../../utils/refs.ts";
import type { RenderProps } from "../../utils/types.ts";
import { useOverflowFade } from "../../utils/use-overflow-fade.ts";
import { LENS, ROOM, useTravellingMark } from "../../utils/use-travelling-mark.ts";
import { warnOnce } from "../../utils/warn.ts";
import { ScrollEdge } from "../scroll-edge/scroll-edge.tsx";
import { EDGE_TEXT } from "../scroll-edge/watch-scroll.ts";
import { watchPage } from "./watch-page.ts";

export interface TopNavigationRootProps
  extends Omit<ComponentPropsWithoutRef<"header">, "title">,
    Omit<TopNavigationVariants, "withSubtitle" | "bare"> {
  title?: ReactNode;
  /** A small line under the title. */
  subtitle?: ReactNode;
  /** @default 1 */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
  /**
   * How what passes beneath gives way to the title: `soft` dissolves it, `hard` puts an even band behind the
   * bar, with a line where it ends. `true` is `soft`, and `false` leaves it as it is.
   * @default true
   */
  scrollEdge?: boolean | "soft" | "hard" | undefined;
  /** Before the title, mostly a `<TopNavigation.BackButton>`. All of it shares one capsule of glass. */
  leading?: ReactNode;
  /** After the title: one to three `<TopNavigation.IconButton>`. All of it shares one capsule of glass. */
  trailing?: ReactNode;
}

function Capsule({ className, children }: { className: string; children: ReactNode }) {
  const pane = useGlass({ material: "thin", interactive: true });
  return (
    <div ref={pane.ref} className={cx(pane.className, className)}>
      {children}
    </div>
  );
}

const filled = (node: ReactNode) => node !== undefined && node !== null && node !== false;

/**
 * The top of a page. It stays there while the page scrolls under it, and the page fades out beneath the
 * title: into `bg.layer-default`, or the colour you set as `--mulbit-scroll-edge` on it or on anything around it.
 */
export const TopNavigationRoot = forwardRef<HTMLElement, TopNavigationRootProps>(function TopNavigationRoot(
  { title, subtitle, headingLevel = 1, scrollEdge = true, leading, trailing, className, children, ...props },
  ref,
) {
  const [variants, rest] = topNavigation.split(props);
  const heading = filled(title) || filled(subtitle) || filled(children);
  // In the middle the box is as wide as the longer of the two lines. At the start, or with tabs or a search in it, it may be
  // much wider than the title is.
  const fits = !filled(title) || (variants.align !== "start" && !filled(children));
  const classes = topNavigation({ ...variants, withSubtitle: filled(subtitle), bare: !heading });
  const Heading = `h${headingLevel}` as const;
  return (
    <header data-mulbit-together="" {...rest} ref={useMergedRefs<HTMLElement>(ref, useAttached(watchPage))} className={cx(classes.root, className)}>
      {scrollEdge && <ScrollEdge variant={scrollEdge === "hard" ? "hard" : "soft"} />}
      {filled(leading) && <Capsule className={classes.leading}>{leading}</Capsule>}
      {heading && (
        <div className={classes.heading} {...(fits ? { [EDGE_TEXT]: "" } : {})}>
          {filled(title) && <Heading className={classes.title}>{fits ? title : <span {...{ [EDGE_TEXT]: "" }}>{title}</span>}</Heading>}
          {filled(subtitle) && <p className={classes.subtitle}>{subtitle}</p>}
          {children}
        </div>
      )}
      {filled(trailing) && <Capsule className={classes.trailing}>{trailing}</Capsule>}
    </header>
  );
});

export interface TopNavigationIconButtonProps extends Omit<RenderProps<"button">, "children"> {
  icon: ReactNode;
  "aria-label"?: string | undefined;
}

const classes = topNavigation();

/** A button in one of the two capsules. It needs an `aria-label`. */
export const TopNavigationIconButton = forwardRef<HTMLButtonElement, TopNavigationIconButtonProps>(
  function TopNavigationIconButton({ icon, render, className, ...props }, ref) {
    if (!props["aria-label"] && !props["aria-labelledby"]) {
      warnOnce("TopNavigation.IconButton: a button with only an icon needs an `aria-label`.");
    }
    return useRender({
      defaultTagName: "button",
      render,
      ref,
      props: {
        ...buttonProps(props, { render }),
        className: cx(classes.button, className),
        children: (
          <span className={classes.icon} aria-hidden>
            {icon}
          </span>
        ),
      },
    });
  },
);

export interface TopNavigationBackButtonProps extends Omit<TopNavigationIconButtonProps, "icon"> {
  /** @default an arrow to the start of the line */
  icon?: ReactNode;
}

/** Goes back to the page before. Its name comes from the labels, and its arrow turns round from right to left. */
export const TopNavigationBackButton = forwardRef<HTMLButtonElement, TopNavigationBackButtonProps>(
  function TopNavigationBackButton({ icon, ...props }, ref) {
    const labels = useLabels();
    return (
      <TopNavigationIconButton
        aria-label={labels.back}
        {...props}
        ref={ref}
        icon={icon ?? <ArrowLeftIcon data-mirrored="" />}
      />
    );
  },
);

interface Choice {
  value: string | null;
  choose(value: string, event: Event): void;
}
const ChoiceContext = createContext<Choice>({ value: null, choose() {} });
const TAB = "data-top-tab";

export interface TopNavigationTabsProps extends Omit<ComponentPropsWithoutRef<"nav">, "defaultValue"> {
  /** The tab of the page that is shown. `null` when the page belongs to none of them. */
  value?: string | null | undefined;
  /** The tab that is chosen at first. */
  defaultValue?: string | undefined;
  /** Called when another tab is pressed, or the drop is put down on it. A press on the chosen one reaches only its own `onClick`. */
  onValueChange?: ((value: string, details: { event: Event }) => void) | undefined;
}

/**
 * The roots of an app or a site beside each other on one pane of glass, for a page that is wide enough. They take the
 * place of the title: put them into `<TopNavigation.Root>`, or into a bar of your own. A drop goes from one to the
 * other, and can be picked up and carried there. Give it an `aria-label` that tells what it moves between.
 */
export const TopNavigationTabs = forwardRef<HTMLElement, TopNavigationTabsProps>(function TopNavigationTabs(
  { value, defaultValue = null, onValueChange, className, children, ...props },
  ref,
) {
  if (!props["aria-label"] && !props["aria-labelledby"]) warnOnce("TopNavigation.Tabs: give it an `aria-label` that tells what it moves between.");
  const pane = useGlass({ material: "regular", elevation: "bar", interactive: true });
  const mark = useTravellingMark({ chosen: `[${TAB}][aria-current=page]`, items: `[${TAB}]`, reveal: true });
  const list = useMergedRefs<HTMLDivElement>(mark, useOverflowFade());
  const [own, setOwn] = useState<string | null>(defaultValue);
  const current = value === undefined ? own : value;
  const choose = (next: string, event: Event) => {
    if (next === current) return;
    if (value === undefined) setOwn(next);
    onValueChange?.(next, { event });
  };
  return (
    <ChoiceContext.Provider value={{ value: current, choose }}>
      {/* The lens lies over the list and not in it, where it would be cut off. */}
      <nav {...props} ref={ref} className={cx(classes.tabs, className)} {...{ [ROOM]: "" }}>
        <span ref={pane.ref} className={cx(pane.className, classes.tabsPane)} data-mulbit-layer="" aria-hidden />
        <div ref={list} className={classes.tabList} data-marked="">
          <span className={classes.tabMark} aria-hidden />
          {children}
        </div>
        <span className={classes.tabsLens} {...{ [LENS]: "" }} aria-hidden />
      </nav>
    </ChoiceContext.Provider>
  );
});

export interface TopNavigationTabProps extends Omit<RenderProps<"button">, "value"> {
  value: string;
  icon?: ReactNode;
  /** After the label, such as `<NotificationBadge>`. */
  badge?: ReactNode;
  /** The label: a word or two. */
  children: ReactNode;
}

/** A button, or a link with `render={<a href="/albums" />}`. */
export const TopNavigationTab = forwardRef<HTMLButtonElement, TopNavigationTabProps>(function TopNavigationTab(
  { value, icon, badge, render, className, children, onClick, ...props },
  ref,
) {
  const { value: current, choose } = useContext(ChoiceContext);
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
      "aria-current": current === value ? "page" : undefined,
      [TAB]: "",
      className: cx(classes.tab, className),
      children: (
        <span className={classes.tabInner}>
          {icon && (
            <span className={classes.tabIcon} aria-hidden>
              {icon}
            </span>
          )}
          {children}
          {badge && <> {<span className={classes.tabBadge}>{badge}</span>}</>}
        </span>
      ),
    },
  });
});
