"use client";

import { type RefCallback, useCallback, useState } from "react";
import { useAttached } from "./refs.ts";

const above = (set: Element, selector: string) => set.parentElement?.closest(selector);

/** What stands in the first legend of a fieldset can be used all the same, as in HTML. */
function isTurnedOff(node: Element): boolean {
  const off = "fieldset[disabled]";
  for (let set: Element | null | undefined = node.closest(off); set; set = above(set, off)) {
    if (!set.querySelector(":scope > legend")?.contains(node)) return true;
  }
  return false;
}

/**
 * Whether a control is disabled, by itself or by a `<fieldset disabled>` of the page around the element with this ref. The
 * browser turns off its own controls there, and tells nobody: neither those that are drawn as a `<span>`, nor what is
 * drawn otherwise while it is disabled. Without a fieldset it costs one look at what is around it.
 */
export function useDisabled(own = false): [disabled: boolean, within: RefCallback<Element>] {
  const [off, setOff] = useState(false);
  const attach = useCallback((node: Element) => {
    const look = () => setOff(isTurnedOff(node));
    look();
    let set: Element | null | undefined = node.closest("fieldset");
    if (!set) return;
    const changes = new MutationObserver(look);
    for (; set; set = above(set, "fieldset")) changes.observe(set, { attributeFilter: ["disabled"] });
    return () => changes.disconnect();
  }, []);
  return [own || off, useAttached(attach)];
}
