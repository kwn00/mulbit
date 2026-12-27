/**
 * Glass steps back while the window is not in front, so that it does not call for attention: it is flat, without
 * shadow and shine. `<html data-mulbit-window="inactive">` says so to the stylesheet. With `off` in its place it
 * stays as it is.
 */
const WINDOW = "data-mulbit-window";
const FADE = { duration: 280, easing: "ease-out" };

const panes = new Set<HTMLElement>();
let watching = false;

const shadowOf = (node: Element) => getComputedStyle(node).boxShadow;

function show(away: boolean): void {
  const root = document.documentElement;
  const said = root.getAttribute(WINDOW);
  if (said === "off" || away === (said === "inactive")) return;
  const seen = document.hidden ? [] : [...panes].filter((pane) => pane.hasAttribute("data-lens") || pane.checkVisibility?.());
  const before = seen.map(shadowOf);
  root.setAttribute(WINDOW, away ? "inactive" : "active");
  const after = seen.map(shadowOf);
  // Components have transitions of their own, which leave the shadow out.
  seen.forEach((pane, i) => before[i] !== after[i] && pane.animate?.({ boxShadow: [before[i]!, after[i]!] }, FADE));
}

function watch(): void {
  watching = true;
  // Focus that has gone into a frame of the page is still in this window.
  window.addEventListener("blur", () => setTimeout(() => show(!document.hasFocus())));
  window.addEventListener("focus", () => show(false));
}

/** Counts a pane in. Returns a function that ends it. */
export function watchWindow(node: HTMLElement): () => void {
  // A page in a frame, such as an example in a text, does not have the focus most of the time.
  if (!watching && window === window.parent) watch();
  panes.add(node);
  return () => panes.delete(node);
}
