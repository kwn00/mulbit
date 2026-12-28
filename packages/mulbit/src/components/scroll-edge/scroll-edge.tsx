"use client";

import { type ComponentPropsWithoutRef, forwardRef, type RefObject, useEffect, useRef } from "react";
import { scrollEdge, type ScrollEdgeVariants } from "../../generated/recipes/scroll-edge.ts";
import { withLife } from "../../glass/later.ts";
import { wantsPlain } from "../../glass/support.ts";
import { cx } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { watchScroll } from "./watch-scroll.ts";
import { watchSidebar } from "./watch-sidebar.ts";

export interface ScrollEdgeProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /** The edge of the screen that the bar is at. @default "top" */
  side?: ScrollEdgeVariants["side"];
  /**
   * `soft` blurs and fades more and more towards the edge, and reaches a little over the bar. `hard` is one
   * even band with a line where the bar ends, for headers of columns and other small text on the bar.
   * @default "soft"
   */
  variant?: ScrollEdgeVariants["variant"];
  /** What scrolls under the bar, when the bar is not in it. @default the nearest element around it that scrolls */
  scroller?: RefObject<Element | null> | undefined;
}

/** As bright as this, a ground carries black letters as well as white ones, both just about. Glass turns later, as it helps. */
const EVEN = 0.47;
const SLACK = 0.02;

/**
 * Dissolves what scrolls beneath a bar, so that the bar stays readable without a background of its own. It goes
 * into the bar, which has a position and a `z-index`, and lies behind everything in it. It is there only while
 * something is beneath. It fades into `bg.layer-default`, or the colour you set as `--mulbit-scroll-edge` on it
 * or on anything around it. Dark content under a light bar is dimmed instead. The edge has `data-over-dark` then,
 * so that text that lies on the bar without glass can turn light: `:has(> [data-over-dark]) > .title`. Over bright
 * content, with `data-over-bright`, a bar in the dark theme is dimmed at rest as well.
 */
export const ScrollEdge = forwardRef<HTMLDivElement, ScrollEdgeProps>(function ScrollEdge(
  { side = "top", variant, scroller, className, ...props },
  ref,
) {
  const own = useRef<HTMLDivElement>(null);
  const classes = scrollEdge({ side, variant });
  useEffect(() => (own.current ? watchScroll(own.current, side, scroller?.current) : undefined), [side, scroller]);
  useEffect(() => (own.current ? watchSidebar(own.current) : undefined), []);
  useEffect(() => {
    const node = own.current;
    // What is in the bar does not count, and neither does what we lay under it.
    const bar = node?.parentElement;
    if (!node || !bar || variant === "hard") return;
    const stop = withLife(({ watchGround }, seen) =>
      watchGround(
        bar,
        ({ brightness, known, pending }) => {
          if (pending) return;
          const ground = !known ? "" : brightness < EVEN + (node.hasAttribute("data-over-dark") ? SLACK : -SLACK) ? "dark" : "bright";
          // Where nothing may shine through, it is a band of the page. The text on it stays as it is on the page.
          const plain = wantsPlain(node);
          for (const each of ["dark", "bright"]) {
            node.toggleAttribute(`data-over-${each}`, each === ground && !plain);
            node.toggleAttribute(`data-band-over-${each}`, each === ground && plain);
          }
        },
        bar,
        seen,
      ),
    );
    return () => {
      stop();
      for (const each of ["dark", "bright"]) for (const name of ["over", "band-over"]) node.removeAttribute(`data-${name}-${each}`);
    };
  }, [variant]);
  return (
    <div aria-hidden {...props} ref={useMergedRefs<HTMLDivElement>(ref, own)} className={cx(classes.root, className)}>
      <span className={classes.layer} />
      <span className={classes.layer} />
      <span className={classes.layer} />
      <span className={classes.veil} />
    </div>
  );
});
