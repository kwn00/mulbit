"use client";

import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { createContext, forwardRef, type ReactNode, useContext } from "react";
import { accordion, type AccordionSlot, type AccordionVariants } from "../../generated/recipes/accordion.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { ChevronDownIcon } from "../../icons.tsx";
import { cx, withClass } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";

interface Shared {
  classes: Record<AccordionSlot, string>;
  glass: boolean;
}

const SharedContext = createContext<Shared>({ classes: accordion(), glass: false });

export interface AccordionRootProps extends Omit<BaseAccordion.Root.Props<string>, "onValueChange">, AccordionVariants {
  /**
   * `plain` has a line between the items, `separated` makes each a tile of its own, and `glass` a pane,
   * for an accordion that lies on a photo and not in the content of a page.
   * @default "plain"
   */
  variant?: AccordionVariants["variant"];
  /** Called with the values of all items that are open now. */
  onValueChange?: ((value: string[], details: BaseAccordion.Root.ChangeEventDetails) => void) | undefined;
}

export const AccordionRoot = forwardRef<HTMLDivElement, AccordionRootProps>(function AccordionRoot(
  { className, ...props },
  ref,
) {
  const [variants, rest] = accordion.split(props);
  const classes = accordion(variants);
  return (
    <SharedContext.Provider value={{ classes, glass: variants.variant === "glass" }}>
      <BaseAccordion.Root {...rest} ref={ref} className={withClass(classes.root, className)} />
    </SharedContext.Provider>
  );
});

export interface AccordionItemProps extends Omit<BaseAccordion.Item.Props, "disabled"> {
  /** It can neither be opened nor closed. */
  disabled?: boolean | undefined;
  /** Its name in the `value` of the accordion. */
  value?: string | undefined;
}

export const AccordionItem = forwardRef<HTMLDivElement, AccordionItemProps>(function AccordionItem(
  { className, ...props },
  ref,
) {
  const { classes, glass } = useContext(SharedContext);
  const pane = useGlass({ material: "thick", elevation: "bar", disabled: !glass });
  return (
    <BaseAccordion.Item
      {...(props as BaseAccordion.Item.Props)}
      ref={useMergedRefs<HTMLDivElement>(ref, pane.ref)}
      className={withClass(cx(pane.className, classes.item), className)}
    />
  );
});

export interface AccordionTriggerProps extends BaseAccordion.Trigger.Props {
  /** The title: what one finds inside. */
  children?: ReactNode;
  /** A second line that stays readable while the item is closed. */
  description?: ReactNode;
  prefixIcon?: ReactNode;
  /** Which heading the title is on the page, from 1 to 6. @default 3 */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
}

export const AccordionTrigger = forwardRef<HTMLElement, AccordionTriggerProps>(function AccordionTrigger(
  { description, prefixIcon, headingLevel = 3, className, children, ...props },
  ref,
) {
  const { classes } = useContext(SharedContext);
  const Heading = `h${headingLevel}` as const;
  return (
    <BaseAccordion.Header render={<Heading />} className={classes.header}>
      <BaseAccordion.Trigger {...props} ref={ref} className={withClass(classes.trigger, className)}>
        {prefixIcon && (
          <span className={classes.prefixIcon} aria-hidden>
            {prefixIcon}
          </span>
        )}
        <span className={classes.text}>
          <span className={classes.title}>{children}</span>{" "}
          {description && <span className={classes.description}>{description}</span>}
        </span>
        <span className={classes.chevron} aria-hidden>
          <ChevronDownIcon />
        </span>
      </BaseAccordion.Trigger>
    </BaseAccordion.Header>
  );
});

export interface AccordionContentProps extends BaseAccordion.Panel.Props {}

/** What the title promised. It has the paddings of its item already. */
export const AccordionContent = forwardRef<HTMLDivElement, AccordionContentProps>(function AccordionContent(
  { className, children, ...props },
  ref,
) {
  const { classes } = useContext(SharedContext);
  return (
    <BaseAccordion.Panel {...props} ref={ref} className={withClass(classes.panel, className)}>
      <div className={classes.content}>{children}</div>
    </BaseAccordion.Panel>
  );
});
