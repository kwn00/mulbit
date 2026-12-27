"use client";

import { type RefObject, useEffect, useLayoutEffect } from "react";

const useIsomorphicLayoutEffect = typeof document === "undefined" ? useEffect : useLayoutEffect;

/** Makes a textarea as high as its text in browsers that cannot do it with `field-sizing`. */
export function useAutoHeight(node: RefObject<HTMLTextAreaElement | null>, text: string, enabled: boolean): void {
  useIsomorphicLayoutEffect(() => {
    const area = node.current;
    if (!enabled || !area || typeof CSS === "undefined" || CSS.supports?.("field-sizing", "content")) return;
    let width = -1;
    const fit = () => {
      // The box keeps its height in the meantime, or the page would jump up when it is scrolled to its end.
      const box = area.parentElement!;
      box.style.minHeight = `${box.offsetHeight}px`;
      area.style.height = "0";
      area.style.height = `${area.scrollHeight}px`;
      box.style.minHeight = "";
      width = area.offsetWidth;
    };
    fit();
    if (typeof ResizeObserver === "undefined") return () => void (area.style.height = "");
    // Another width breaks the lines in other places.
    const sizes = new ResizeObserver(() => area.offsetWidth !== width && fit());
    sizes.observe(area);
    return () => {
      sizes.disconnect();
      area.style.height = "";
    };
  }, [node, text, enabled]);
}
