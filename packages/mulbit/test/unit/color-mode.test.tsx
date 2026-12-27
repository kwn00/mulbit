import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getThemeScript, useColorMode } from "../../src/theme/index.ts";

const html = document.documentElement;
let set: ReturnType<typeof useColorMode>["setMode"];

function Mode(props: Parameters<typeof useColorMode>[0]) {
  const { mode, theme, setMode } = useColorMode(props);
  set = setMode;
  return <p>{`${mode} ${theme}`}</p>;
}
const shown = () => screen.getByRole("paragraph").textContent;

beforeEach(() => localStorage.clear());
afterEach(() => {
  vi.restoreAllMocks();
  html.removeAttribute("data-mulbit-theme");
});

it("follows the system until a mode is chosen, and remembers it", () => {
  render(<Mode />);
  expect(shown()).toBe("system light");
  act(() => set("dark"));
  expect(shown()).toBe("dark dark");
  expect(html).toHaveAttribute("data-mulbit-theme", "dark");
  expect(localStorage.getItem("mulbit-color-mode")).toBe("dark");
  act(() => set("system"));
  expect(html).not.toHaveAttribute("data-mulbit-theme");
});

it("changes the page, and not only what it says, when another tab chooses", () => {
  render(<Mode storageKey="mine" />);
  localStorage.setItem("mine", "dark");
  act(() => void window.dispatchEvent(new StorageEvent("storage", { key: "mine", newValue: "dark" })));
  expect(shown()).toBe("dark dark");
  expect(html).toHaveAttribute("data-mulbit-theme", "dark");
  // Something else was stored there.
  html.setAttribute("data-mulbit-theme", "light");
  act(() => void window.dispatchEvent(new StorageEvent("storage", { key: "other", newValue: "1" })));
  expect(html).toHaveAttribute("data-mulbit-theme", "light");
});

it("changes where nothing can be stored any more", () => {
  localStorage.setItem("full", "light");
  render(<Mode storageKey="full" />);
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("full", "QuotaExceededError");
  });
  act(() => set("dark"));
  expect(shown()).toBe("dark dark");
  vi.restoreAllMocks();
  act(() => set("light"));
  expect(shown()).toBe("light light");
});

it("has a script that applies the choice before the first paint, and lets nothing out of its tag", () => {
  const run = (options?: Parameters<typeof getThemeScript>[0]) => new Function(getThemeScript(options))();
  run();
  expect(html).not.toHaveAttribute("data-mulbit-theme");
  run({ defaultMode: "dark" });
  expect(html).toHaveAttribute("data-mulbit-theme", "dark");
  localStorage.setItem("key", "light");
  run({ defaultMode: "dark", storageKey: "key" });
  expect(html).toHaveAttribute("data-mulbit-theme", "light");
  expect(getThemeScript({ storageKey: "</script><script>alert(1)" })).not.toContain("</script>");
});
