"use client";

import { useRender } from "@base-ui/react/use-render";
import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { topNavigation, type TopNavigationVariants } from "../../generated/recipes/top-navigation.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { ArrowLeftIcon } from "../../icons.tsx";
import { useLabels } from "../../labels.tsx";
import { buttonProps } from "../../utils/button-props.ts";
import { cx } from "../../utils/class-name.ts";
import type { RenderProps } from "../../utils/types.ts";
import { warnOnce } from "../../utils/warn.ts";
import { ScrollEdge } from "../scroll-edge/scroll-edge.tsx";

export interface TopNavigationRootProps
  extends Omit<ComponentPropsWithoutRef<"header">, "title">,
    Omit<TopNavigationVariants, "withSubtitle"> {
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
  const classes = topNavigation({ ...variants, withSubtitle: filled(subtitle) });
  const Heading = `h${headingLevel}` as const;
  return (
    <header data-mulbit-together="" {...rest} ref={ref} className={cx(classes.root, className)}>
      {scrollEdge && <ScrollEdge variant={scrollEdge === "hard" ? "hard" : "soft"} />}
      {filled(leading) && <Capsule className={classes.leading}>{leading}</Capsule>}
      {(filled(title) || filled(subtitle) || filled(children)) && (
        <div className={classes.heading}>
          {filled(title) && <Heading className={classes.title}>{title}</Heading>}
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
