import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Skeleton } from "../../src/components/skeleton/index.ts";
import { expectAccessible } from "./a11y.ts";

it("is not read out, while its container says that it is busy", async () => {
  render(
    <section aria-label="댓글" aria-busy>
      <Skeleton data-testid="bone" />
    </section>,
  );
  expect(screen.getByTestId("bone")).toHaveAttribute("aria-hidden", "true");
  expect(screen.getByRole("region", { name: "댓글" })).toHaveAttribute("aria-busy", "true");
  await expectAccessible();
});

it("takes the size and the corners of what is on its way", () => {
  const ref = { current: null as HTMLSpanElement | null };
  render(<Skeleton ref={ref} width={48} height="40%" radius="full" className="mine" style={{ marginTop: 3 }} />);
  expect(ref.current).toHaveStyle({ width: "48px", height: "40%", marginTop: "3px" });
  expect(ref.current).toHaveClass("mine", "mulbit-skeleton--radius_full");
  expect(ref.current).not.toHaveClass("mulbit-skeleton--line_true");
});

it("stands for a line of text when it has no height", () => {
  render(<Skeleton data-testid="bone" width="60%" />);
  expect(screen.getByTestId("bone")).toHaveClass("mulbit-skeleton--line_true", "mulbit-skeleton--radius_r2");
  expect(screen.getByTestId("bone").style.height).toBe("");
});

it("gives way in a row only when it has no width, and never in height", () => {
  render(
    <>
      <Skeleton data-testid="rest" height={14} />
      <Skeleton data-testid="fixed" width={40} height={40} />
    </>,
  );
  expect(screen.getByTestId("rest")).toHaveClass("mulbit-skeleton--fluid_true");
  expect(screen.getByTestId("rest")).toHaveStyle({ height: "14px", minHeight: "14px" });
  expect(screen.getByTestId("fixed")).not.toHaveClass("mulbit-skeleton--fluid_true");
});
