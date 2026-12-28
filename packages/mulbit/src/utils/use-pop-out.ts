"use client";

import { type RefCallback, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { boxAtRest } from "../glass/at-rest.ts";
import { later } from "../glass/later.ts";
import { isGlass, MOVING, number, openerOf, px } from "./opener.ts";
import type { PopOutOptions } from "./pop-out.ts";

/** Nobody needs it before something is opened. */
const withPopOut = /* @__PURE__ */ later(() => import("./pop-out.ts"));

interface Placing {
  side: string;
  anchor: { width: number; height: number };
}
/** A `sideOffset` that puts a popup over what opened it, edge on edge, and not beside it. */
export const over = ({ side, anchor }: Placing): number => -(side === "top" || side === "bottom" ? anchor.height : anchor.width);
/** The same for what was opened by a pane of glass. From anything else it stays `distance` px away. */
export function overGlass(popup: HTMLElement | null, placing: Placing, distance: number): number {
  const opener = popup && openerOf(popup);
  return opener && isGlass(opener) ? over(placing) : distance;
}

/** What is nearer than this to what it was has not changed, in px. */
const STILL = 0.5;
/**
 * The box of an opener at rest, and the very same one until it moves. While glass is still swinging it is worked out
 * anew in every frame and is never quite the same number, by which a menu that has as little room on one side as on
 * the other would go from side to side. Which side that is hangs on the middle alone, and that is right from the first
 * frame, while the size can still be some px off in WebKit. In 128ths of a px nothing is lost when it is added up.
 */
function steadyBox(opener: Element): () => DOMRect {
  let held: number[] | undefined;
  return () => {
    const { left, top, width, height } = boxAtRest(opener);
    held = [left + width / 2, top + height / 2, width, height].map((now, i) => {
      const last = held?.[i];
      return last !== undefined && Math.abs(now - last) < STILL ? last : Math.round(now * 128) / 128;
    });
    const [x, y, wide, high] = held as [number, number, number, number];
    return new DOMRect(x - wide / 2, y - high / 2, wide, high);
  };
}

/**
 * What a popup is placed by: the box its opener has at rest. Glass swells under a finger and is still swinging back
 * when its menu opens, which would lie beside it then, and jump as soon as somebody looked again.
 */
export function useAnchor(): { anchor: { contextElement: Element; getBoundingClientRect: () => DOMRect } | undefined; anchorRef: RefCallback<HTMLElement> } {
  const [opener, setOpener] = useState<HTMLElement>();
  const off = useRef<() => void>(undefined);
  const anchorRef = useCallback((popup: HTMLElement | null) => {
    off.current?.();
    off.current = undefined;
    if (!popup) return;
    const look = () => setOpener(openerOf(popup));
    look();
    if (typeof MutationObserver === "undefined") return;
    // It says that it has opened it in the same moment, or a moment later. And another one can take it over.
    const turns = new MutationObserver(look);
    turns.observe(popup.getRootNode(), { subtree: true, attributes: true, attributeFilter: ["aria-controls"] });
    off.current = () => turns.disconnect();
  }, []);
  const anchor = useMemo(() => opener && { contextElement: opener, getBoundingClientRect: steadyBox(opener) }, [opener]);
  return { anchor, anchorRef };
}

/** On a popup that `useAnchored` has given a place. */
const ANCHORED = "data-anchored";

function attachAnchor(pane: HTMLElement): () => void {
  const place = () => {
    const opener = openerOf(pane);
    const host = pane.offsetParent as HTMLElement | null;
    if (!opener || !host) return;
    pane.setAttribute(ANCHORED, "");
    const style = getComputedStyle(host);
    const outer = host.getBoundingClientRect();
    const { left, right, top, bottom } = boxAtRest(opener);
    const { offsetWidth: width, offsetHeight: height } = pane;
    const middle = (left + right) / 2 - outer.left;
    // Level with the side of the opener that is nearer to the side of the screen.
    const x = middle < outer.width / 3 ? left - outer.left : middle > (outer.width * 2) / 3 ? right - outer.left - width : middle - width / 2;
    const lowest = outer.height - number(style.paddingBottom) - height;
    const down = top - outer.top;
    const y = down <= lowest ? down : bottom - outer.top - height;
    const within = (value: number, from: number, to: number) => Math.max(from, Math.min(value, to));
    pane.style.setProperty("--mulbit-anchored-x", px(within(x, number(style.paddingLeft), outer.width - number(style.paddingRight) - width)));
    pane.style.setProperty("--mulbit-anchored-y", px(within(y, number(style.paddingTop), lowest)));
  };
  const moved = () => {
    if (!pane.hasAttribute(MOVING) && !pane.hasAttribute("data-ending-style")) place();
  };
  // What opened it says so in the same moment, or a moment later.
  place();
  const soon = requestAnimationFrame(moved);
  const sizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(moved);
  sizes?.observe(pane);
  window.addEventListener("resize", moved);
  return () => {
    cancelAnimationFrame(soon);
    sizes?.disconnect();
    window.removeEventListener("resize", moved);
    pane.removeAttribute(ANCHORED);
  };
}

/**
 * Puts a popup that has no positioner over what opened it: level with its top, or with its bottom where there is
 * no room below. The recipe reads `--mulbit-anchored-x` and `-y` while `data-anchored` is there.
 */
export function useAnchored(on: boolean): RefCallback<HTMLElement> {
  const off = useRef<() => void>(undefined);
  return useCallback(
    (pane: HTMLElement | null) => {
      off.current?.();
      off.current = pane && on ? attachAnchor(pane) : undefined;
    },
    [on],
  );
}

/** `attachPopOut` as a ref for the popup. The first child of the popup is what comes into focus in it. */
export function usePopOut({ far = false }: PopOutOptions = {}): RefCallback<HTMLElement> {
  const off = useRef<() => void>(undefined);
  // The popup is drawn when it opens, and this long before.
  useEffect(() => void withPopOut.load(), []);
  return useCallback(
    (pane: HTMLElement | null) => {
      off.current?.();
      off.current = pane ? withPopOut(({ attachPopOut }) => attachPopOut(pane, { far })) : undefined;
    },
    [far],
  );
}
