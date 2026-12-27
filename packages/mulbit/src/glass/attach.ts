import { createLens, type Lens } from "./lens.ts";
import type { Corners } from "./optics.ts";
import { PLAIN_QUERIES, supportsLens } from "./support.ts";

/** The custom property the glass recipe reads its lens from. Empty means no lens. */
export const LENS_PROPERTY = "--mulbit-glass-lens";
/** Set on an element while a lens is on it, so the recipe can blur less. */
export const LENS_ATTRIBUTE = "data-lens";

export interface LensOptions {
  /** Width of the rounded rim in px. Never more than half the pane. @default 20 */
  bezel?: number;
  /** How far away what lies behind seems to be, in px: how much the rim bends it. @default 24 */
  depth?: number;
  /** How far the colours split at the rim (0 to about 0.1). Costs three passes instead of one. @default 0 */
  dispersion?: number;
}

/** Milliseconds without a new size after which a pane has come to rest. */
const SETTLE = 140;
/** A pane thinner than this has no room for a rim. */
const LEAST = 20;
/** Bending a whole screen costs a lot, and its rim is all that shows of it. */
const MOST = 420_000;

let queries: MediaQueryList[] | undefined;
let watcher: MutationObserver | undefined;
/** The page's Content-Security-Policy does not let us load our own maps. A lens without its map would shift the page. */
let blocked = false;
const refreshers = new Set<() => void>();

const SETTINGS = ["data-mulbit-transparency", "data-mulbit-refraction"];
const PLAIN = '[data-mulbit-transparency="reduced"],[data-mulbit-refraction="off"]';

/** Whether this glass is not to bend anything: the reader's system or an element around it says so. */
function isPlain(node: Element): boolean {
  queries ??= PLAIN_QUERIES.map((query) => {
    const list = window.matchMedia(query);
    list.addEventListener?.("change", refreshLenses);
    return list;
  });
  if (!watcher) {
    watcher = new MutationObserver(refreshLenses);
    document.addEventListener("securitypolicyviolation", (event) => {
      // A policy that only reports lets them through.
      if (blocked || event.disposition !== "enforce" || !event.effectiveDirective.startsWith("img-src") || !event.blockedURI.startsWith("data")) return;
      blocked = true;
      refreshLenses();
    });
  }
  // Observing the same node again only replaces the options, so this is safe to repeat. Its only children are
  // the head and the body: a page that replaces its body takes the filters away from panes that stay.
  watcher.observe(node.ownerDocument.documentElement, { attributes: true, attributeFilter: SETTINGS, childList: true });
  // In another pane there is no page to bend (see `nested` in the recipe).
  if (node.parentElement?.closest(".mulbit-glass")) return true;
  return blocked || node.closest(PLAIN) !== null || queries.some((list) => list.matches);
}

/**
 * Asks every pane on the page to look at itself and its surroundings again. Panes notice a new size, new
 * corners that come with an attribute of their own, and the `data-mulbit-` settings on `<html>`. It is
 * needed when such a setting changed on another element, or when corners changed for another reason, such
 * as a class name further up or a media query, while the size stayed as it was.
 */
export function refreshLenses(): void {
  refreshers.forEach((refresh) => refresh());
}

const px = (value: string, side: number) =>
  value.endsWith("%") ? (parseFloat(value) / 100) * side : parseFloat(value) || 0;

function cornersOf(node: Element, width: number): Corners {
  const style = getComputedStyle(node);
  return [
    px(style.borderTopLeftRadius, width),
    px(style.borderTopRightRadius, width),
    px(style.borderBottomRightRadius, width),
    px(style.borderBottomLeftRadius, width),
  ];
}

/**
 * Puts a lens on a pane of glass and keeps it fitting: through changes of size and corners, only while the
 * pane is near the screen, and never where the reader asked for less transparency. Returns a function that
 * takes it off again. Does nothing in browsers that cannot draw it; the glass is then frosted.
 */
export function attachLens(node: HTMLElement, options: LensOptions = {}): () => void {
  if (!supportsLens() || typeof ResizeObserver === "undefined") return () => {};
  const { bezel = 20, depth = 24, dispersion = 0 } = options;
  let lens: Lens | null = null;
  let corners: Corners = [0, 0, 0, 0];
  let near = typeof IntersectionObserver === "undefined";
  let width = 0;
  let height = 0;
  let last = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const takeOff = () => {
    node.style.removeProperty(LENS_PROPERTY);
    node.removeAttribute(LENS_ATTRIBUTE);
    lens?.release();
    lens = null;
  };
  const fit = (moving: boolean) => {
    if (!near || !node.isConnected || Math.min(width, height) < LEAST || width * height > MOST || isPlain(node)) return takeOff();
    corners = cornersOf(node, width);
    const next = createLens({ width, height, corners, bezel, depth, dispersion }, moving, node.getRootNode() as Document | ShadowRoot);
    if (!next) return takeOff();
    node.style.setProperty(LENS_PROPERTY, next.filter);
    node.setAttribute(LENS_ATTRIBUTE, "");
    lens?.release();
    lens = next;
  };
  const refresh = () => {
    fit(false);
    // What we have just written is no news.
    looks.takeRecords();
  };

  const sizes = new ResizeObserver(() => {
    const { offsetWidth, offsetHeight } = node;
    if (offsetWidth === width && offsetHeight === height) return;
    width = offsetWidth;
    height = offsetHeight;
    const now = performance.now();
    // Two sizes in quick succession are a motion: draw it roughly now and well once it has come to rest.
    const moving = lens !== null && now - last < SETTLE;
    last = now;
    fit(moving);
    looks.takeRecords();
    clearTimeout(timer);
    if (moving) timer = setTimeout(refresh, SETTLE);
  });
  sizes.observe(node, { box: "border-box" });

  // Other corners need another lens, and no observer tells of them.
  const look = () => {
    if (lens && cornersOf(node, width).some((corner, i) => corner !== corners[i])) refresh();
  };
  const looks = new MutationObserver(look);
  looks.observe(node, { attributes: true });
  const landed = (event: TransitionEvent) => {
    if (event.target === node && event.propertyName.endsWith("radius")) look();
  };
  node.addEventListener("transitionend", landed);

  const sight = near
    ? undefined
    : new IntersectionObserver(
        (records) => {
          const seen = records[records.length - 1]!.isIntersecting;
          if (seen === near) return;
          near = seen;
          refresh();
        },
        { rootMargin: "160px" },
      );
  sight?.observe(node);
  refreshers.add(refresh);

  return () => {
    clearTimeout(timer);
    sizes.disconnect();
    looks.disconnect();
    node.removeEventListener("transitionend", landed);
    sight?.disconnect();
    refreshers.delete(refresh);
    takeOff();
  };
}
