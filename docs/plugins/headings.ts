import type { Element, Root } from "hast";
import { visit } from "unist-util-visit";
import { slugify } from "../src/slug.ts";

const textOf = (node: Element): string =>
  node.children.map((child) => (child.type === "text" ? child.value : child.type === "element" ? textOf(child) : "")).join("");

/** Gives h2 and h3 the same ids as `scripts/generate.ts` does. */
export function headingIds() {
  return (tree: Root) => {
    const seen = new Set<string>();
    visit(tree, "element", (node) => {
      if (node.tagName === "h2" || node.tagName === "h3") node.properties.id = slugify(textOf(node).trim(), seen);
    });
  };
}
