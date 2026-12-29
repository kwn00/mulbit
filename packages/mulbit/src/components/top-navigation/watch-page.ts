import { sizes } from "../../glass/together.ts";
import { scrollerOf } from "../scroll-edge/watch-scroll.ts";

const positionOf = (node: Element) => getComputedStyle(node).position;

/** Whether the page itself scrolls under the bar. A layer over the page, such as a dialog, has bars of its own. */
function isOverPage(bar: HTMLElement): boolean {
  if (!bar.offsetWidth || !/sticky|fixed/.test(positionOf(bar)) || scrollerOf(bar)) return false;
  for (let at = bar.parentElement; at; at = at.parentElement) if (positionOf(at) === "fixed") return false;
  return true;
}

/**
 * Keeps `data-over-page` on a bar while the page itself scrolls under it. What the keyboard goes to then comes to a
 * stop below the bar. CSS cannot ask for that, nor whether the page shows the bar. Returns a function that ends it.
 */
export function watchPage(bar: HTMLElement): (() => void) | undefined {
  if (typeof ResizeObserver === "undefined") return;
  const tell = (over: boolean) => void bar.toggleAttribute("data-over-page", over);
  const stop = sizes.observe(bar, () => {
    const over = isOverPage(bar);
    return () => tell(over);
  });
  return () => {
    stop();
    // React also hides what it means to show again later, such as behind a `Suspense`.
    tell(false);
  };
}
