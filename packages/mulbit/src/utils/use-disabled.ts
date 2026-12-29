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

/** What a person can do in a list that was open already when its control was turned off. */
const CHOICES = new Set(["item-press", "chip-remove-press", "clear-press"]);
interface Change {
  reason: string;
  cancel(): void;
}
/** Tells of a change, but takes back one that a person makes in a list while the control is `off`. The list stays open. */
export const notWhile =
  <Next, Details extends Change>(off: boolean, tell: ((next: Next, details: Details) => void) | undefined) =>
  (next: Next, details: Details): void =>
    off && CHOICES.has(details.reason) ? details.cancel() : tell?.(next, details);

/**
 * Whether a control is disabled, by itself or by a `<fieldset disabled>` of the page around the element with this ref. The
 * browser turns off its own controls there, and tells nobody: neither those that are drawn as a `<span>`, nor what is
 * drawn otherwise while it is disabled. Without a fieldset it costs one look at what is around it. `exempt` is for what a
 * fieldset leaves alone, such as a link.
 *
 * We hear of it a moment after the page has done it. So an `<input>`, `<textarea>` or `<button>` gets only its own
 * `disabled`, and this for its looks (`data-disabled`). With the attribute from here it would still be off when the page
 * turns the fieldset on and calls `focus()`, and that does nothing then.
 */
export function useDisabled(own = false, exempt = false): [disabled: boolean, within: RefCallback<Element>] {
  const [off, setOff] = useState(false);
  const attach = useCallback(
    (node: Element) => {
      let set: Element | null | undefined = exempt ? null : node.closest("fieldset");
      if (!set) return setOff(false);
      const look = () => setOff(isTurnedOff(node));
      look();
      const changes = new MutationObserver(look);
      for (; set; set = above(set, "fieldset")) changes.observe(set, { attributeFilter: ["disabled"] });
      return () => changes.disconnect();
    },
    [exempt],
  );
  return [own || (off && !exempt), useAttached(attach)];
}
