import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Divider } from "../../src/components/divider/index.ts";
import { expectAccessible } from "./a11y.ts";

it("is a horizontal separator", async () => {
  const ref = { current: null as HTMLDivElement | null };
  render(<Divider ref={ref} className="mine" style={{ marginTop: 3 }} />);
  const line = screen.getByRole("separator");
  expect(line).toHaveAttribute("aria-orientation", "horizontal");
  expect(line).toHaveClass("mine", "mulbit-divider--orientation_horizontal", "mulbit-divider--tone_weak");
  expect(line).toHaveStyle({ marginTop: "3px" });
  expect(ref.current).toBe(line);
  await expectAccessible();
});

it("can stand upright and stop short of the ends", () => {
  render(<Divider orientation="vertical" tone="subtle" inset />);
  const line = screen.getByRole("separator");
  expect(line).toHaveAttribute("aria-orientation", "vertical");
  expect(line).toHaveClass("mulbit-divider--orientation_vertical", "mulbit-divider--tone_subtle", "mulbit-divider--inset_true");
  expect(line).not.toHaveAttribute("inset");
});
