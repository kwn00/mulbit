import { sizes } from "../../glass/together.ts";
import { scrollerOf } from "../scroll-edge/watch-scroll.ts";

const positionOf = (node: Element) => getComputedStyle(node).position;

/**
 * Whether the page itself scrolls under the bar. A layer over the page, such as a dialog, has bars of its own. A page that
 * snaps to its parts as it scrolls would snap to other places.
 */
function isOverPage(bar: HTMLElement): boolean {
  if (!bar.offsetWidth || !/sticky|fixed/.test(positionOf(bar)) || scrollerOf(bar)) return false;
  if ((getComputedStyle(bar.ownerDocument.documentElement).scrollSnapType || "none") !== "none") return false;
  for (let at = bar.parentElement; at; at = at.parentElement) if (positionOf(at) === "fixed") return false;
  return true;
}

/** Whether it goes along with the page. What sticks, or hangs over it like the menu of a button in the bar, need not get out of the way of the bar. */
function goesAlong(node: Element): boolean {
  for (let at: Element | null = node; at; at = at.parentElement) if (at.hasAttribute("data-base-ui-portal") || /sticky|fixed/.test(positionOf(at))) return false;
  return true;
}

/**
 * Keeps `data-over-page` on a bar while the page itself scrolls under it and the keyboard is on something that goes along
 * with the page. That then comes to a stop below the bar. Returns a function that ends it.
 */
export function watchPage(bar: HTMLElement): (() => void) | undefined {
  if (typeof ResizeObserver === "undefined") return;
  const page = bar.ownerDocument;
  let over = false;
  const tell = (now: boolean) => void bar.toggleAttribute("data-over-page", now);
  const goes = (node: EventTarget | null) => over && node instanceof Element && goesAlong(node);
  const isOn = (node: EventTarget | null) => goes(node) && (node as Element).matches(":focus-visible");
  // Browsers scroll to what gets the focus after they have told of it, but to an input in Chromium after they have told of what loses it.
  const look = ({ type, target, relatedTarget }: FocusEvent) => {
    if (type === "focus") tell(isOn(target));
    else if (!goes(relatedTarget)) tell(false);
  };
  for (const type of ["blur", "focus"] as const) page.addEventListener(type, look, true);
  const stop = sizes.observe(bar, () => {
    over = isOverPage(bar);
    const now = isOn(page.activeElement);
    return () => tell(now);
  });
  return () => {
    for (const type of ["blur", "focus"] as const) page.removeEventListener(type, look, true);
    stop();
    // React also hides what it means to show again later, such as behind a `Suspense`.
    tell(false);
  };
}
