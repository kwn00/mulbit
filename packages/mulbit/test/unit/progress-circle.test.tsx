import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ProgressCircle } from "../../src/components/progress-circle/index.ts";
import { expectAccessible } from "./a11y.ts";

const range = () => screen.getByRole("progressbar").querySelector("circle:last-of-type")!;
const drawn = () => Number.parseFloat(range().getAttribute("stroke-dasharray")!);

it.each([null, undefined])("turns without a value when it has none (%s)", async (value) => {
  const ref = { current: null as SVGSVGElement | null };
  render(<ProgressCircle ref={ref} value={value} className="mine" />);
  const circle = screen.getByRole("progressbar", { name: "불러오는 중" });
  expect(ref.current).toBe(circle);
  expect(circle).toHaveClass("mine", "mulbit-progress-circle__root--indeterminate_true");
  expect(circle).not.toHaveAttribute("aria-valuenow");
  await expectAccessible();
});

it("says how far it is, from min to max and not beyond", async () => {
  const { rerender } = render(<ProgressCircle value={6} min={2} max={10} aria-label="올린 양" />);
  const circle = screen.getByRole("progressbar", { name: "올린 양" });
  expect(circle).toHaveAttribute("aria-valuenow", "6");
  expect(circle).toHaveAttribute("aria-valuemin", "2");
  expect(circle).toHaveAttribute("aria-valuemax", "10");
  expect(circle).not.toHaveClass("mulbit-progress-circle__root--indeterminate_true");
  await expectAccessible();
  rerender(<ProgressCircle value={99} min={2} max={10} aria-label="올린 양" />);
  expect(circle).toHaveAttribute("aria-valuenow", "10");
});

it("is empty at the start, closed only at the end, and open just before it", () => {
  const { rerender } = render(<ProgressCircle value={0} />);
  expect(range()).toHaveAttribute("visibility", "hidden");
  rerender(<ProgressCircle value={1} />);
  expect(range()).not.toHaveAttribute("visibility");
  expect(drawn()).toBeGreaterThan(0);
  rerender(<ProgressCircle value={99} />);
  // The two round ends take the rest.
  expect(drawn()).toBeLessThan(95);
  rerender(<ProgressCircle value={100} />);
  expect(drawn()).toBe(100);
});
