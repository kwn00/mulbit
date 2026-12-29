"use client";

import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentPropsWithoutRef,
  createContext,
  type ForwardedRef,
  forwardRef,
  type MouseEvent,
  type ReactNode,
  useContext,
} from "react";
import { list, type ListSlot, type ListVariants } from "../../generated/recipes/list.ts";
import { cx } from "../../utils/class-name.ts";
import type { RenderProps } from "../../utils/types.ts";

const Classes = createContext<Record<ListSlot, string>>(list());

export interface ListProps extends ComponentPropsWithoutRef<"ul">, ListVariants {
  /**
   * `plain` lies on the page or in a pane as it is. `inset` is a group of its own, on a rounded sheet with
   * lines between the rows.
   * @default "plain"
   */
  variant?: ListVariants["variant"];
  /**
   * For a `plain` list in a pane with paddings of its own, such as a sheet or a card: the text lines up with
   * what is above it, and the light under a pressed row reaches 12px into the paddings.
   * @default false
   */
  bleed?: ListVariants["bleed"];
}

/** Rows of the same kind. Its rows are `ListItem`s. */
export const List = forwardRef<HTMLUListElement, ListProps>(function List({ className, ...props }, ref) {
  const [variants, rest] = list.split(props);
  const classes = list(variants);
  return (
    <Classes.Provider value={classes}>
      {/* Safari takes a list without bullets for no list, unless it is told. */}
      <ul role="list" {...rest} ref={ref} className={cx(classes.root, className)} />
    </Classes.Provider>
  );
});

export interface ListHeaderProps extends ComponentPropsWithoutRef<"div"> {
  /** Makes the text a heading of this level. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
  /** At the end of the line, such as a link to all of them. */
  suffix?: ReactNode;
  /** Together with the `bleed` of the list. @default false */
  bleed?: ListVariants["bleed"];
}

/**
 * The name of a list, above it and in line with its rows. Its `id` goes to the text, so that a list with
 * `aria-labelledby` is called by it and not by what is in `suffix` too.
 */
export const ListHeader = forwardRef<HTMLDivElement, ListHeaderProps>(function ListHeader(
  { headingLevel, suffix, bleed, id, className, children, ...props },
  ref,
) {
  const inList = useContext(Classes);
  const classes = bleed ? list({ bleed }) : inList;
  const Title = headingLevel ? (`h${headingLevel}` as const) : "div";
  return (
    <div {...props} ref={ref} className={cx(classes.header, className)}>
      <Title id={id} className={classes.headerTitle}>
        {children}
      </Title>
      {suffix && <div className={classes.headerSuffix}>{suffix}</div>}
    </div>
  );
});

export interface ListItemProps
  extends Omit<RenderProps<"li">, "title" | "prefix" | "children" | "onClick">,
    Pick<ComponentPropsWithoutRef<"a">, "href" | "target" | "rel"> {
  title: ReactNode;
  description?: ReactNode;
  /** Before the text: an icon, which becomes 24px, or an avatar. */
  prefix?: ReactNode;
  /**
   * At the end of the row: a value, an icon, or a control. A control works on its own; a press on anything
   * else there is one on the row.
   */
  suffix?: ReactNode;
  /** Makes the row a button. */
  onClick?: ((event: MouseEvent<HTMLElement>) => void) | undefined;
  /** Makes the row a link. */
  href?: string | undefined;
  /** Cannot be pressed, for now. A control in the row has a `disabled` of its own. */
  disabled?: boolean | undefined;
  /** The row whose content is on show, such as the open conversation. */
  selected?: boolean | undefined;
  /**
   * What is pressed when it is neither a plain button nor a plain link: `<Link href="/" />` of a router, or
   * `<label htmlFor="wifi" />` for a row that works the switch in its `suffix`.
   */
  render?: RenderProps<"li">["render"];
}

/**
 * A row. `className`, `style` and `hidden` go to the row, and everything else, `ref` too, to the button or link in
 * it if it has one.
 */
export const ListItem = forwardRef<HTMLElement, ListItemProps>(function ListItem(
  { title, description, prefix, suffix, onClick, href, target, rel, disabled = false, selected, render, className, style, hidden, ...props },
  ref,
) {
  const classes = useContext(Classes);
  const link = href !== undefined;
  const pressable = link || !!onClick || !!render;
  const content = useRender({
    defaultTagName: link ? "a" : pressable ? "button" : "div",
    render,
    ref: pressable ? ref : undefined,
    props: {
      // A link that leads nowhere for now cannot be reached and says so.
      ...(link ? { href: disabled ? undefined : href, target, rel, role: disabled ? "link" : undefined } : {}),
      ...(pressable && !link && !render ? { disabled } : {}),
      "aria-disabled": (pressable && disabled && (link || !!render)) || undefined,
      "aria-current": selected ? (link ? "page" : "true") : undefined,
      ...(pressable ? props : {}),
      "data-disabled": disabled ? "" : undefined,
      "data-selected": selected ? "" : undefined,
      className: classes.content,
      onClick: pressable
        ? (event: MouseEvent<HTMLElement>) => {
            if (disabled) return event.preventDefault();
            onClick?.(event);
          }
        : undefined,
      children: (
        <>
          <span className={classes.title}>{title}</span>{" "}
          {description && <span className={classes.description}>{description}</span>}
        </>
      ),
    } as Record<string, unknown>,
  });
  return (
    <li
      {...(pressable ? {} : props)}
      ref={pressable ? undefined : (ref as ForwardedRef<HTMLLIElement>)}
      className={cx(classes.item, className)}
      data-disabled={disabled ? "" : undefined}
      style={style}
      hidden={hidden}
    >
      {prefix && <div className={classes.prefix}>{prefix}</div>}
      <div className={classes.body}>
        {content}
        {suffix && <div className={classes.suffix}>{suffix}</div>}
      </div>
    </li>
  );
});
