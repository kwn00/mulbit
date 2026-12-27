"use client";

import { useRender } from "@base-ui/react/use-render";
import { type ComponentPropsWithoutRef, type CSSProperties, forwardRef, type ReactNode } from "react";
import { card, type CardVariants } from "../../generated/recipes/card.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { cx } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import type { RenderProps } from "../../utils/types.ts";

/** The parts look the same in every card. What differs comes to them through custom properties. */
const classes = card();

export interface CardProps extends RenderProps<"div">, Omit<CardVariants, "mediaInset"> {
  /** `solid` for content, which most cards are. `glass` for the few that lie over a picture. @default "solid" */
  variant?: CardVariants["variant"];
  /** The room around the content: none, 20px or 24px. @default "medium" */
  padding?: CardVariants["padding"];
}

/**
 * One thing with what is said about it and done with it. As a link or a button it is pressed as a whole:
 * `<Card render={<a href="/trips/1" />}>`. With `onClick` alone it is a button. Put nothing else to press
 * into such a card.
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(function Card({ render, className, ...props }, ref) {
  const [variants, rest] = card.split(props);
  // It holds text in more than one colour, so it is as thick as a menu.
  const pane = useGlass({ material: "thick", elevation: "bar", disabled: variants.variant !== "glass" });
  return useRender({
    defaultTagName: rest.onClick ? "button" : "div",
    render,
    ref: useMergedRefs<HTMLElement>(ref, pane.ref),
    props: { ...rest, className: cx(pane.className, card(variants).root, className) },
  });
});

export interface CardHeaderProps extends Omit<ComponentPropsWithoutRef<"div">, "title"> {
  title?: ReactNode;
  description?: ReactNode;
  /** At the end of the title's line: a badge, a time, or a small button. */
  trailing?: ReactNode;
  /** The place of the title among the headings of the page. @default 3 */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
}

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(function CardHeader(
  { title, description, trailing, headingLevel = 3, className, children, ...props },
  ref,
) {
  const Heading = `h${headingLevel}` as const;
  return (
    <div {...props} ref={ref} className={cx(classes.header, className)}>
      <div className={classes.heading}>
        {title && <Heading className={classes.title}>{title}</Heading>}
        {description && <p className={classes.description}>{description}</p>}
        {children}
      </div>
      {trailing && <div className={classes.trailing}>{trailing}</div>}
    </div>
  );
});

export interface CardBodyProps extends ComponentPropsWithoutRef<"div"> {}
export const CardBody = forwardRef<HTMLDivElement, CardBodyProps>(function CardBody({ className, ...props }, ref) {
  return <div {...props} ref={ref} className={cx(classes.body, className)} />;
});

export interface CardFooterProps extends ComponentPropsWithoutRef<"div"> {}
/** What can be done, or who and when. In a row of cards the footers line up. */
export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(function CardFooter({ className, ...props }, ref) {
  return <div {...props} ref={ref} className={cx(classes.footer, className)} />;
});

export interface CardMediaProps extends ComponentPropsWithoutRef<"div"> {
  /** Width by height, such as `16 / 9`: keeps the place until the picture is there. */
  ratio?: number | undefined;
  /** Leaves 8px around the picture. Its corners then run along with the card's. */
  inset?: boolean | undefined;
}

/**
 * A picture or a film, given as a child: `<CardMedia ratio={16 / 9}><img src="…" alt="…" /></CardMedia>`.
 * It fills the card from edge to edge, first or last or in between.
 */
export const CardMedia = forwardRef<HTMLDivElement, CardMediaProps>(function CardMedia(
  { ratio, inset, className, style, ...props },
  ref,
) {
  return (
    <div
      {...props}
      ref={ref}
      className={cx(inset ? card({ mediaInset: true }).media : classes.media, className)}
      style={ratio ? ({ "--mulbit-card-media-ratio": ratio, ...style } as CSSProperties) : style}
    />
  );
});
