"use client";

import { type RefCallback, useCallback, useRef } from "react";

const FADE = 24;

/** Keeps how much of a row lies beyond either end, up to 24px, in `--mulbit-tabs-fade-left` and `-right`. */
export function useOverflowFade(): RefCallback<HTMLElement> {
  const off = useRef<() => void>(undefined);
  return useCallback((row: HTMLElement | null) => {
    off.current?.();
    off.current = undefined;
    if (!row || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const beyond = row.scrollWidth - row.clientWidth;
      // From right to left it scrolls from 0 down.
      const left = getComputedStyle(row).direction === "rtl" ? beyond + row.scrollLeft : row.scrollLeft;
      const set = (side: string, value: number) =>
        row.style.setProperty(`--mulbit-tabs-fade-${side}`, `${Math.min(FADE, Math.max(0, Math.round(value)))}px`);
      set("left", left);
      set("right", beyond - left);
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(row);
    for (const child of row.children) if (!child.hasAttribute("aria-hidden")) sizes.observe(child);
    row.addEventListener("scroll", measure, { passive: true });
    measure();
    off.current = () => {
      sizes.disconnect();
      row.removeEventListener("scroll", measure);
    };
  }, []);
}
