import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { VisuallyHidden } from "../../src/components/visually-hidden/index.ts";
import { expectAccessible } from "./a11y.ts";

it("is a part of the name of what it stands in", async () => {
  render(
    <a href="#price">
      <VisuallyHidden>할인 가격 </VisuallyHidden>
      24,000원
    </a>,
  );
  expect(screen.getByRole("link", { name: /^할인 가격\s*24,000원$/ })).toBeInTheDocument();
  expect(screen.getByText("할인 가격")).toHaveClass("mulbit-visually-hidden");
  expect(screen.getByText("할인 가격").tagName).toBe("SPAN");
  await expectAccessible();
});

it("can be another element, and passes on its ref, class name and attributes", async () => {
  const ref = { current: null as HTMLSpanElement | null };
  const { rerender } = render(
    <VisuallyHidden ref={ref} className="mine" id="writer" render={<h2 />}>
      글쓴이
    </VisuallyHidden>,
  );
  const heading = screen.getByRole("heading", { level: 2, name: "글쓴이" });
  expect(ref.current).toBe(heading);
  expect(heading).toHaveClass("mine", "mulbit-visually-hidden");
  expect(heading).toHaveAttribute("id", "writer");
  await expectAccessible();
  rerender(<VisuallyHidden role="status">카페 3곳</VisuallyHidden>);
  expect(screen.getByRole("status")).toHaveTextContent("카페 3곳");
});
