import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { clearerTones, clearnessOf, pickClearer } from "../../src/glass/tones.ts";
import { getGlassTintingScript, useGlassTinting } from "../../src/theme/index.ts";

const { style } = document.documentElement;
const written = () => style.getPropertyValue("--mulbit-glass-tinting");
let set: ReturnType<typeof useGlassTinting>["setTinting"];

function Tinting(props: Parameters<typeof useGlassTinting>[0]) {
  const { tinting, setTinting } = useGlassTinting(props);
  set = setTinting;
  return <p>{tinting}</p>;
}
const shown = () => screen.getByRole("paragraph").textContent;

beforeEach(() => localStorage.clear());
afterEach(() => {
  vi.restoreAllMocks();
  style.removeProperty("--mulbit-glass-tinting");
});

it("puts the reader's choice on the page and remembers it", () => {
  const { unmount } = render(<Tinting />);
  expect(shown()).toBe("0.5");
  act(() => set(0.2));
  expect(shown()).toBe("0.2");
  expect(written()).toBe("0.2");
  unmount();
  render(<Tinting />);
  expect(shown()).toBe("0.2");
  act(() => set(7));
  expect(shown()).toBe("1");
  // As it is anyway.
  act(() => set(0.5));
  expect(written()).toBe("");
});

it("takes nothing that is not a number for one", () => {
  localStorage.setItem("mulbit-glass-tinting", "lots");
  render(<Tinting defaultTinting={0.7} />);
  expect(shown()).toBe("0.7");
});

it("has a script that applies the choice before the first paint, and lets nothing out of its tag", () => {
  const run = (options?: Parameters<typeof getGlassTintingScript>[0]) => new Function(getGlassTintingScript(options))();
  run();
  expect(written()).toBe("");
  run({ defaultTinting: 0.8 });
  expect(written()).toBe("0.8");
  localStorage.setItem("key", "0");
  run({ defaultTinting: 0.8, storageKey: "key" });
  expect(written()).toBe("0");
  localStorage.setItem("key", "lots");
  run({ defaultTinting: 0.8, storageKey: "key" });
  expect(written()).toBe("0.8");
  expect(getGlassTintingScript({ storageKey: "</script><script>alert(1)" })).not.toContain("</script>");
});

it("has a filter for each step towards the clearest, and none beyond the middle", () => {
  expect(clearnessOf("")).toBe(0);
  expect(clearnessOf("0.5")).toBe(0);
  expect(clearnessOf("1")).toBe(0);
  expect(clearnessOf(" 0.25")).toBe(5);
  expect(clearnessOf("0")).toBe(10);
  const ids = clearerTones("regular", 5).map(([, { id }]) => id);
  expect(new Set(ids).size).toBe(2);
  ids.forEach((id) => expect(pickClearer("regular", 5)).toContain(`url("#${id}")`));
});
