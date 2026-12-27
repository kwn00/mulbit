import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Badge } from "../../src/components/badge/index.ts";
import { expectAccessible } from "./a11y.ts";

it("shows its word, and hides its icon from screen readers", async () => {
  const ref = { current: null as HTMLSpanElement | null };
  render(
    <Badge ref={ref} tone="positive" className="mine" title="확인됨" prefixIcon={<svg data-testid="icon" />}>
      승인됨
    </Badge>,
  );
  expect(ref.current).toHaveTextContent("승인됨");
  expect(ref.current).toHaveAttribute("title", "확인됨");
  expect(ref.current).toHaveClass(
    "mine",
    "mulbit-badge__root--tone_positive",
    "mulbit-badge__root--variant_weak",
    "mulbit-badge__root--size_medium",
  );
  expect(screen.getByTestId("icon").parentElement).toHaveAttribute("aria-hidden", "true");
  await expectAccessible();
});

it("is glass only in the glass variant", () => {
  const { container, rerender } = render(<Badge>새 글</Badge>);
  expect(container.firstChild).not.toHaveClass("mulbit-glass");
  rerender(<Badge variant="glass">새 글</Badge>);
  expect(container.firstChild).toHaveClass("mulbit-glass", "mulbit-glass--material_thin");
});

it("lies on deeper glass when its words are coloured", () => {
  const { container, rerender } = render(
    <Badge variant="glass" tone="positive">
      승인됨
    </Badge>,
  );
  // `contrast.test.ts` says which text can be read on which glass.
  expect(container.firstChild).toHaveClass("mulbit-glass--material_regular");
  rerender(
    <Badge variant="glass" tone="neutral">
      대기 중
    </Badge>,
  );
  expect(container.firstChild).toHaveClass("mulbit-glass--material_thin");
});
