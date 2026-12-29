import { sizes } from "../../glass/together.ts";
import { scrollerOf } from "../scroll-edge/watch-scroll.ts";

const positionOf = (node: Element) => getComputedStyle(node).position;

/** Whether the page itself scrolls under the bar. A layer over the page, such as a dialog, has bars of its own. */
function isOverPage(bar: HTMLElement): boolean {
  if (!bar.offsetWidth || !/sticky|fixed/.test(positionOf(bar)) || scrollerOf(bar)) return false;
  for (let at = bar.parentElement; at; at = at.parentElement) if (positionOf(at) === "fixed") return false;
  return true;
}

/** Whether it goes along with the page. What sticks, or hangs over it like the menu of a button in the bar, need not get out of the way of the bar. */
function goesAlong(node: Element): boolean {
  for (let at: Element | null = node; at; at = at.parentElement) {
    const { position, top, bottom } = getComputedStyle(at);
    // A column of a table that sticks to the side goes up and down with the page.
    if (position === "fixed" || (position === "sticky" && top + bottom !== "autoauto") || at.hasAttribute("data-base-ui-portal")) return false;
  }
  return true;
}

/** Whether one writes in it. The page scrolls to that with every letter, and to all else only when it gets the focus. */
const isWritten = (node: EventTarget | null) =>
  node instanceof Element && node.matches("input:not([type=checkbox],[type=radio],[type=range],[type=button],[type=submit],[type=reset],[type=file],[type=color],[type=image]),textarea,[contenteditable]");

/**
 * Keeps `data-over-page` on a bar while the page itself scrolls under it and the keyboard is on something that goes along
 * with the page. That then comes to a stop below the bar. Returns a function that ends it.
 */
export function watchPage(bar: HTMLElement): (() => void) | undefined {
  if (typeof ResizeObserver === "undefined") return;
  const page = bar.ownerDocument;
  let over = false;
  const tell = (now: boolean) => void bar.toggleAttribute("data-over-page", now);
  // A page that snaps to its parts as it scrolls would snap to other places. It may begin to at any time.
  const snaps = () => (getComputedStyle(page.documentElement).scrollSnapType || "none") !== "none";
  // What stays that far away by itself, such as a heading that a link leads to, needs no more.
  const isClear = (node: Element) => parseFloat(getComputedStyle(node).scrollMarginTop) >= (bar.offsetHeight || 1);
  const goes = (node: EventTarget | null) => over && node instanceof Element && !snaps() && !isClear(node) && goesAlong(node);
  const isOn = (node: EventTarget | null) => goes(node) && (node as Element).matches(":focus-visible");
  // Chromium scrolls to what gets the focus before it tells of that, and after it has told of what loses it. So there is
  // room from then on, and none any more if it turns out that the keyboard has not done it.
  const look = ({ type, target, relatedTarget }: FocusEvent) => {
    tell(type === "focus" ? isOn(target) : goes(relatedTarget));
    // The room has done its work once that is there. If it stayed, a heading with a margin of its own, to which a button or
    // a link leads, would come to a stop that much lower.
    if (type === "focus" && !isWritten(target)) requestAnimationFrame(() => requestAnimationFrame(() => page.activeElement === target && tell(false)));
  };
  for (const type of ["blur", "focus"] as const) page.addEventListener(type, look, true);
  const stop = sizes.observe(bar, () => {
    over = isOverPage(bar);
    const now = isWritten(page.activeElement) && isOn(page.activeElement);
    return () => tell(now);
  });
  return () => {
    for (const type of ["blur", "focus"] as const) page.removeEventListener(type, look, true);
    stop();
    // React also hides what it means to show again later, such as behind a `Suspense`.
    tell(false);
  };
}
