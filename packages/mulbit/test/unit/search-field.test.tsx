import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { SearchField } from "../../src/components/search-field/index.ts";
import { expectAccessible } from "./a11y.ts";

it("is a search box with a name of its own", async () => {
  const { rerender } = render(<SearchField placeholder="장소 검색" />);
  expect(screen.getByRole("searchbox", { name: "검색" })).toHaveAttribute("enterkeyhint", "search");
  await expectAccessible();
  rerender(<SearchField label="장소" />);
  expect(screen.getByRole("searchbox", { name: "장소" })).toBeInTheDocument();
});

it("hands over the text on Enter, but not while a syllable is being composed", async () => {
  const submit = vi.fn();
  render(<SearchField onSubmit={submit} />);
  const input = screen.getByRole("searchbox");
  await userEvent.type(input, "을지로");
  fireEvent.keyDown(input, { key: "Enter", isComposing: true });
  fireEvent.keyDown(input, { key: "Enter", keyCode: 229 });
  expect(submit).not.toHaveBeenCalled();
  await userEvent.keyboard("{Enter}");
  expect(submit).toHaveBeenCalledExactlyOnceWith("을지로");
  expect(input).toHaveFocus();
});

it("is emptied by Escape, and lets the next one through", async () => {
  const change = vi.fn();
  const outside = vi.fn();
  render(
    <div onKeyDown={outside}>
      <SearchField defaultValue="카페" onValueChange={change} />
    </div>,
  );
  const input = screen.getByRole("searchbox");
  input.focus();
  await userEvent.keyboard("{Escape}");
  expect(input).toHaveValue("");
  expect(change).toHaveBeenCalledExactlyOnceWith("", expect.anything());
  expect(outside).not.toHaveBeenCalled();
  await userEvent.keyboard("{Escape}");
  expect(outside).toHaveBeenCalledOnce();
});

it("can be emptied with its button", async () => {
  render(<SearchField defaultValue="카페" />);
  await userEvent.click(screen.getByRole("button", { name: "지우기" }));
  expect(screen.getByRole("searchbox")).toHaveValue("");
  expect(screen.getByRole("searchbox")).toHaveFocus();
});

it("says that it is busy and passes on its ref", async () => {
  const ref = { current: null as HTMLInputElement | null };
  render(<SearchField ref={ref} loading />);
  expect(ref.current).toBe(screen.getByRole("searchbox"));
  expect(ref.current).toHaveAttribute("aria-busy", "true");
  await expectAccessible();
});
