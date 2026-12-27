"use client";

import { type RefCallback, useCallback, useRef } from "react";
import { isVeiled, openerOf } from "../../utils/opener.ts";

/**
 * Tab leads from a popover back to what opened it. Where the popover lies over that and it is out of sight,
 * the popover wears the ring of the focus for it: `data-opener-focused`.
 */
export function useOpenerFocus(): RefCallback<HTMLElement> {
  const off = useRef<() => void>(undefined);
  return useCallback((popup: HTMLElement | null) => {
    off.current?.();
    off.current = undefined;
    if (!popup) return;
    const page = popup.ownerDocument;
    const look = () => {
      const opener = openerOf(popup);
      const unseen = !!opener?.matches(":focus-visible") && isVeiled(opener);
      popup.toggleAttribute("data-opener-focused", unseen);
    };
    page.addEventListener("focusin", look);
    page.addEventListener("focusout", look);
    off.current = () => {
      page.removeEventListener("focusin", look);
      page.removeEventListener("focusout", look);
    };
  }, []);
}
