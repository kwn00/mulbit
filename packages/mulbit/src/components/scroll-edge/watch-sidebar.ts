import { sizes } from "../../glass/together.ts";

/** Whether something between the bar and the page ends beside the sidebar and scrolls: the edge would only make it wider. */
function endsBefore(bar: HTMLElement, page: Element, edgeOf: (node: Element) => number): boolean {
  for (let at = bar.parentElement; at && at !== page; at = at.parentElement) {
    if (getComputedStyle(at).overflowX !== "visible" && Math.abs(edgeOf(at) - edgeOf(page)) >= 1) return true;
  }
  return false;
}

/**
 * Says of the edge, with `data-beside`, at which of its ends its bar begins right where a sidebar ends: `start`, `end`
 * or both. Then it goes on beneath the glass of that, or what passes would be seen as it is in the gap between the two.
 * No other bar has an edge that is wider than itself: it would cover the column beside it, or make the page wider.
 * Returns a function that ends it.
 */
export function watchSidebar(node: HTMLElement): (() => void) | undefined {
  const bar = node.parentElement;
  const pages: Element[] = [];
  for (let page = bar?.closest("[data-sidebar]"); page; page = page.parentElement?.closest("[data-sidebar]")) pages.push(page);
  if (!bar || !pages.length || typeof ResizeObserver === "undefined") return;
  const look = () => {
    const beside = pages.flatMap((page) => {
      const side = page.getAttribute("data-sidebar")!;
      const style = getComputedStyle(page);
      const at = (side === "end") === (style.direction === "rtl") ? "left" : "right";
      const edgeOf = (each: Element) => each.getBoundingClientRect()[at];
      const space = Number.parseFloat(style.getPropertyValue("--mulbit-sidebar-space"));
      // While it is closed there is nothing to be beside, and every bar as wide as the page would be.
      return space > 0 && Math.abs(Math.abs(edgeOf(bar) - edgeOf(page)) - space) < 1 && !endsBefore(bar, page, edgeOf) ? side : [];
    });
    return () => void (beside.length ? node.setAttribute("data-beside", beside.join(" ")) : node.removeAttribute("data-beside"));
  };
  const stops = [bar, ...pages].map((each) => sizes.observe(each, look));
  return () => stops.forEach((stop) => stop());
}
