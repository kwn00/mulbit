/** Media queries under which glass is frosted or solid, and bends nothing. */
export const PLAIN_QUERIES = [
  "(prefers-reduced-transparency: reduce)",
  "(prefers-contrast: more)",
  "(forced-colors: active)",
] as const;

/**
 * What a page says for all glass inside an element, in place of the reader's system: frosted, solid, or with more
 * contrast. Recipes ask for the same (`whenPlain`).
 */
export const PLAIN_SETTINGS = '[data-mulbit-transparency="reduced"],[data-mulbit-transparency="none"],[data-mulbit-contrast="more"]';

let queries: MediaQueryList[] | undefined;
/** Whether the reader wants to see less through this glass, or more contrast: the system or an element around it says so. */
export function wantsPlain(node: Element): boolean {
  queries ??= PLAIN_QUERIES.map((query) => window.matchMedia(query));
  return queries.some((list) => list.matches) || node.closest(PLAIN_SETTINGS) !== null;
}

/** On a pane that is only a layer in a component. It says so itself: `aria-hidden` is for the page to give, to any pane. */
const LAYER = "data-mulbit-layer";
/** What a pane stands for: itself, or the element it is a layer in, with all that lies beside it there. */
export const bodyOf = <Pane extends Element>(pane: Pane): Pane | HTMLElement => (pane.hasAttribute(LAYER) && pane.parentElement) || pane;

/**
 * Whether a pane lies on another one, where there is no page to bend. What lies on a pane that is a layer is beside it,
 * in an element with `mulbit-on-glass`.
 */
export const liesOnGlass = (pane: Element): boolean => !!bodyOf(pane).parentElement?.closest(".mulbit-glass,.mulbit-on-glass");

let engine: boolean | undefined;

/**
 * Whether this is WebKit: Safari, and every browser on an iPhone. It bends no backdrop, but it knows filters on an
 * element itself (`own.ts`). Chromium and what only imitates a browser say that they are WebKit 537, but Chromium that
 * is told to pass for an iPhone, as in its developer tools, gives itself away by who has made it.
 */
export function bendsItself(): boolean {
  if (typeof navigator === "undefined") return false;
  const { userAgent, vendor } = navigator;
  return vendor.startsWith("Apple") && /AppleWebKit\/(?!537)/.test(userAgent) && !/Chrom(?:e|ium)\//.test(userAgent);
}

/**
 * Whether this browser runs SVG filters inside `backdrop-filter`.
 *
 * Only Chromium does. Safari and Firefox accept the same declaration and then paint nothing,
 * so `CSS.supports` alone cannot tell them apart and the engine has to be asked for by name.
 * Chrome on iOS runs on WebKit and calls itself `CriOS`, so it is left out here as well.
 */
export function supportsLens(): boolean {
  if (typeof window === "undefined" || typeof CSS === "undefined") return false;
  engine ??=
    /Chrom(?:e|ium)\/\d/.test(navigator.userAgent) &&
    !!CSS.supports?.("backdrop-filter", "url(#mulbit)");
  return engine;
}
