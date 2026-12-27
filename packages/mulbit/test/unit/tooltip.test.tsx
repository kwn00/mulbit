import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { ActionButton } from "../../src/components/action-button/index.ts";
import { Tooltip, TooltipProvider } from "../../src/components/tooltip/index.ts";
import { expectAccessible } from "./a11y.ts";

afterEach(() => void vi.restoreAllMocks());

it("describes what has the focus, and Escape closes it", async () => {
  render(
    <Tooltip content="굵게 (⌘B)">
      <ActionButton icon={<svg />} aria-label="굵게" />
    </Tooltip>,
  );
  const button = screen.getByRole("button", { name: "굵게" });
  expect(button).not.toHaveAttribute("aria-describedby");
  await userEvent.tab();
  expect(await screen.findByRole("tooltip")).toHaveTextContent("굵게 (⌘B)");
  expect(button).toHaveFocus();
  expect(button).toHaveAccessibleName("굵게");
  expect(button).toHaveAccessibleDescription("굵게 (⌘B)");
  await expectAccessible();
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
  expect(button).not.toHaveAttribute("aria-describedby");
});

it("opens when the pointer rests on it, and leaves the button its press", async () => {
  const press = vi.fn();
  render(
    <TooltipProvider delay={0}>
      <Tooltip content="새 메모">
        <ActionButton onClick={press}>추가</ActionButton>
      </Tooltip>
    </TooltipProvider>,
  );
  const button = screen.getByRole("button", { name: "추가" });
  await userEvent.hover(button);
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
  await userEvent.click(button);
  expect(press).toHaveBeenCalledOnce();
  await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
});

it("does not open without content or when it is disabled", async () => {
  render(
    <>
      <Tooltip content="">
        <button type="button">하나</button>
      </Tooltip>
      <Tooltip content="둘" disabled>
        <button type="button">둘</button>
      </Tooltip>
    </>,
  );
  await userEvent.tab();
  await userEvent.tab();
  expect(screen.getByRole("button", { name: "둘" })).toHaveFocus();
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
});

it("warns when nothing else names the element", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  render(
    <Tooltip content="굵게">
      <button type="button">
        <svg />
      </button>
    </Tooltip>,
  );
  await userEvent.tab();
  await screen.findByRole("tooltip");
  expect(warn).toHaveBeenCalledWith(expect.stringContaining("Tooltip"));
});

it("can be controlled, and passes on its ref and class name", async () => {
  const ref = { current: null as HTMLDivElement | null };
  const change = vi.fn();
  render(
    <Tooltip content="설명" open onOpenChange={change} ref={ref} className="mine">
      <button type="button">버튼</button>
    </Tooltip>,
  );
  expect(ref.current).toBe(await screen.findByRole("tooltip"));
  expect(ref.current).toHaveClass("mine", "mulbit-tooltip__popup");
  await userEvent.tab();
  await userEvent.keyboard("{Escape}");
  expect(change).toHaveBeenLastCalledWith(false, expect.objectContaining({ reason: "escape-key" }));
  expect(screen.getByRole("tooltip")).toBeInTheDocument();
});

it("does not warn about an input with a label, and adds to what describes it already", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  render(
    <>
      <label>
        이름
        <Tooltip content="두 글자부터 쓸 수 있어요">
          <input aria-describedby="hint" />
        </Tooltip>
      </label>
      <p id="hint">다른 사람에게도 보여요</p>
    </>,
  );
  const input = screen.getByRole("textbox");
  expect(input).toHaveAccessibleDescription("다른 사람에게도 보여요");
  await userEvent.tab();
  await screen.findByRole("tooltip");
  expect(input).toHaveAccessibleDescription("다른 사람에게도 보여요 두 글자부터 쓸 수 있어요");
  expect(warn).not.toHaveBeenCalled();
});
