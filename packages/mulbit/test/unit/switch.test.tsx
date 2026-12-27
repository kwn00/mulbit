import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { Field } from "../../src/components/field/index.ts";
import { Switch } from "../../src/components/switch/index.ts";
import { expectAccessible } from "./a11y.ts";

afterEach(() => vi.restoreAllMocks());

it("is named by its label alone and described by its description", async () => {
  render(<Switch label="알림 받기" description="새 글이 올라오면 알려드려요" />);
  const control = screen.getByRole("switch", { name: "알림 받기" });
  expect(control).toHaveAccessibleDescription("새 글이 올라오면 알려드려요");
  await expectAccessible();
});

it("turns on and off by its label and by keyboard", async () => {
  const change = vi.fn();
  render(<Switch label="자동 재생" onCheckedChange={(checked) => change(checked)} />);
  const control = screen.getByRole("switch");
  await userEvent.click(screen.getByText("자동 재생"));
  expect(control).toBeChecked();
  control.blur();
  await userEvent.tab();
  expect(control).toHaveFocus();
  await userEvent.keyboard(" ");
  expect(control).not.toBeChecked();
  expect(change.mock.calls).toEqual([[true], [false]]);
});

it("stays as it is while it is controlled, disabled or read-only", async () => {
  const change = vi.fn();
  render(
    <>
      <Switch label="하나" checked={false} onCheckedChange={change} />
      <Switch label="둘" disabled onCheckedChange={change} />
      <Switch label="셋" readOnly defaultChecked onCheckedChange={change} />
    </>,
  );
  for (const control of screen.getAllByRole("switch")) await userEvent.click(control);
  expect(change).toHaveBeenCalledOnce();
  expect(screen.getAllByRole("switch").map((control) => control.getAttribute("aria-checked"))).toEqual(["false", "false", "true"]);
});

it("keeps its own name inside a field", () => {
  render(
    <Field label="알림">
      <Switch label="소리" />
    </Field>,
  );
  expect(screen.getByRole("switch")).toHaveAccessibleName("소리");
});

it("is sent with a form", () => {
  const { container } = render(
    <form>
      <Switch label="하나" name="one" defaultChecked />
      <Switch label="둘" name="two" uncheckedValue="off" />
    </form>,
  );
  expect([...new FormData(container.querySelector("form")!)]).toEqual([["one", "on"], ["two", "off"]]);
});

it("passes on its ref, class name and style, with a label and without", () => {
  const ref = { current: null as HTMLElement | null };
  const { rerender } = render(<Switch ref={ref} label="하나" className="mine" style={{ marginTop: 3 }} />);
  expect(ref.current).toBe(screen.getByRole("switch"));
  expect(ref.current!.closest("label")).toHaveClass("mine");
  rerender(<Switch ref={ref} aria-label="하나" className="mine" style={{ marginTop: 3 }} />);
  expect(screen.getByRole("switch", { name: "하나" })).toHaveClass("mine", "mulbit-switch__control");
  expect(ref.current).toHaveStyle({ marginTop: "3px" });
});

it("goes back with its form, on the screen and in what is sent", async () => {
  const input = { current: null as HTMLInputElement | null };
  render(
    <form>
      <Switch label="알림" name="push" inputRef={input} />
      <button type="reset">처음으로</button>
    </form>,
  );
  const sent = () => new FormData(document.querySelector("form")!).get("push");
  await userEvent.click(screen.getByRole("switch"));
  expect(sent()).toBe("on");
  expect(input.current).toBeChecked();
  await userEvent.click(screen.getByRole("button"));
  expect(screen.getByRole("switch")).not.toBeChecked();
  expect(sent()).toBeNull();
});

