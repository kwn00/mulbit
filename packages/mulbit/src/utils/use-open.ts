"use client";

import { useEffect, useState } from "react";
import { detailsOf } from "./event-details.ts";

interface Given<Details> {
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean, details: Details) => void) | undefined;
}

/**
 * Whether the list of a control is open, for a page that keeps that itself and for one that does not. It closes when the
 * control is turned off, as nothing in it can be chosen any more, and the page hears of it.
 */
export function useOpen<Details extends { isCanceled: boolean }>({ open: given, defaultOpen = false, onOpenChange }: Given<Details>, disabled: boolean) {
  const [own, setOwn] = useState(defaultOpen);
  const open = given ?? own;
  const change = (next: boolean, details: Details) => {
    onOpenChange?.(next, details);
    if (!details.isCanceled) setOwn(next);
  };
  const stranded = open && disabled;
  useEffect(() => {
    if (stranded) change(false, detailsOf(new Event("base-ui")));
  }, [stranded]);
  return { open: open && !disabled, onOpenChange: change };
}
