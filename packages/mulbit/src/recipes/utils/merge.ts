import type { StyleObject } from "../../recipe/define.ts";

/**
 * Puts styles together, and the later ones win, property by property. A spread does that only on the
 * outside: `{ ...focusRing(), _forcedColors: { … } }` drops all that the ring has for `_forcedColors`.
 * What two of them have keeps the place of the first, as with a spread.
 */
export function merge(...styles: StyleObject[]): StyleObject {
  const out: StyleObject = {};
  for (const style of styles) {
    for (const [key, value] of Object.entries(style)) {
      const before = out[key];
      out[key] = typeof before === "object" && typeof value === "object" ? merge(before, value) : value;
    }
  }
  return out;
}