/** jsdom has no layout. The switch is 64 by 28 px, its thumb 38 by 24 and the lens 60 by 38. */
function withLayout() {
  const sizes: Record<string, [number, number]> = { track: [64, 28], thumb: [38, 24], lens: [60, 38] };
  const of = (side: 0 | 1) =>
    function (this: HTMLElement) {
      return sizes[/mulbit-switch__(\w+)/.exec(this.className)?.[1] ?? ""]?.[side] ?? 0;
    };
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(of(0));
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(of(1));
}
const press = (node: Element, x: number) => fireEvent.pointerDown(node, { button: 0, buttons: 1, isPrimary: true, pointerId: 1, clientX: x });
const move = (x: number) => fireEvent.pointerMove(document, { buttons: 1, pointerId: 1, clientX: x });
const letGo = () => fireEvent.pointerUp(document, { pointerId: 1 });

it("can be dragged to the other side, and goes back when it is not dragged far enough", async () => {
  withLayout();
  const change = vi.fn();
  render(<Switch aria-label="알림" onCheckedChange={(checked) => change(checked)} />);
  const control = screen.getByRole("switch");
  press(control, 20);
  move(28);
  expect(control).not.toHaveAttribute("data-toward");
  letGo();
  expect(change).not.toHaveBeenCalled();
  press(control, 20);
  move(45);
  expect(control).toHaveAttribute("data-toward", "on");
  // Nothing is decided before it is let go.
  expect(change).not.toHaveBeenCalled();
  letGo();
  expect(change.mock.calls).toEqual([[true]]);
  expect(control).toBeChecked();
  await waitFor(() => expect(control).not.toHaveAttribute("data-toward"));
});

/** Where the thumb is seen, in px from where the page has put it. */
const offset = (control: HTMLElement) => parseFloat(/translate\((.+?)px/.exec(control.style.getPropertyValue("--mulbit-drop-fill"))?.[1] ?? "0");

it("waits where it was put down until the page agrees, and goes back when it does not", async () => {
  withLayout();
  let answer: ((checked: boolean) => void) | undefined;
  const Asking = () => {
    const [checked, setChecked] = useState(false);
    answer = setChecked;
    return <Switch aria-label="알림" checked={checked} />;
  };
  render(<Asking />);
  const control = screen.getByRole("switch");
  const drag = () => {
    press(control, 20);
    move(50);
    letGo();
  };
  drag();
  await new Promise((done) => setTimeout(done, 200));
  expect(control).toHaveAttribute("data-toward", "on");
  expect(offset(control)).toBeCloseTo(22, 0);
  // Nobody has said yes.
  await waitFor(() => expect(control).not.toHaveAttribute("data-toward"));
  await waitFor(() => expect(control).not.toHaveAttribute("data-lifted"));
  drag();
  await new Promise((done) => setTimeout(done, 150));
  act(() => answer!(true));
  // It is there already, and has no way to go.
  await waitFor(() => expect(control).not.toHaveAttribute("data-toward"));
  expect(Math.abs(offset(control))).toBeLessThan(2);
  await waitFor(() => expect(control).not.toHaveAttribute("data-lifted"));
});

it("swims from the side it was on, also when it had not been shown before", async () => {
  const { rerender } = render(<Switch aria-label="알림" checked />);
  withLayout();
  rerender(<Switch aria-label="알림" checked={false} />);
  const control = screen.getByRole("switch");
  await waitFor(() => expect(control).toHaveAttribute("data-lifted"));
  // From the right.
  expect(offset(control)).toBeGreaterThan(0);
});

it("lifts while it or its label is pressed, and not when it cannot be used", async () => {
  withLayout();
  const { rerender } = render(<Switch label="알림" />);
  const lifted = () => screen.getByRole("switch").hasAttribute("data-lifted");
  press(screen.getByText("알림"), 100);
  await waitFor(() => expect(lifted()).toBe(true));
  // From the label it is no drag.
  move(300);
  letGo();
  await waitFor(() => expect(lifted()).toBe(false));
  expect(screen.getByRole("switch")).not.toBeChecked();
  rerender(<Switch label="알림" readOnly />);
  press(screen.getByRole("switch"), 20);
  move(60);
  letGo();
  await new Promise((done) => setTimeout(done, 50));
  expect(lifted()).toBe(false);
  expect(screen.getByRole("switch")).not.toBeChecked();
});
