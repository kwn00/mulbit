"use client";

import { type ComponentPropsWithoutRef, forwardRef, type RefObject, useEffect, useRef, useState } from "react";
import { scrollEdge, type ScrollEdgeVariants } from "../../generated/recipes/scroll-edge.ts";
import { withLife } from "../../glass/later.ts";
import { wantsPlain } from "../../glass/support.ts";
import { cx } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { useScroller } from "./use-scroller.ts";
import { EDGE_TEXT, watchScroll } from "./watch-scroll.ts";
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
  const from = useScroller(scroller);
  // The words on the bar, which may come later or change places.
  const [text, setText] = useState<Element | null>(null);
  useEffect(() => setText(own.current?.parentElement?.querySelector(`[${EDGE_TEXT}]`) ?? null));
  useEffect(() => (own.current ? watchScroll(own.current, side, scroller?.current) : undefined), [side, scroller, from]);
  useEffect(() => (own.current ? watchSidebar(own.current) : undefined), []);
  useEffect(() => {
    const node = own.current;
    // What is in the bar does not count, and neither does what we lay under it.
    const bar = node?.parentElement;
    if (!node || !bar || variant === "hard") return;
    const words = bar.querySelector(`[${EDGE_TEXT}]`) ?? bar;
    const stop = withLife(({ watchGround }, seen) => {
      /** Whether it is dark behind the words, and behind all of the bar. `null` where nobody can tell, and undefined until there is an answer. */
      const dark: Record<"words" | "bar", boolean | null | undefined> = { words: undefined, bar: undefined };
      let around: (() => void) | undefined;
      const say = () => {
        // At rest there is no shade, and it goes by the words alone, as a wide bar may lie over a picture that is dark only in
        // the middle. Later on the shade is only for what is dark from side to side. The fog carries dark words over anything.
        const isAtRest = !Number(node.style.getPropertyValue("--mulbit-scrolled"));
        // The answer for the bar comes in the next frame. Until then a page that has scrolled keeps the edge it has.
        if (dark.words && around && dark.bar === undefined && !isAtRest) return;
        const isShaded = dark.words && (dark.bar !== false || isAtRest);
        const ground = dark.words === null ? "" : isShaded ? "dark" : "bright";
        // Where nothing may shine through, it is a band of the page. The text on it stays as it is on the page.
        const plain = wantsPlain(node);
        for (const each of ["dark", "bright"]) {
          node.toggleAttribute(`data-over-${each}`, each === ground && !plain);
          node.toggleAttribute(`data-band-over-${each}`, each === ground && plain);
        }
      };
      const watch = (part: "words" | "bar") =>
        watchGround(
          part === "bar" ? bar : words,
          ({ brightness, known, pending }) => {
            if (pending) return;
            dark[part] = known ? brightness < EVEN + (dark[part] ? SLACK : -SLACK) : null;
            if (part === "words" && words !== bar) {
              if (dark.words) around ??= watch("bar");
              else if (around) {
                around();
                around = dark.bar = undefined;
              }
            }
            say();
          },
          bar,
          seen,
          part === "words" && words !== bar,
        );
      const stop = watch("words");
      return () => {
        stop();
        around?.();
      };
    });
    return stop;
  }, [variant, text]);
  // Not with other words, or what is known would be gone until there is a new answer.
  useEffect(() => {
    const node = own.current;
    return () => {
      for (const each of ["dark", "bright"]) for (const name of ["over", "band-over"]) node?.removeAttribute(`data-${name}-${each}`);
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
