import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { FloatingActionButton } from "../../src/components/floating-action-button/index.ts";
import { expectAccessible } from "./a11y.ts";

it("keeps its name when it draws in to the icon", async () => {
  const { rerender } = render(<FloatingActionButton icon={<svg />} label="글쓰기" />);
  const button = screen.getByRole("button", { name: "글쓰기" });
  expect(button).toHaveAttribute("type", "button");
  expect(button).toHaveClass("mulbit-floating-action-button__root--extended_true");
  rerender(<FloatingActionButton icon={<svg />} label="글쓰기" extended={false} />);
  expect(screen.getByRole("button", { name: "글쓰기" })).toBe(button);
  expect(button).not.toHaveClass("mulbit-floating-action-button__root--extended_true");
  await expectAccessible();
});

it("is a round button without a label", async () => {
  render(<FloatingActionButton icon={<svg />} aria-label="추가" />);
  expect(screen.getByRole("button", { name: "추가" })).not.toHaveClass("mulbit-floating-action-button__root--extended_true");
  await expectAccessible();
});

it("is pressed by pointer and by key, but not when disabled", async () => {
  const press = vi.fn();
  const { rerender } = render(<FloatingActionButton icon={<svg />} label="글쓰기" onClick={press} />);
  await userEvent.click(screen.getByRole("button"));
  await userEvent.keyboard("{Enter}");
  expect(press).toHaveBeenCalledTimes(2);
  rerender(<FloatingActionButton icon={<svg />} label="글쓰기" onClick={press} disabled />);
  await userEvent.click(screen.getByRole("button"));
  expect(press).toHaveBeenCalledTimes(2);
});

it("can be a link and passes on its ref, class name and style", () => {
  const ref = { current: null as HTMLButtonElement | null };
  render(
    <FloatingActionButton ref={ref} render={<a href="#write" />} icon={<svg />} label="글쓰기" className="mine" style={{ bottom: 3 }} />,
  );
  const link = screen.getByRole("link", { name: "글쓰기" });
  expect(link).not.toHaveAttribute("type");
  expect(ref.current).toBe(link);
  expect(link).toHaveClass("mine");
  expect(link).toHaveStyle({ bottom: "3px" });
});
