/** Media queries under which glass must not bend or blur what lies behind it. */
export const PLAIN_QUERIES = [
  "(prefers-reduced-transparency: reduce)",
  "(prefers-contrast: more)",
  "(forced-colors: active)",
] as const;

let engine: boolean | undefined;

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
