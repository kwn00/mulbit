"use client";

import { type RefCallback, useCallback, useRef } from "react";

const FADE = 24;

/**
 * For the `softSides` style: keeps how much of a row lies beyond either end, up to 24px, in `--mulbit-fade-left`
 * and `-right`. `data-overflowing` says that something does.
 */
export function useOverflowFade(): RefCallback<HTMLElement> {
  const off = useRef<() => void>(undefined);
  return useCallback((row: HTMLElement | null) => {
    off.current?.();
    off.current = undefined;
    if (!row || typeof ResizeObserver === "undefined") return;
    const itemsOf = () => (Array.from(row.children) as HTMLElement[]).filter((child) => !child.hasAttribute("aria-hidden"));
    const measure = () => {
      const { direction, paddingLeft, paddingRight } = getComputedStyle(row);
      const items = itemsOf();
      const start = Math.min(...items.map((item) => item.offsetLeft));
      const end = Math.max(...items.map((item) => item.offsetLeft + item.offsetWidth));
      // Not by `scrollWidth`: a mark that is on its way back from an end is in it too.
      const beyond = items.length ? end - start + parseFloat(paddingLeft) + parseFloat(paddingRight) - row.clientWidth : 0;
      // From right to left it scrolls from 0 down.
      const left = direction === "rtl" ? beyond + row.scrollLeft : row.scrollLeft;
      const overflows = beyond > 1;
      const set = (side: string, value: number) =>
        row.style.setProperty(`--mulbit-fade-${side}`, `${overflows ? Math.min(FADE, Math.max(0, Math.round(value))) : 0}px`);
      row.toggleAttribute("data-overflowing", overflows);
      set("left", left);
      set("right", beyond - left);
    };
    const sizes = new ResizeObserver(measure);
    const watch = () => {
      sizes.observe(row);
      for (const item of itemsOf()) sizes.observe(item);
    };
    watch();
    // One that comes or goes changes neither the size of the row nor that of the others.
    const changes = new MutationObserver(() => {
      watch();
      measure();
    });
    changes.observe(row, { childList: true });
    row.addEventListener("scroll", measure, { passive: true });
    measure();
    off.current = () => {
      sizes.disconnect();
      changes.disconnect();
      row.removeEventListener("scroll", measure);
    };
  }, []);
}
