import { fireEvent, render, screen } from "@testing-library/react";
import { createRef, StrictMode } from "react";
import { expect, it, vi } from "vitest";
import { buttonBase, litGlass, merge } from "../../src/recipes/utils/index.ts";
import { countCharacters } from "../../src/utils/count.ts";
import { useMergedRefs } from "../../src/utils/refs.ts";
import { useSoftEdges } from "../../src/utils/use-soft-edges.ts";
import { SegmentedControl, SegmentedControlItem } from "../../src/components/segmented-control/index.ts";

it("merges what two styles say of the same state", () => {
  const ring = { outline: "none", _forcedColors: { outlineWidth: 0, _focusVisible: { outlineWidth: "2px" } } };
  expect(merge(ring, { color: "red", _forcedColors: { border: "1px", _focusVisible: { outlineColor: "blue" } } })).toEqual({
    outline: "none",
    color: "red",
    _forcedColors: { outlineWidth: 0, border: "1px", _focusVisible: { outlineWidth: "2px", outlineColor: "blue" } },
  });
  // The first one is not changed by it.
  expect(ring._forcedColors).toEqual({ outlineWidth: 0, _focusVisible: { outlineWidth: "2px" } });
  expect(merge({ _hover: { color: "red" } }, { _hover: "none" })).toEqual({ _hover: "none" });
});

it("leaves a button its edge and its ring in forced colours when it is made of lit glass", () => {
  const button: Record<string, unknown> = { ...buttonBase.root, ...litGlass.pane };
  expect(button._forcedColors).toEqual(buttonBase.root._forcedColors);
  expect(button._forcedColors).toMatchObject({ border: "1px solid ButtonText", outlineWidth: 0, _focusVisible: { outlineWidth: "2px" } });
});

it("counts characters as they are read", () => {
  expect(countCharacters("")).toBe(0);
  expect(countCharacters("각각")).toBe(2);
  expect(countCharacters("👨‍👩‍👧!")).toBe(2);
});

it("feeds several refs, functions with and without a clean-up among them", () => {
  const object = createRef<HTMLElement>();
  const plain = vi.fn();
  const undone = vi.fn();
  const cleaning = vi.fn(() => undone);
  const Part = ({ also }: { also?: (node: HTMLElement | null) => void }) => <p ref={useMergedRefs<HTMLElement>(object, plain, cleaning, also)}>글</p>;
  const { rerender, unmount } = render(<StrictMode><Part /></StrictMode>);
  const node = screen.getByText("글");
  expect(object.current).toBe(node);
  expect(plain).toHaveBeenLastCalledWith(node);
  const late = vi.fn();
  rerender(<StrictMode><Part also={late} /></StrictMode>);
  expect(late).toHaveBeenLastCalledWith(node);
  expect(object.current).toBe(node);
  unmount();
  expect(object.current).toBeNull();
  expect(plain).toHaveBeenLastCalledWith(null);
  expect(late).toHaveBeenLastCalledWith(null);
  // One with a clean-up is never called with null.
  expect(cleaning).not.toHaveBeenCalledWith(null);
  expect(undone).toHaveBeenCalledTimes(cleaning.mock.calls.length);
});

it("lets the keyboard scroll what has nothing in it that the keyboard can reach", () => {
  vi.spyOn(Element.prototype, "scrollHeight", "get").mockReturnValue(500);
  const Area = ({ children }: { children: React.ReactNode }) => <div ref={useSoftEdges()} data-testid="area">{children}</div>;
  const { rerender } = render(<Area key="text">글</Area>);
  expect(screen.getByTestId("area")).toHaveAttribute("tabindex", "0");
  rerender(<Area key="button"><button type="button">누르기</button></Area>);
  expect(screen.getByTestId("area")).not.toHaveAttribute("tabindex");
  rerender(<Area key="unreachable"><button type="button" disabled>누르기</button><h2 tabIndex={-1}>제목</h2></Area>);
  expect(screen.getByTestId("area")).toHaveAttribute("tabindex", "0");
  vi.restoreAllMocks();
});

it("keeps hold of the mark when another finger comes and goes", () => {
  render(
    <SegmentedControl defaultValue="a" aria-label="보기">
      <SegmentedControlItem value="a">하나</SegmentedControlItem>
      <SegmentedControlItem value="b">둘</SegmentedControlItem>
    </SegmentedControl>,
  );
  const row = screen.getByRole("radiogroup");
  const held = () => row.querySelector("[data-held]") ?? row.closest("[data-held]");
  fireEvent.pointerDown(screen.getByRole("radio", { name: "하나" }).closest("label") ?? screen.getByRole("radio", { name: "하나" }), { button: 0, isPrimary: true, pointerId: 1 });
  expect(held()).not.toBeNull();
  fireEvent.pointerUp(document, { pointerId: 2 });
  expect(held()).not.toBeNull();
  fireEvent.pointerUp(document, { pointerId: 1 });
  expect(held()).toBeNull();
});
