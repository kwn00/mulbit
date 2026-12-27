import axe from "axe-core";
import { expect } from "vitest";

/** Fails with what is wrong when the page has an accessibility problem that can be found without looking at it. */
export async function expectAccessible(node: Element = document.body): Promise<void> {
  const { violations } = await axe.run(node, {
    // jsdom draws nothing, so colours cannot be told. `region` is about pages, not about components.
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  expect(violations.map((each) => `${each.id}: ${each.help} (${each.nodes.map((at) => at.html).join(", ")})`)).toEqual([]);
}
