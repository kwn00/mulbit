"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";

/** The recipe hides what the server has drawn at the same width. */
const NARROW = "(max-width: 767.98px)";

/**
 * Whether there is no room for a sidebar beside the page. `undefined` on the server and until the page has been
 * taken over. `before` is called when that is about to change, while everything is still in its place.
 */
export function useNarrow(before: () => void): boolean | undefined {
  const latest = useRef(before);
  useEffect(() => void (latest.current = before));
  const subscribe = useCallback((tell: () => void) => {
    const list = window.matchMedia(NARROW);
    const changed = () => {
      latest.current();
      tell();
    };
    list.addEventListener("change", changed);
    return () => list.removeEventListener("change", changed);
  }, []);
  return useSyncExternalStore<boolean | undefined>(
    subscribe,
    () => window.matchMedia(NARROW).matches,
    () => undefined,
  );
}
