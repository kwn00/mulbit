import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Checkbox, CheckboxGroup } from "../../src/components/checkbox/index.ts";
import { expectAccessible } from "./a11y.ts";

const states = () => screen.getAllByRole("checkbox").map((each) => each.getAttribute("aria-checked"));

it("is named by its label alone and described by its description", async () => {
  render(<Checkbox label="이용약관에 동의해요" description="꼭 필요해요" />);
  const control = screen.getByRole("checkbox", { name: "이용약관에 동의해요" });
  expect(control).toHaveAccessibleDescription("꼭 필요해요");
  await expectAccessible();
});

it("is checked by its label and by keyboard", async () => {
  const change = vi.fn();
  render(<Checkbox label="약관" onCheckedChange={(checked) => change(checked)} />);
  const control = screen.getByRole("checkbox", { name: "약관" });
  await userEvent.click(screen.getByText("약관"));
  expect(control).toBeChecked();
  control.focus();
  await userEvent.keyboard(" ");
  expect(control).not.toBeChecked();
  expect(change.mock.calls).toEqual([[true], [false]]);
});

it("can stand for a part", async () => {
  render(<Checkbox aria-label="전체" indeterminate />);
  expect(screen.getByRole("checkbox", { name: "전체" })).toHaveAttribute("aria-checked", "mixed");
  await expectAccessible();
});

it("does nothing while it is disabled or read-only", async () => {
  render(
    <>
      <Checkbox label="하나" disabled />
      <Checkbox label="둘" readOnly defaultChecked />
    </>,
  );
  for (const control of screen.getAllByRole("checkbox")) await userEvent.click(control);
  expect(states()).toEqual(["false", "true"]);
});

it("passes on its ref, class name and style, with a label and without", () => {
  const ref = { current: null as HTMLElement | null };
  const { rerender } = render(<Checkbox ref={ref} label="하나" className="mine" />);
  expect(ref.current).toBe(screen.getByRole("checkbox"));
  expect(ref.current!.closest("label")).toHaveClass("mine");
  rerender(<Checkbox ref={ref} aria-label="하나" className="mine" size="large" style={{ marginTop: 3 }} />);
  expect(ref.current).toHaveClass("mine", "mulbit-checkbox__control--size_large");
  expect(ref.current).toHaveStyle({ marginTop: "3px" });
});

it("in a group keeps its own name, adds to one value and is sent with a form", async () => {
  const change = vi.fn();
  const { container } = render(
    <form>
      <CheckboxGroup label="소식" description="언제든 바꿀 수 있어요" name="news" defaultValue={["b"]} onValueChange={(value) => change(value)}>
        <Checkbox value="a" label="공지" />
        <Checkbox value="b" label="이벤트" />
      </CheckboxGroup>
    </form>,
  );
  expect(screen.getByRole("group", { name: "소식" })).toHaveAccessibleDescription("언제든 바꿀 수 있어요");
  await userEvent.click(screen.getByRole("checkbox", { name: "공지" }));
  expect(change).toHaveBeenCalledWith(["b", "a"]);
  expect(new FormData(container.querySelector("form")!).getAll("news")).toEqual(["a", "b"]);
  await expectAccessible();
});

it("has a parent that chooses all and none", async () => {
  render(
    <CheckboxGroup label="약관" allValues={["a", "b"]} defaultValue={["a"]}>
      <Checkbox parent label="모두" />
      <Checkbox value="a" label="하나" />
      <Checkbox value="b" label="둘" />
    </CheckboxGroup>,
  );
  expect(states()).toEqual(["mixed", "true", "false"]);
  await userEvent.click(screen.getByRole("checkbox", { name: "모두" }));
  expect(states()).toEqual(["true", "true", "true"]);
  await userEvent.click(screen.getByRole("checkbox", { name: "모두" }));
  expect(states()).toEqual(["false", "false", "false"]);
});

it("takes size and tone from its group, unless it has its own", () => {
  render(
    <CheckboxGroup label="약관" size="large" tone="neutral">
      <Checkbox value="a" label="하나" />
      <Checkbox value="b" label="둘" size="medium" />
    </CheckboxGroup>,
  );
  const [first, second] = screen.getAllByRole("checkbox");
  expect(first).toHaveClass("mulbit-checkbox__control--size_large", "mulbit-checkbox__control--tone_neutral");
  expect(second).toHaveClass("mulbit-checkbox__control--size_medium", "mulbit-checkbox__control--tone_neutral");
});

it("shows and reads out what is wrong with a group", async () => {
  render(
    <CheckboxGroup label="약관" errorMessage="하나를 골라 주세요">
      <Checkbox value="a" label="하나" />
    </CheckboxGroup>,
  );
  expect(screen.getByRole("group")).toHaveAccessibleDescription("하나를 골라 주세요");
  expect(screen.getByRole("checkbox")).toBeInvalid();
  await expectAccessible();
});

it("goes back with its form, on the screen and in what is sent", async () => {
  render(
    <form>
      <Checkbox label="약관" name="terms" />
      <Checkbox label="소식" name="news" defaultChecked />
      <CheckboxGroup label="요일" name="days" defaultValue={["a"]}>
        <Checkbox value="a" label="월" />
        <Checkbox value="b" label="화" />
      </CheckboxGroup>
      <button type="reset">처음으로</button>
    </form>,
  );
  const sent = () => [...new FormData(document.querySelector("form")!)].join(" ");
  for (const control of screen.getAllByRole("checkbox")) await userEvent.click(control);
  expect(states()).toEqual(["true", "false", "false", "true"]);
  expect(sent()).toBe("terms,on days,b");
  await userEvent.click(screen.getByRole("button"));
  expect(states()).toEqual(["false", "true", "true", "false"]);
  expect(sent()).toBe("news,on days,a");
});

it("sends what it shows when its form is reset but its value is somebody else's", async () => {
  render(
    <form>
      <Checkbox label="약관" name="terms" checked />
      <button type="reset">처음으로</button>
    </form>,
  );
  await userEvent.click(screen.getByRole("button"));
  expect(states()).toEqual(["true"]);
  expect(new FormData(document.querySelector("form")!).get("terms")).toBe("on");
});

it("stays as it is when a change is refused", async () => {
  render(<Checkbox label="약관" onCheckedChange={(_, details) => details.cancel()} />);
  await userEvent.click(screen.getByRole("checkbox"));
  expect(states()).toEqual(["false"]);
});

it("has a hidden input without a size, which can make no page longer, until something is wrong with it", () => {
  render(<Checkbox aria-label="동의" name="agree" required />);
  const input = document.querySelector("input")!;
  expect([input.style.width, input.style.height]).toEqual(["0px", "0px"]);
  input.checkValidity();
  expect([input.style.width, input.style.height]).toEqual(["1px", "1px"]);
});
