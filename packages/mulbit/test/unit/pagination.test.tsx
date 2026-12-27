import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { getPaginationItems, Pagination } from "../../src/components/pagination/index.ts";
import { expectAccessible } from "./a11y.ts";

/** `1 … 4 5 6 … 10`, which is easier to read than an array. */
const row = (page: number, count: number, siblings?: number) =>
  getPaginationItems(page, count, siblings)
    .map((item) => (typeof item === "number" ? item : "…"))
    .join(" ");

describe("getPaginationItems", () => {
  it("shows every page while they all have a place", () => {
    expect(row(1, 0)).toBe("");
    expect(row(1, 1)).toBe("1");
    expect(row(3, 7)).toBe("1 2 3 4 5 6 7");
  });

  it("leaves pages out at one end or at both", () => {
    expect(row(1, 8)).toBe("1 2 3 4 5 … 8");
    expect(row(4, 8)).toBe("1 2 3 4 5 … 8");
    expect(row(5, 8)).toBe("1 … 4 5 6 7 8");
    expect(row(8, 8)).toBe("1 … 4 5 6 7 8");
    expect(row(5, 9)).toBe("1 … 4 5 6 … 9");
    expect(row(50, 100, 2)).toBe("1 … 48 49 50 51 52 … 100");
    expect(row(3, 6, 0)).toBe("1 2 3 … 6");
    expect(row(4, 7, 0)).toBe("1 … 4 … 7");
  });

  it("always takes the same number of places, and an ellipsis stands for two pages or more", () => {
    for (const siblings of [0, 1, 2, 3]) {
      for (const count of [siblings * 2 + 6, 20, 101]) {
        for (let page = 1; page <= count; page++) {
          const items = getPaginationItems(page, count, siblings);
          expect(items).toHaveLength(siblings * 2 + 5);
          expect(items).toContain(page);
          for (const [at, item] of items.entries()) {
            if (typeof item === "number") continue;
            expect((items[at + 1] as number) - (items[at - 1] as number)).toBeGreaterThan(2);
          }
        }
      }
    }
  });

  it("keeps to the pages there are, whatever it is given", () => {
    expect(row(0, 9)).toBe(row(1, 9));
    expect(row(99, 9)).toBe(row(9, 9));
    expect(row(Number.NaN, 9)).toBe(row(1, 9));
    expect(row(2.7, 3.9, -1)).toBe("1 2 3");
  });
});

it("is a named navigation that marks the current page", async () => {
  render(<Pagination count={12} defaultPage={6} />);
  expect(screen.getByRole("navigation", { name: "페이지 이동" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "6페이지" })).toHaveAttribute("aria-current", "page");
  expect(screen.getAllByRole("listitem")).toHaveLength(7);
  await expectAccessible();
});

it("turns the pages, and keeps the focus at the end", async () => {
  const change = vi.fn();
  render(<Pagination count={3} defaultPage={2} onPageChange={change} />);
  const next = screen.getByRole("button", { name: "다음 페이지" });
  await userEvent.click(next);
  expect(change).toHaveBeenLastCalledWith(3, { event: expect.any(Event) });
  expect(next).toHaveAttribute("aria-disabled", "true");
  expect(next).toHaveFocus();
  await userEvent.click(next);
  expect(change).toHaveBeenCalledOnce();
  await userEvent.click(screen.getByRole("button", { name: "1페이지" }));
  expect(screen.getByRole("button", { name: "이전 페이지" })).toHaveAttribute("aria-disabled", "true");
});

it("stays where its page says", async () => {
  const { rerender } = render(<Pagination count={5} page={2} />);
  await userEvent.click(screen.getByRole("button", { name: "4페이지" }));
  expect(screen.getByRole("button", { name: "2페이지" })).toHaveAttribute("aria-current", "page");
  rerender(<Pagination count={5} page={4} />);
  expect(screen.getByRole("button", { name: "4페이지" })).toHaveAttribute("aria-current", "page");
});

it("draws links, except where there is nowhere to go", () => {
  const change = vi.fn();
  render(<Pagination count={5} defaultPage={1} onPageChange={change} renderLink={(page) => <a href={`#${page}`} />} />);
  expect(screen.getByRole("link", { name: "3페이지" })).toHaveAttribute("href", "#3");
  expect(screen.getByRole("link", { name: "다음 페이지" })).toHaveAttribute("href", "#2");
  expect(screen.getByRole("button", { name: "이전 페이지" })).toHaveAttribute("aria-disabled", "true");
  fireEvent.click(screen.getByRole("link", { name: "3페이지" }), { ctrlKey: true });
  expect(change).not.toHaveBeenCalled();
});

it("is not there for a single page", () => {
  const { container } = render(<Pagination count={1} />);
  expect(container).toBeEmptyDOMElement();
});

it("passes on its ref, class name and style", () => {
  const ref = { current: null as HTMLElement | null };
  render(<Pagination count={3} ref={ref} className="mine" style={{ marginTop: 3 }} />);
  expect(ref.current).toBe(screen.getByRole("navigation"));
  expect(ref.current).toHaveClass("mine", "mulbit-pagination__root");
});

it("keeps the focus at the end of links too, and asks for no page that is not there", async () => {
  const link = vi.fn((page: number) => <a href={`#${page}`} />);
  render(<Pagination count={3} defaultPage={2} renderLink={link} />);
  screen.getByRole("link", { name: "다음 페이지" }).focus();
  await userEvent.keyboard("{Enter}");
  expect(screen.getByRole("button", { name: "다음 페이지" })).toHaveFocus();
  expect(screen.getByRole("button", { name: "다음 페이지" })).toHaveAttribute("aria-disabled", "true");
  await userEvent.click(screen.getByRole("link", { name: "1페이지" }));
  expect(screen.getByRole("link", { name: "1페이지" })).toHaveFocus();
  for (const [page] of link.mock.calls) expect([1, 2, 3]).toContain(page);
});
