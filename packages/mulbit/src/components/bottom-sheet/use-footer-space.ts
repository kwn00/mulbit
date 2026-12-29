"use client";

import { type RefCallback, useCallback } from "react";
import { bottomSheet } from "../../generated/recipes/bottom-sheet.ts";
import { useAttached } from "../../utils/refs.ts";

/** How much of the bottom of the screen they take, by the footers of all sheets that are open. The last one lies on top. */
const taken = new Map<HTMLElement, number>();
const SPACE = "--mulbit-sheet-space";
const part = (name: string) => `.${bottomSheet.className}__${name}`;

function attachFooter(footer: HTMLElement): (() => void) | undefined {
  const popup = footer.closest<HTMLElement>(part("popup"));
  const viewport = popup?.parentElement;
  if (!popup || !viewport || typeof ResizeObserver === "undefined") return;
  const { style } = footer.ownerDocument.documentElement;
  const tell = () => {
    const space = [...taken.values()].at(-1);
    const value = space ? `${space}px` : "";
    // It is asked in every frame in which a sheet changes its height, and mostly says the same.
    if (style.getPropertyValue(SPACE) !== value) style.setProperty(SPACE, value);
  };
  const pane = popup.querySelector(part("pane")) ?? popup;
  const look = () => {
    // On its way out it no longer counts, or what is said about it would come down only after it.
    if (popup.hasAttribute("data-open")) {
      // They move as one, so what lies between them is the same all the way. The gap below is that at the side, and
      // under that is the keyboard.
      const { bottom, left } = pane.getBoundingClientRect();
      const below = parseFloat(getComputedStyle(viewport).paddingBottom) || 0;
      taken.set(footer, Math.round(bottom - footer.getBoundingClientRect().top + left - popup.getBoundingClientRect().left + below));
    } else taken.delete(footer);
    tell();
  };
  const sizes = new ResizeObserver(look);
  // With heights to rest at the pane is cut too short for a moment when the keyboard comes, and the footer sticks out of
  // it, until the sheet has gone up.
  for (const node of [footer, viewport, pane]) sizes.observe(node);
  const states = new MutationObserver(look);
  states.observe(popup, { attributes: true, attributeFilter: ["data-open"] });
  look();
  return () => {
    sizes.disconnect();
    states.disconnect();
    taken.delete(footer);
    tell();
  };
}

/**
 * For the footer of a sheet: says in `--mulbit-sheet-space` how far up from the edge of the screen it reaches, so that a
 * snackbar can stay above its buttons. That goes by its labels, so CSS cannot know it.
 */
export function useFooterSpace(): RefCallback<HTMLElement> {
  return useAttached(useCallback(attachFooter, []));
}
