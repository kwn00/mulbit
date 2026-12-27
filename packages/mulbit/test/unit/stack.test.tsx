import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { HStack, VStack } from "../../src/components/stack/index.ts";
import { expectAccessible } from "./a11y.ts";

it("keeps its gap in a variable that points to the scale", () => {
  render(<HStack data-testid="stack" gap="x2_5" align="end" justify="between" wrap style={{ padding: 4 }} />);
  const stack = screen.getByTestId("stack");
  expect(stack.style.getPropertyValue("--mulbit-stack-gap")).toBe("var(--mulbit-dimension-x2_5)");
  expect(stack).toHaveStyle({ padding: "4px" });
  expect(stack).toHaveClass(
    "mulbit-stack--direction_horizontal",
    "mulbit-stack--align_end",
    "mulbit-stack--justify_between",
    "mulbit-stack--wrap_true",
  );
  expect(stack).not.toHaveAttribute("gap");
});

it("can be another element and passes on its ref", async () => {
  const ref = { current: null as HTMLDivElement | null };
  render(
    <VStack ref={ref} gap="x4" render={<nav aria-label="안내" />} className="mine">
      <a href="#a">처음</a>
    </VStack>,
  );
  const nav = screen.getByRole("navigation", { name: "안내" });
  expect(ref.current).toBe(nav);
  expect(nav).toHaveClass("mine", "mulbit-stack--direction_vertical");
  await expectAccessible();
});
