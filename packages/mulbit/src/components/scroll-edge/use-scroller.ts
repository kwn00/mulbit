"use client";

import { type RefObject, useEffect, useState } from "react";

/**
 * What the page has put into `scroller` by now, for an effect to depend on: React tells nobody when another element takes
 * the place of one, or when it comes later. It is asked after every render, and whenever something scrolls, as a part of
 * the page may have been drawn without the bar.
 */
export function useScroller(scroller: RefObject<Element | null> | undefined): Element | null {
  const [found, setFound] = useState<Element | null>(null);
  useEffect(() => setFound(scroller?.current ?? null));
  useEffect(() => {
    if (!scroller) return;
    const look = () => setFound(scroller.current);
    document.addEventListener("scroll", look, { capture: true, passive: true });
    return () => document.removeEventListener("scroll", look, { capture: true });
  }, [scroller]);
  return found;
}
