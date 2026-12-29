import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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

/** A finger on a button of the picker, and what the browser makes of it. */
function finger(node: Element, id = 5) {
  const send = (type: "pointerDown" | "pointerMove" | "pointerUp" | "pointerCancel", y = 0) =>
    fireEvent[type](node, { pointerId: id, pointerType: "touch", isPrimary: id === 5, button: 0, clientX: 10, clientY: y });
  return {
    down: () => send("pointerDown"),
    move: (y: number) => send("pointerMove", y),
    taken: () => send("pointerCancel"),
    /** With the click that comes after it, unless the finger has gone elsewhere. */
    up(isTap = true) {
      send("pointerUp");
      if (isTap) fireEvent.click(node, { detail: 1 });
    },
  };
}
const after = (ms: number) => new Promise((done) => setTimeout(done, ms));

it("does not count a finger that comes down on a button and scrolls the page", async () => {
  const [change, commit] = [vi.fn(), vi.fn()];
  render(<QuantityPicker label="수량" defaultValue={2} max={10} onValueChange={change} onValueCommitted={commit} />);
  for (const rest of [0, 150, 300]) {
    const touch = finger(more());
    touch.down();
    await after(rest);
    touch.move(-6);
    touch.move(-40);
    touch.taken();
    // It has been taken away, and no step comes any more, nor one that is told of later.
    await after(150);
    fireEvent.pointerUp(document.body, { pointerId: 9, pointerType: "touch" });
  }
  expect(input()).toHaveValue("2");
  expect(change).not.toHaveBeenCalled();
  expect(commit).not.toHaveBeenCalled();
});

it("goes one step with each tap, and on and on under a finger that rests, which is told as one change", async () => {
  const [change, commit, pressed] = [vi.fn(), vi.fn(), vi.fn()];
  render(
    <div onClickCapture={pressed}>
      <QuantityPicker label="수량" defaultValue={2} max={10} onValueChange={change} onValueCommitted={commit} />
    </div>,
  );
  // A mouse before it, as on a computer with both.
  await userEvent.click(more());
  expect(commit).toHaveBeenLastCalledWith(3, expect.anything());
  for (const value of [4, 5]) {
    const touch = finger(more());
    touch.down();
    touch.up();
    expect(input()).toHaveValue(`${value}`);
    expect(commit).toHaveBeenLastCalledWith(value, expect.objectContaining({ reason: "increment-press" }));
  }
  expect(commit).toHaveBeenCalledTimes(3);
  // The page hears of the presses that there have been.
  expect(pressed).toHaveBeenCalledTimes(3);
  const [touch, other] = [finger(less()), finger(less(), 6)];
  touch.down();
  other.down();
  await waitFor(() => expect(Number((input() as HTMLInputElement).value)).toBeLessThan(4));
  expect(commit).toHaveBeenCalledTimes(3);
  touch.up();
  const { value } = input() as HTMLInputElement;
  expect(commit).toHaveBeenCalledTimes(4);
  expect(commit).toHaveBeenLastCalledWith(Number(value), expect.objectContaining({ reason: "decrement-press" }));
  await after(150);
  expect(input()).toHaveValue(value);
  expect(pressed).toHaveBeenCalledTimes(4);
});

it("lets a finger go when a mouse comes, and counts what a page makes of a touch", async () => {
  const commit = vi.fn();
  render(<QuantityPicker label="수량" defaultValue={2} max={90} onValueCommitted={commit} />);
  const touch = finger(more());
  touch.down();
  await waitFor(() => expect(input()).not.toHaveValue("2"));
  await userEvent.click(less());
  const { value } = input() as HTMLInputElement;
  await after(150);
  touch.up(false);
  expect(input()).toHaveValue(value);
  expect(commit).toHaveBeenLastCalledWith(Number(value), expect.anything());
  // Some pages turn each touch into a click of their own.
  const other = finger(more());
  other.down();
  other.up(false);
  (more() as HTMLElement).click();
  await waitFor(() => expect(input()).toHaveValue(`${Number(value) + 1}`));
});

