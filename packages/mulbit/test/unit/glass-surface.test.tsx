import { fireEvent, render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import { expect, it, vi } from "vitest";
import { GlassSurface } from "../../src/components/glass-surface/index.ts";
import { concentric, corners } from "../../src/glass/index.ts";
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

it("is another element with render, and answers a touch", async () => {
  const { unmount } = render(
    <GlassSurface render={<button type="button" />} interactive>
      누르기
    </GlassSurface>,
  );
  const button = screen.getByRole("button", { name: "누르기" });
  expect(button).toHaveClass("mulbit-glass--interactive_true");
  await expectAccessible();
  expect(() => (fireEvent.pointerDown(button), unmount())).not.toThrow();
});

it("stays frosted glass where there is no lens to be had", () => {
  render(<GlassSurface data-testid="pane" />);
  expect(screen.getByTestId("pane")).not.toHaveAttribute("data-lens");
  expect(document.querySelector("[data-mulbit-lenses]")).toBeNull();
});

it("comes out of nothing once, and not again when it is made of something else", () => {
  const presence = () => screen.getByTestId("pane").style.getPropertyValue("--mulbit-glass-presence");
  // Strict mode puts every ref on twice.
  const pane = (material: "regular" | "thick") => (
    <StrictMode>
      <GlassSurface data-testid="pane" materialize material={material} />
    </StrictMode>
  );
  const { rerender } = render(pane("regular"));
  expect(presence()).toBe("0.000");
  rerender(pane("thick"));
  expect(presence()).toBe("");
});

it("keeps its glass when the element in render has another ref in every render, until it is gone", async () => {
  const off = vi.spyOn(ResizeObserver.prototype, "unobserve");
  const refs: string[] = [];
  const pane = (count: number) => <GlassSurface render={<a href="#a" ref={(node) => void refs.push(`${count} ${node ? "on" : "off"}`)} />}>물</GlassSurface>;
  const { rerender, unmount } = render(pane(1));
  for (const count of [2, 3]) rerender(pane(count));
  await Promise.resolve();
  expect(refs).toEqual(["1 on", "1 off", "2 on", "2 off", "3 on"]);
  expect(off).not.toHaveBeenCalled();
  unmount();
  await Promise.resolve();
  expect(off).toHaveBeenCalledOnce();
  off.mockRestore();
});

it("gives what lies in it corners around the same middle", () => {
  expect(corners(24)).toEqual({ "--mulbit-corner": "24px", borderRadius: "calc(24px * var(--mulbit-corner-reach))", cornerShape: "var(--mulbit-corner-shape)" });
  expect(concentric(8, "6px").borderRadius).toBe("calc(max(6px, var(--mulbit-corner, 0px) - 8px) * var(--mulbit-corner-reach))");
  expect(concentric("1rem").borderRadius).toContain("max(0px, var(--mulbit-corner, 0px) - 1rem)");
});
