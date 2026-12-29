"use client";

import { type RefObject, useCallback, useRef } from "react";
import { FOCUSABLE } from "./use-soft-edges.ts";

/** So near to the end of a box that scrolls the browser still scrolls to what gets the focus. That is the `scroll-padding` there, in px. */
const NEAR = 32;

/**
 * Where the focus goes in a dialog that opens. That is the first thing in it, but if one had to scroll to that, as to a
 * checkbox under a long text, it is the dialog itself: it opens at its beginning, and a screen reader says its title. The
 * same goes for a finger, or the software keyboard would come up at once.
 */
export function useFirstFocus(): { popup: RefObject<HTMLDivElement | null>; initialFocus: (by: string) => HTMLElement | true } {
  const popup = useRef<HTMLDivElement>(null);
  const initialFocus = useCallback((by: string) => {
    const node = popup.current;
    if (!node) return true;
    if (by === "touch") return node;
    const first = [...node.querySelectorAll<HTMLElement>(FOCUSABLE)].find((each) => each.getClientRects().length);
    for (let box = first?.parentElement; box && node.contains(box); box = box.parentElement) {
      if (box.scrollHeight > box.clientHeight && /auto|scroll/.test(getComputedStyle(box).overflowY) && first!.getBoundingClientRect().bottom > box.getBoundingClientRect().bottom - NEAR) return node;
    }
    return true;
  }, []);
  return { popup, initialFocus };
}
