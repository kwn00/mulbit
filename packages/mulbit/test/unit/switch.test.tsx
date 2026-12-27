import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Field } from "../../src/components/field/index.ts";
import { Switch } from "../../src/components/switch/index.ts";
import { expectAccessible } from "./a11y.ts";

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
