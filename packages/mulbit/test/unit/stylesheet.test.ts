import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { brotliCompressSync } from "node:zlib";
import { expect, it } from "vitest";

const css = (name: string) => readFileSync(path.join(import.meta.dirname, "../../css", name), "utf8");

/** Recipes that style the same element, or one that reaches into the other. The second one has the last word. */
const MEET = [
  ["action-button", "alert-dialog"],
  ["action-button", "button-group"],
  ["ambience", "sidebar"],
  ["bottom-navigation", "field"],
  ["bottom-navigation", "notification-badge"],
  ["bottom-navigation", "scroll-edge"],
  ["bottom-navigation", "text-field"],
  ["field", "quantity-picker"],
  ["field", "slider"],
  ["field", "visually-hidden"],
  ["notification-badge", "visually-hidden"],
  ["pagination", "visually-hidden"],
  ["snackbar", "visually-hidden"],
] as const;

it.each(["styles.css", "styles.unlayered.css"])("has recipes in the order they win over each other in %s", (name) => {
  const text = css(name);
  // Where a recipe styles its own element, and not where another one mentions it.
  const starts = (recipe: string) => text.search(new RegExp(`^\\s*\\.mulbit-${recipe}(__[\\w-]+)? \\{`, "m"));
  for (const [first, last] of MEET) {
    expect(starts(first), first).toBeGreaterThan(0);
    expect(starts(first), `${first} before ${last}`).toBeLessThan(starts(last));
  }
});

it("greys out words on glass in a way that is seen on any glass", () => {
  for (const file of readdirSync(path.join(import.meta.dirname, "../../css/recipes"))) {
    const blocks = css(`recipes/${file}`).match(/\{[^{}]*\}/g) ?? [];
    // What brings an opaque background along can have the grey of a page.
    const plain = blocks.filter((block) => /[\s;{]color: var\(--mulbit-color-fg-disabled\)/.test(block) && !/background: var\(--mulbit-color-bg-disabled\)/.test(block));
    const onGlass = blocks.filter((block) => /[\s;{]color: var\(--mulbit-color-fg-on-glass-disabled\)/.test(block));
    expect(onGlass.length, file).toBeGreaterThanOrEqual(plain.length);
  }
});

it("hides the marks that travel together with the page they are on", () => {
  // `visible` is seen in what is hidden. Only the sidebar says so of itself, on its way out and without a script.
  const own = [...css("styles.css").matchAll(/([^{}]*)\{[^{}]*visibility: visible[^{}]*\}/g)].filter(([, selector]) => !selector!.includes(".mulbit-sidebar__content"));
  expect(own.map(([, selector]) => selector!.trim())).toEqual([]);
});

it("leaves the last word about how the page scrolls to the page", () => {
  // Without layers it is the weight that decides, and `html { scroll-padding-bottom: 0 }` weighs next to nothing.
  const own = [...css("styles.unlayered.css").matchAll(/([^{}]*:root[^{}]*)\{[^{}]*scroll-padding[^{}]*\}/g)].map(([, selector]) => selector!.trim());
  expect(own).toHaveLength(2);
  for (const each of own) expect(each).toMatch(/^:where\(:root:has\(.*\)\)$/);
});

it("says of both directions how they scroll", () => {
  // The other one is `auto` too when it is left out, and Safari on a Mac draws a bar for it where there is nothing to scroll.
  for (const [block] of css("styles.css").matchAll(/\{[^{}]*overflow-[xy]: auto[^{}]*\}/g)) {
    expect(block).toMatch(/overflow-x: /);
    expect(block).toMatch(/overflow-y: /);
  }
});

it("stays small enough to load on a phone", () => {
  // As it is sent. What gzip makes of it differs by some bytes from one zlib to the next, and few servers still use it.
  const sent = (...files: string[]) => brotliCompressSync(files.map(css).join("")).length / 1024;
  expect(sent("styles.min.css")).toBeLessThan(35);
  // Whoever takes only what they need gets away with much less.
  expect(sent("base.css", "recipes/glass.css", "recipes/action-button.css")).toBeLessThan(9);
});
