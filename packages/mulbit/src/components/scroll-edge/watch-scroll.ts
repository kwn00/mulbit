import { childrenOf } from "../../utils/children.ts";

/** On the words that lie on a bar without glass of their own: the edge goes by what is behind them. */
export const EDGE_TEXT = "data-edge-text";
/** Over how many pixels of scrolling the edge comes. */
const RANGE = 24;

/** The nearest element around it that scrolls. `null` is the page itself. */
export function scrollerOf(node: Element): Element | null {
  const { body, documentElement: html } = node.ownerDocument;
  for (let at = node.parentElement; at && at !== html; at = at.parentElement) {
    // What `<body>` says of itself counts for the page, unless `<html>` has said something too.
    if (/auto|scroll|overlay/.test(getComputedStyle(at).overflowY) && (at !== body || getComputedStyle(html).overflowY !== "visible")) return at;
  }
  return null;
}

/**
 * Keeps `--mulbit-scrolled` on the edge: 0 while nothing lies beneath the bar, 1 as soon as something does.
 * Returns a function that ends it.
 */
export function watchScroll(node: HTMLElement, side: "top" | "bottom", scroller?: Element | null): () => void {
  const box = scroller ?? scrollerOf(node);
  const { document } = node.ownerDocument.defaultView ?? window;
  const from = box ?? document.scrollingElement ?? document.documentElement;
  const source: EventTarget = box ?? document;
  let last = -1;
  const look = () => {
    const beneath = side === "top" ? from.scrollTop : from.scrollHeight - from.clientHeight - from.scrollTop;
    // Pages bounce over their ends, and round the last pixel.
    const share = beneath <= 1 ? 0 : Math.min(1, Math.round((beneath / RANGE) * 20) / 20);
    if (share === last) return;
    last = share;
    node.style.setProperty("--mulbit-scrolled", String(share));
  };
  source.addEventListener("scroll", look, { passive: true });
  // The end of the page also moves when the page grows.
  let sizes: ResizeObserver | undefined;
  let children: MutationObserver | undefined;
  if (side === "bottom" && typeof ResizeObserver !== "undefined") {
    const box = new ResizeObserver(look);
    sizes = box;
    box.observe(from);
    for (const child of childrenOf(from)) box.observe(child);
    children = new MutationObserver((records) => {
      for (const record of records) for (const added of record.addedNodes) if (added instanceof Element) box.observe(added);
      look();
    });
    children.observe(from, { childList: true });
  }
  look();
  return () => {
    source.removeEventListener("scroll", look);
    sizes?.disconnect();
    children?.disconnect();
  };
}
