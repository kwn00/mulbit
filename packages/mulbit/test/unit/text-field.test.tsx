import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import { Popover } from "../../src/components/popover/index.ts";
import { TextField } from "../../src/components/text-field/index.ts";
import { expectAccessible } from "./a11y.ts";

const formValue = (name: string) => new FormData(document.querySelector("form")!).get(name);

it("is named by its label and calls back with the text", async () => {
  const change = vi.fn();
  render(<TextField label="이름" required onValueChange={change} />);
  const input = screen.getByRole("textbox", { name: "이름" });
  expect(input).toBeRequired();
  await userEvent.type(input, "물");
  expect(change).toHaveBeenLastCalledWith("물", expect.objectContaining({ reason: "none" }));
  expect(input).toHaveValue("물");
  await expectAccessible();
});

it("keeps to its value when it is controlled", async () => {
  function Digits() {
    const [value, setValue] = useState("1");
    return <TextField label="번호" value={value} onValueChange={(next) => setValue(next.replace(/\D/g, ""))} clearable />;
  }
  render(<Digits />);
  await userEvent.type(screen.getByRole("textbox"), "a2");
  expect(screen.getByRole("textbox")).toHaveValue("12");
  await userEvent.click(screen.getByRole("button", { name: "지우기" }));
  expect(screen.getByRole("textbox")).toHaveValue("");
});

it("is emptied by its button, which leaves the cursor in it", async () => {
  const change = vi.fn();
  const native = vi.fn();
  render(<TextField label="이름" defaultValue="물빛" clearable onValueChange={change} onChange={native} />);
  await userEvent.click(screen.getByRole("button", { name: "지우기" }));
  const input = screen.getByRole("textbox");
  expect(input).toHaveValue("");
  expect(input).toHaveFocus();
  expect(change).toHaveBeenCalledExactlyOnceWith("", expect.anything());
  expect(native).toHaveBeenCalledOnce();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

it("cannot be emptied when it cannot be changed", () => {
  const { rerender } = render(<TextField label="이름" defaultValue="물빛" clearable disabled />);
  expect(screen.getByRole("textbox")).toBeDisabled();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  rerender(<TextField label="이름" defaultValue="물빛" clearable readOnly />);
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

it("is part of a form and goes back to its first text", async () => {
  render(
    <form>
      <TextField label="이름" name="name" defaultValue="물빛" maxCount={5} />
      <button type="reset">처음으로</button>
    </form>,
  );
  await userEvent.type(screen.getByRole("textbox"), "이");
  expect(formValue("name")).toBe("물빛이");
  await userEvent.click(screen.getByRole("button"));
  expect(formValue("name")).toBe("물빛");
  expect(screen.getByText("2/5")).toBeInTheDocument();
});

it("takes the cursor when it is pressed beside the text", () => {
  render(<TextField label="주소" prefix="https://" />);
  fireEvent.mouseDown(screen.getByText("https://"));
  expect(screen.getByRole("textbox")).toHaveFocus();
});

it("leaves the cursor alone when a popup of its own or another control in it is pressed", async () => {
  render(
    <TextField
      label="주소"
      suffix={
        <>
          <Popover.Root defaultOpen>
            <Popover.Content title="도움말">글을 골라 복사해요</Popover.Content>
          </Popover.Root>
          <span role="checkbox" aria-checked={false} aria-label="기억" tabIndex={0} />
        </>
      }
    />,
  );
  // `false` would mean that the browser is kept from selecting the text.
  expect(fireEvent.mouseDown(await screen.findByText("글을 골라 복사해요"))).toBe(true);
  expect(fireEvent.mouseDown(document.querySelector("[aria-label=기억]")!)).toBe(true);
  expect(screen.getByLabelText("주소")).not.toHaveFocus();
});

it("passes on its ref, class name and attributes", () => {
  const ref = { current: null as HTMLInputElement | null };
  render(<TextField ref={ref} aria-label="메일" type="email" id="mail" className="mine" classNames={{ root: "box" }} size="medium" />);
  expect(ref.current).toBe(screen.getByRole("textbox", { name: "메일" }));
  expect(ref.current).toHaveAttribute("type", "email");
  expect(ref.current).toHaveAttribute("id", "mail");
  expect(ref.current!.closest(".mine")).toHaveClass("mulbit-field__root");
  expect(ref.current!.parentElement).toHaveClass("box", "mulbit-text-field__root--size_medium");
});

it("tells the developer about a field without a name", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  render(<TextField placeholder="이름" />);
  expect(warn).toHaveBeenCalledWith(expect.stringContaining("TextField: give it a `label`"));
  warn.mockRestore();
});