it("tells what it has come to when a finger rests until its end, slips off or is taken away", async () => {
  const commit = vi.fn();
  render(<QuantityPicker label="수량" defaultValue={2} max={4} onValueCommitted={commit} />);
  const touch = finger(more());
  touch.down();
  await waitFor(() => expect(commit).toHaveBeenCalledWith(4, expect.anything()));
  touch.up();
  expect(commit).toHaveBeenCalledOnce();
  for (const leave of ["move", "taken"] as const) {
    commit.mockClear();
    const back = finger(less());
    back.down();
    await waitFor(() => expect(input()).not.toHaveValue("4"));
    if (leave === "move") {
      back.move(60);
      expect(commit).toHaveBeenCalledOnce();
      back.up(false);
    } else back.taken();
    expect(commit).toHaveBeenCalledOnce();
    // Neither stops the next tap from being one.
    fireEvent.click(more(), { detail: 0 });
    fireEvent.click(more(), { detail: 0 });
    fireEvent.click(more(), { detail: 0 });
    fireEvent.click(more(), { detail: 0 });
    expect(input()).toHaveValue("4");
  }
});

it("does nothing under a finger while it is disabled or only to be read", async () => {
  const change = vi.fn();
  const { rerender } = render(<QuantityPicker label="수량" defaultValue={2} disabled onValueChange={change} />);
  const rest = async () => {
    const touch = finger(more());
    touch.down();
    await after(500);
    touch.up();
  };
  await rest();
  rerender(<QuantityPicker label="수량" defaultValue={2} readOnly onValueChange={change} />);
  await rest();
  expect(change).not.toHaveBeenCalled();
});

it("sends with Enter the number that then is in the field", async () => {
  const change = vi.fn();
  const commit = vi.fn();
  const left = vi.fn();
  const sent: unknown[] = [];
  render(
    <form
      onBlur={left}
      onSubmit={(event) => {
        event.preventDefault();
        sent.push([new FormData(event.currentTarget).get("count"), (input() as HTMLInputElement).value]);
      }}
    >
      <QuantityPicker label="수량" name="count" min={1} max={10} defaultValue={2} onValueChange={(value) => change(value)} onValueCommitted={(value) => commit(value)} />
      <button type="submit">주문하기</button>
    </form>,
  );
  for (const [typed, number] of [["99", 10], ["0", 1], ["3.6", 4], ["", 4], ["7", 7]] as const) {
    await userEvent.clear(input());
    if (typed) await userEvent.type(input(), typed);
    await userEvent.type(input(), "{Enter}");
    expect(sent.pop()).toEqual([`${number}`, `${number}`]);
  }
  expect(commit.mock.calls.flat()).toEqual([10, 1, 4, 7]);
  // Once for each, however it is written: 99 is still 10, and so is what is put right at the end.
  expect(change.mock.calls.flat()).toEqual([9, 10, 1, 3, 4, 7]);
  expect(input()).toHaveFocus();
  expect(left).not.toHaveBeenCalled();
  // There is nothing new to tell.
  await userEvent.type(input(), "{Enter}");
  expect(commit).toHaveBeenCalledTimes(4);
});

it("leaves the Enter alone that ends a syllable", async () => {
  render(<QuantityPicker label="수량" max={10} defaultValue={2} />);
  await userEvent.clear(input());
  await userEvent.type(input(), "99");
  fireEvent.keyDown(input(), { key: "Enter", isComposing: true });
  fireEvent.keyDown(input(), { key: "Enter", keyCode: 229 });
  expect(input()).toHaveValue("99");
  fireEvent.keyDown(input(), { key: "Enter" });
  expect(input()).toHaveValue("10");
});

it("tells of one number once when the field is left", async () => {
  const change = vi.fn();
  render(<QuantityPicker label="수량" min={1} max={10} defaultValue={2} onValueChange={(value) => change(value)} />);
  await userEvent.clear(input());
  await userEvent.type(input(), "99");
  await userEvent.tab();
  expect(change.mock.calls.flat()).toEqual([9, 10]);
});
