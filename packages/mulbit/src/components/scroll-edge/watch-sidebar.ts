import { sizes } from "../../glass/together.ts";

/**
 * Says of the edge, with `data-beside`, that its bar begins right where a sidebar ends. Then it goes on beneath the
 * glass of that, or what passes would be seen as it is in the gap between the two. No other bar has an edge that is
 * wider than itself: it would cover the column beside it, or make the page wider. Returns a function that ends it.
 */
export function watchSidebar(node: HTMLElement): (() => void) | undefined {
  const bar = node.parentElement;
  const page = bar?.closest("[data-sidebar]");
  if (!bar || !page || typeof ResizeObserver === "undefined") return;
  const look = () => {
    const [own, all] = [bar.getBoundingClientRect(), page.getBoundingClientRect()];
    const style = getComputedStyle(page);
    const onLeft = (page.getAttribute("data-sidebar") === "end") === (style.direction === "rtl");
    const space = Number.parseFloat(style.getPropertyValue("--mulbit-sidebar-space"));
    // While it is closed there is nothing to be beside, and every bar as wide as the page would be.
    const beside = space > 0 && Math.abs((onLeft ? own.left - all.left : all.right - own.right) - space) < 1;
    return () => void node.toggleAttribute("data-beside", beside);
  };
  const stops = [bar, page].map((each) => sizes.observe(each, look));
  return () => stops.forEach((stop) => stop());
}
