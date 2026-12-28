"use client";

import { type RefCallback, useCallback } from "react";
import { useAttached } from "./refs.ts";

const FADE = 24;

/**
 * For the `softSides` style: keeps how much of a row lies beyond either end, up to 24px, in `--mulbit-fade-left`
 * and `-right`. `data-overflowing` says that something does. `fit` is called before that whenever there is another size,
 * and may change those of the items. It has to stay the same function.
 */
export function useOverflowFade(fit?: (row: HTMLElement, items: HTMLElement[]) => void): RefCallback<HTMLElement> {
  const attach = useCallback((row: HTMLElement) => {
    if (typeof ResizeObserver === "undefined") return;
    const itemsOf = () => {
      const found = (within: Element): HTMLElement[] => (Array.from(within.children) as HTMLElement[]).filter((child) => !child.hasAttribute("aria-hidden"));
      const items = found(row);
      // A component of the page may have put an element around all of them.
      return items.length === 1 && !items[0]!.matches("a,button,[role]") && found(items[0]!).length > 1 ? found(items[0]!) : items;
    };
    const measure = () => {
      const { direction, paddingLeft, paddingRight } = getComputedStyle(row);
      const items = itemsOf();
      const start = Math.min(...items.map((item) => item.offsetLeft));
      const end = Math.max(...items.map((item) => item.offsetLeft + item.offsetWidth));
      // Not by `scrollWidth`: a mark that is on its way back from an end is in it too.
      const beyond = items.length ? end - start + parseFloat(paddingLeft) + parseFloat(paddingRight) - row.clientWidth : 0;
      // From right to left it scrolls from 0 down.
      const left = direction === "rtl" ? beyond + row.scrollLeft : row.scrollLeft;
      // All of these are whole px, which together can be some 2px off. A box that is not drawn as one has no width.
      const overflows = beyond > 2 && row.clientWidth > 0;
      const set = (side: string, value: number) =>
        row.style.setProperty(`--mulbit-fade-${side}`, `${overflows ? Math.min(FADE, Math.max(0, Math.round(value))) : 0}px`);
      row.toggleAttribute("data-overflowing", overflows);
      set("left", left);
      set("right", beyond - left);
    };
    const fitted = () => {
      fit?.(row, itemsOf());
      measure();
    };
    const sizes = new ResizeObserver((entries) => {
      // Items that are changed while the row itself was not are an error to the browser in this moment.
      if (!fit || entries.some(({ target }) => target === row)) fitted();
      else requestAnimationFrame(fitted);
    });
    const watch = () => {
      sizes.observe(row);
      // And of what is around them, if anything is, which tells of an item that has come.
      const items = itemsOf();
      for (const item of new Set([...items, ...items.map((item) => item.parentElement!)])) sizes.observe(item);
    };
    watch();
    // One that comes or goes changes neither the size of the row nor that of the others.
    const changes = new MutationObserver(() => {
      watch();
      fitted();
    });
    changes.observe(row, { childList: true });
    row.addEventListener("scroll", measure, { passive: true });
    fitted();
    return () => {
      sizes.disconnect();
      changes.disconnect();
      row.removeEventListener("scroll", measure);
    };
  }, [fit]);
  return useAttached(attach);
}
