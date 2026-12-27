"use client";

import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { resultSection, type ResultSectionVariants } from "../../generated/recipes/result-section.ts";
import { cx } from "../../utils/class-name.ts";

export interface ResultSectionProps extends Omit<ComponentPropsWithoutRef<"div">, "title" | "children">, ResultSectionVariants {
  /** `large` for a whole page, `medium` inside a card, a sheet or a list. @default "large" */
  size?: ResultSectionVariants["size"];
  /** A picture or an icon. It is decoration: what it says has to be in the title too. */
  asset?: ReactNode;
  /** What happened, or what is missing. */
  title?: ReactNode;
  /** Why, and what to do next. */
  description?: ReactNode;
  /** The next step: `<ActionButton>`. */
  primaryAction?: ReactNode;
  /** Another way on: `<ActionButton variant="ghost">`. */
  secondaryAction?: ReactNode;
  /** Which heading the title is on the page, from 1 to 6. @default 2 */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
}

/**
 * Stands where the content of a page or an area would be. When a failure takes the place of something that
 * was loading, give it `role="alert"`, so that it is read out. For anything else put `role="status"` on an
 * element around it that is there while it loads: a status that comes together with its text is often not read.
 */
export const ResultSection = forwardRef<HTMLDivElement, ResultSectionProps>(function ResultSection(
  { asset, title, description, primaryAction, secondaryAction, headingLevel = 2, className, ...props },
  ref,
) {
  const [variants, rest] = resultSection.split(props);
  const classes = resultSection(variants);
  const Heading = `h${headingLevel}` as const;
  return (
    <div {...rest} ref={ref} className={cx(classes.root, className)}>
      {asset && (
        <div className={classes.asset} aria-hidden>
          {asset}
        </div>
      )}
      {(title || description) && (
        <div className={classes.text}>
          {title && <Heading className={classes.title}>{title}</Heading>}
          {description && <p className={classes.description}>{description}</p>}
        </div>
      )}
      {(primaryAction || secondaryAction) && (
        <div className={classes.actions}>
          {primaryAction}
          {secondaryAction}
        </div>
      )}
    </div>
  );
});
