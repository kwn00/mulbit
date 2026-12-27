import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { GlassSurface } from "../../src/components/glass-surface/index.ts";
import { expectAccessible } from "./a11y.ts";

it("is a pane of regular glass with round corners unless told otherwise", async () => {
  const ref = { current: null as HTMLDivElement | null };
  const { rerender } = render(
    <GlassSurface ref={ref} className="mine" style={{ width: 200 }} id="pane">
      내용
    </GlassSurface>,
  );
  expect(ref.current).toHaveClass("mulbit-glass", "mulbit-glass--material_regular", "mulbit-glass--shape_rounded", "mine");
  expect(ref.current).toHaveStyle({ width: "200px" });
  expect(ref.current).toHaveAttribute("id", "pane");
  rerender(<GlassSurface ref={ref} material="thick" elevation="floating" shape="none" />);
  expect(ref.current).toHaveClass("mulbit-glass--material_thick", "mulbit-glass--elevation_floating", "mulbit-glass--shape_none");
  expect(ref.current).not.toHaveAttribute("material");
  rerender(<GlassSurface ref={ref} shape={undefined} />);
  expect(ref.current).toHaveClass("mulbit-glass--shape_rounded");
  await expectAccessible();
});

it("is another element with render, and lights up where it is pressed", async () => {
  render(
    <GlassSurface render={<button type="button" />} interactive>
      누르기
    </GlassSurface>,
  );
  const button = screen.getByRole("button", { name: "누르기" });
  expect(button).toHaveClass("mulbit-glass--interactive_true");
  fireEvent.pointerDown(button, { clientX: 12, clientY: 7 });
  expect(button.style.getPropertyValue("--mulbit-glass-x")).toBe("12px");
  expect(button.style.getPropertyValue("--mulbit-glass-y")).toBe("7px");
  await expectAccessible();
});

it("stays frosted glass where there is no lens to be had", () => {
  render(<GlassSurface data-testid="pane" />);
  expect(screen.getByTestId("pane")).not.toHaveAttribute("data-lens");
  expect(document.querySelector("[data-mulbit-lenses]")).toBeNull();
});
