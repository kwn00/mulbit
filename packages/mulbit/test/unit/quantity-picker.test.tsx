import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import { QuantityPicker } from "../../src/components/quantity-picker/index.ts";
import { expectAccessible } from "./a11y.ts";

const more = () => screen.getByRole("button", { name: "늘리기" });
const less = () => screen.getByRole("button", { name: "줄이기" });
const input = () => screen.getByRole("textbox");

it("goes up and down between its ends", async () => {
  const change = vi.fn();
  render(<QuantityPicker label="수량" min={1} max={3} onValueChange={change} />);
  expect(screen.getByRole("textbox", { name: "수량" })).toHaveValue("1");
  expect(input()).toHaveAttribute("aria-roledescription", "숫자 입력");
  expect(less()).toHaveAttribute("aria-disabled", "true");
  await userEvent.click(more());
  expect(change).toHaveBeenLastCalledWith(2, expect.objectContaining({ reason: "increment-press" }));
  await userEvent.click(more());
  await userEvent.click(more());
  expect(input()).toHaveValue("3");
  expect(change).toHaveBeenCalledTimes(2);
  expect(more()).toHaveAttribute("aria-disabled", "true");
  await expectAccessible();
});

it("can be written into and is never without a number", async () => {
  const change = vi.fn();
  render(<QuantityPicker label="수량" defaultValue={2} max={20} onValueChange={change} />);
  await userEvent.clear(input());
  expect(input()).toHaveValue("");
  expect(change).not.toHaveBeenCalled();
  await userEvent.tab();
  expect(input()).toHaveValue("2");
  await userEvent.clear(input());
  await userEvent.type(input(), "55");
  await userEvent.tab();
  expect(input()).toHaveValue("20");
  expect(change).toHaveBeenLastCalledWith(20, expect.anything());
});

it("works with the arrow keys", async () => {
  render(<QuantityPicker label="수량" min={0} max={50} step={5} />);
  input().focus();
  await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowDown}");
  expect(input()).toHaveValue("5");
  await userEvent.keyboard("{End}");
  expect(input()).toHaveValue("50");
});

it("keeps to its value when it is controlled", async () => {
  function Even() {
    const [value, setValue] = useState(2);
    return <QuantityPicker label="수량" value={value} onValueChange={(next) => next % 2 === 0 && setValue(next)} />;
  }
  render(<Even />);
  await userEvent.click(more());
  expect(input()).toHaveValue("2");
});

it("is part of a form and goes back to its first number", async () => {
  render(
    <form>
      <QuantityPicker label="수량" name="count" defaultValue={2} />
      <button type="reset">처음으로</button>
    </form>,
  );
  const value = () => new FormData(document.querySelector("form")!).get("count");
  await userEvent.click(more());
  expect(value()).toBe("3");
  await userEvent.click(screen.getByRole("button", { name: "처음으로" }));
  expect(value()).toBe("2");
  expect(input()).toHaveValue("2");
});

it("keeps room for its longest number, and knows how long the one is that is there", async () => {
  const { container, rerender } = render(<QuantityPicker label="수량" max={9999} defaultValue={999} locale="ko-KR" style={{ marginTop: 3 }} />);
  const field = container.querySelector<HTMLElement>(".mulbit-quantity-picker__field")!;
  const digits = () => ["longest", "written"].map((which) => field.style.getPropertyValue(`--mulbit-quantity-picker-${which}`));
  expect(digits()).toEqual(["5", "3"]);
  expect(field).toHaveStyle({ marginTop: "3px" });
  await userEvent.click(more());
  expect(digits()).toEqual(["5", "5"]);
  rerender(<QuantityPicker label="수량" max={9} value={3} />);
  expect(digits()).toEqual(["2", "1"]);
});

it("passes on its ref, name and class name, and can be disabled", async () => {
  const ref = { current: null as HTMLInputElement | null };
  render(<QuantityPicker ref={ref} aria-label="인원" className="mine" disabled defaultValue={3} />);
  expect(ref.current).toBe(screen.getByRole("textbox", { name: "인원" }));
  expect(ref.current).toBeDisabled();
  expect(ref.current!.closest(".mine")).toHaveClass("mulbit-field__root");
  await userEvent.click(more());
  expect(ref.current).toHaveValue("3");
});

it("goes ten steps with Shift, one with Alt, and no further than its ends", async () => {
  const { rerender } = render(<QuantityPicker key="1" label="수량" max={5000} step={50} />);
  const press = async (keys: string) => {
    input().focus();
    await userEvent.keyboard(keys);
    return input();
  };
  expect(await press("{Shift>}{ArrowUp}{/Shift}")).toHaveValue("500");
  expect(await press("{Alt>}{ArrowUp}{/Alt}")).toHaveValue("550");
  rerender(<QuantityPicker key="2" label="수량" min={1} max={6} />);
  expect(await press("{Shift>}{ArrowUp}{/Shift}")).toHaveValue("6");
  rerender(<QuantityPicker key="3" label="수량" largeStep={5} />);
  expect(await press("{Shift>}{ArrowUp}{/Shift}")).toHaveValue("5");
});

it("has no fractions of whole things, but of others", async () => {
  const change = vi.fn();
  const { rerender } = render(<QuantityPicker key="1" label="수량" defaultValue={2} onValueChange={change} />);
  const write = async (text: string) => {
    await userEvent.clear(input());
    await userEvent.type(input(), text);
    await userEvent.tab();
  };
  await write("3.4");
  expect(input()).toHaveValue("3");
  for (const [value] of change.mock.calls) expect(Number.isInteger(value)).toBe(true);
  rerender(<QuantityPicker key="2" label="무게" defaultValue={1} step={0.5} />);
  await write("3.5");
  expect(input()).toHaveValue("3.5");
  rerender(<QuantityPicker key="3" label="무게" defaultValue={1.5} />);
  expect(input()).toHaveValue("1.5");
  rerender(<QuantityPicker key="4" label="무게" defaultValue={1} format={{ minimumFractionDigits: 1 }} />);
  expect(input()).toHaveValue("1.0");
});

it("puts a description of the page's own on its input", () => {
  render(
    <>
      <p id="note">한 번에 열 개까지</p>
      <QuantityPicker aria-label="수량" aria-describedby="note" />
    </>,
  );
  expect(input()).toHaveAccessibleDescription("한 번에 열 개까지");
});
