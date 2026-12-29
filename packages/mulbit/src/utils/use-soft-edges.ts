"use client";

import { type RefCallback, useCallback, useRef } from "react";
import { childrenOf } from "./children.ts";

/** Over how many pixels the content dissolves. */
const EDGE = 24;
/** Less than this is no content that goes on, but the touch target of a last row. */
const LEAST = 4;
/** With this little to scroll to it can be such a target that goes further than the room there is for it while it scrolls. */
const DOUBT = 12;
/** What the Tab key goes to. */
export const FOCUSABLE = ':is(a[href],button,input,select,textarea,summary,[tabindex]):not(:disabled,[tabindex="-1"],[aria-hidden=true]),[role=radio]:not([data-disabled])';

/**
 * For the `softScroll` style: says how much there is to scroll to at either end, so that the content
 * dissolves only where it goes on. The edges grow with the scrolling itself, a pixel for a pixel.
 *
 * What overflows with nothing in it to focus can be focused itself, or the keyboard could not scroll it.
 */
export function useSoftEdges(): RefCallback<HTMLElement> {
  const off = useRef<() => void>(undefined);
  return useCallback((node: HTMLElement | null) => {
    off.current?.();
    off.current = undefined;
    if (!node || typeof ResizeObserver === "undefined") return;
    const given = node.hasAttribute("tabindex");
    const measure = () => {
      let rest = node.scrollHeight - node.clientHeight;
      if (rest > LEAST && rest <= DOUBT && node.hasAttribute("data-overflow")) {
        node.removeAttribute("data-overflow");
        rest = node.scrollHeight - node.clientHeight;
      }
      const overflows = rest > LEAST;
      node.toggleAttribute("data-overflow", overflows);
      if (!given) {
        if (overflows && !node.querySelector(FOCUSABLE)) node.tabIndex = 0;
        else node.removeAttribute("tabindex");
      }
      edges(rest);
    };
    const edges = (rest = node.scrollHeight - node.clientHeight) => {
      const at = (name: string, hidden: number) =>
        node.style.setProperty(`--mulbit-edge-${name}`, `${Math.max(0, Math.min(EDGE, Math.round(hidden)))}px`);
      at("start", node.scrollTop);
      at("end", rest - node.scrollTop);
    };
    const scrolled = () => edges();
    node.addEventListener("scroll", scrolled, { passive: true });
    const sizes = new ResizeObserver(measure);
    sizes.observe(node);
    for (const child of childrenOf(node)) sizes.observe(child);
    const children = new MutationObserver((records) => {
      for (const record of records) for (const added of record.addedNodes) if (added instanceof Element) sizes.observe(added);
      measure();
    });
    children.observe(node, { childList: true, characterData: true, subtree: true });
    measure();
    off.current = () => {
      node.removeEventListener("scroll", scrolled);
      sizes.disconnect();
      children.disconnect();
      if (!given) node.removeAttribute("tabindex");
    };
  }, []);
}
