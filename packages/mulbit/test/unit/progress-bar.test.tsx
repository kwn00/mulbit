import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ProgressBar } from "../../src/components/progress-bar/index.ts";
import { enLabels, LabelsProvider } from "../../src/labels.tsx";
import { expectAccessible } from "./a11y.ts";

it("says what goes on and how far it is", async () => {
  const ref = { current: null as HTMLDivElement | null };
  render(<ProgressBar ref={ref} className="mine" value={40} label="사진 올리는 중" showValue />);
  const bar = screen.getByRole("progressbar", { name: "사진 올리는 중" });
  expect(ref.current).toBe(bar);
  expect(bar).toHaveClass("mine");
  expect(bar).toHaveAttribute("aria-valuenow", "40");
  expect(bar).toHaveAttribute("aria-valuetext", "40%");
  expect(screen.getByText("40%")).toBeInTheDocument();
  await expectAccessible();
});

it("goes from min to max and stays between them", () => {
  const { container, rerender } = render(<ProgressBar value={6} min={2} max={10} aria-label="단계" />);
  const bar = screen.getByRole("progressbar", { name: "단계" });
  const fill = () => container.querySelector<HTMLElement>(".mulbit-progress-bar__indicator")!;
  expect(fill().style.width).toBe("50%");
  expect(bar).toHaveAttribute("aria-valuemin", "2");
  expect(bar).toHaveAttribute("aria-valuemax", "10");
  rerender(<ProgressBar value={99} min={2} max={10} aria-label="단계" />);
  expect(fill().style.width).toBe("100%");
  expect(bar).toHaveAttribute("aria-valuenow", "10");
  expect(bar).toHaveAttribute("data-complete");
  rerender(<ProgressBar value={2} min={2} max={10} aria-label="단계" />);
  expect(fill()).toHaveAttribute("data-empty");
});

it("writes the value the way it is told to", () => {
  render(<ProgressBar value={3} max={12} label="단계" showValue format={{ style: "decimal" }} getAriaValueText={(text) => `12단계 중 ${text}단계`} />);
  expect(screen.getByText("3")).toBeInTheDocument();
  expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "12단계 중 3단계");
});

it.each([null, undefined])("does not claim a value when it has none (%s)", async (value) => {
  render(<ProgressBar value={value} showValue />);
  const bar = screen.getByRole("progressbar", { name: "불러오는 중" });
  expect(bar).not.toHaveAttribute("aria-valuenow");
  expect(bar).toHaveAttribute("aria-valuetext", "불러오는 중");
  expect(bar).toHaveAttribute("data-indeterminate");
  await expectAccessible();
});

it("takes its words from the labels", () => {
  render(
    <LabelsProvider labels={enLabels}>
      <ProgressBar />
    </LabelsProvider>,
  );
  expect(screen.getByRole("progressbar", { name: "Loading" })).toHaveAttribute("aria-valuetext", "Loading");
});

it("has no line above it when there is nothing to write there", () => {
  const { container, rerender } = render(<ProgressBar showValue />);
  const line = () => container.querySelector(".mulbit-progress-bar__header");
  expect(line()).toBeNull();
  rerender(<ProgressBar showValue value={Number.NaN} />);
  expect(line()).toBeNull();
  rerender(<ProgressBar showValue value={0} />);
  expect(line()).toHaveTextContent("0%");
  rerender(<ProgressBar showValue label="올리는 중" />);
  expect(line()).toHaveTextContent("올리는 중");
});
