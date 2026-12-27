import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { wantsPlain } from "../../src/glass/support.ts";

const SETTINGS = [
  ["data-mulbit-transparency", "reduced"],
  ["data-mulbit-transparency", "none"],
  ["data-mulbit-contrast", "more"],
] as const;

afterEach(() => document.body.replaceChildren());

describe("a reader who wants to see less through glass, or more contrast", () => {
  it.each(SETTINGS)("is heard by the engine: %s=%s", (name, value) => {
    const around = document.body.appendChild(document.createElement("div"));
    const node = around.appendChild(document.createElement("div"));
    expect(wantsPlain(node)).toBe(false);
    around.setAttribute(name, value);
    expect(wantsPlain(node)).toBe(true);
  });

  it("is heard by every component whichever way it is said", () => {
    const sheet = readFileSync(path.join(import.meta.dirname, "../../css/styles.css"), "utf8");
    const rules = [...sheet.matchAll(/([^{};]*\[data-mulbit-transparency="?reduced"?\][^{}]*)\{/g)].map(([, selector]) => selector!.trim());
    expect(rules.length).toBeGreaterThan(5);
    // The pane itself has another look for each.
    const deaf = rules.filter((selector) => !/\.mulbit-glass:where/.test(selector) && !SETTINGS.every(([name, value]) => new RegExp(`\\[${name}="?${value}"?\\]`).test(selector)));
    expect(deaf).toEqual([]);
  });
});
