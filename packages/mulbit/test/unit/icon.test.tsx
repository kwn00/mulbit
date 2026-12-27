import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Icon } from "../../src/components/icon/index.ts";
import { expectAccessible } from "./a11y.ts";

it("is skipped by screen readers unless it has a label", async () => {
  const { container } = render(
    <>
      <Icon className="mine">
        <svg />
      </Icon>
      <Icon label="검색" size="large">
        <svg />
      </Icon>
    </>,
  );
  expect(container.querySelector(".mine")).toHaveAttribute("aria-hidden", "true");
  expect(screen.getAllByRole("img")).toEqual([screen.getByRole("img", { name: "검색" })]);
  expect(screen.getByRole("img", { name: "검색" })).toHaveClass("mulbit-icon--size_large");
  await expectAccessible();
});

it("passes on its ref", () => {
  const ref = { current: null as HTMLSpanElement | null };
  render(
    <Icon ref={ref} label="별">
      <svg />
    </Icon>,
  );
  expect(ref.current).toBe(screen.getByRole("img", { name: "별" }));
});

it("takes an `aria-label` for its name too", () => {
  render(
    <Icon aria-label="별">
      <svg />
    </Icon>,
  );
  expect(screen.getByRole("img", { name: "별" })).not.toHaveAttribute("aria-hidden");
});
