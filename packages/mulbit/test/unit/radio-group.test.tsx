import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import { RadioGroup, RadioGroupItem, type RadioGroupProps } from "../../src/components/radio-group/index.ts";
import { expectAccessible } from "./a11y.ts";

const Example = (props: Partial<RadioGroupProps>) => (
  <RadioGroup label="백업 주기" {...props}>
    <RadioGroupItem value="day" label="매일" description="밤사이에 해요" />
    <RadioGroupItem value="week" label="매주" />
    <RadioGroupItem value="month" label="매달" disabled />
    <RadioGroupItem value="never" label="하지 않음" />
  </RadioGroup>
);

it("has names for the group and for each item", async () => {
  render(<Example description="와이파이에서만 해요" required />);
  const group = screen.getByRole("radiogroup", { name: /^백업 주기/ });
  expect(group).toHaveAccessibleDescription("와이파이에서만 해요");
  expect(group).toBeRequired();
  expect(screen.getAllByRole("radio").map((each) => each.getAttribute("aria-labelledby"))).toHaveLength(4);
  for (const name of ["매일", "매주", "매달", "하지 않음"]) expect(screen.getByRole("radio", { name })).toBeInTheDocument();
  expect(screen.getByRole("radio", { name: "매일" })).toHaveAccessibleDescription(/밤사이에 해요/);
  const ids = [...document.querySelectorAll("[id]")].map((each) => each.id);
  expect(new Set(ids).size).toBe(ids.length);
  await expectAccessible();
});

it("chooses by label and by arrow keys, past what is disabled", async () => {
  const change = vi.fn();
  render(<Example defaultValue="day" onValueChange={(value) => change(value)} />);
  await userEvent.click(screen.getByText("매주"));
  expect(screen.getByRole("radio", { name: "매주" })).toBeChecked();
  await userEvent.keyboard("{Shift>}{Tab}{/Shift}{Tab}");
  expect(screen.getByRole("radio", { name: "매주" })).toHaveFocus();
  await userEvent.keyboard("{ArrowDown}");
  expect(screen.getByRole("radio", { name: "하지 않음" })).toBeChecked();
  expect(change.mock.calls).toEqual([["week"], ["never"]]);
});

it("can be controlled", async () => {
  function Controlled() {
    const [value, setValue] = useState("day");
    return <Example value={value} onValueChange={(next) => next !== "never" && setValue(next)} />;
  }
  render(<Controlled />);
  await userEvent.click(screen.getByRole("radio", { name: "하지 않음" }));
  expect(screen.getByRole("radio", { name: "매일" })).toBeChecked();
  await userEvent.click(screen.getByRole("radio", { name: "매주" }));
  expect(screen.getByRole("radio", { name: "매주" })).toBeChecked();
});

it("is sent with a form", () => {
  const { container } = render(
    <form>
      <Example name="backup" defaultValue="week" />
    </form>,
  );
  expect([...new FormData(container.querySelector("form")!)]).toEqual([["backup", "week"]]);
});

it("does nothing while it is disabled, and says what is wrong", async () => {
  const { rerender } = render(<Example disabled />);
  await userEvent.click(screen.getByText("매일"));
  expect(screen.getByRole("radio", { name: "매일" })).not.toBeChecked();
  rerender(<Example errorMessage="하나를 골라 주세요" />);
  expect(screen.getByRole("radiogroup")).toHaveAccessibleDescription("하나를 골라 주세요");
  expect(screen.getByRole("radiogroup")).toBeInvalid();
});

it("passes on refs, class names and styles", () => {
  const group = { current: null as HTMLDivElement | null };
  const item = { current: null as HTMLElement | null };
  const { container } = render(
    <RadioGroup ref={group} className="mine" style={{ marginTop: 3 }} aria-label="보기">
      <RadioGroupItem ref={item} value="a" aria-label="하나" className="one" />
    </RadioGroup>,
  );
  expect(container.firstElementChild).toHaveClass("mine");
  expect(container.firstElementChild).toHaveStyle({ marginTop: "3px" });
  expect(group.current).toBe(screen.getByRole("radiogroup", { name: "보기" }));
  expect(item.current).toBe(screen.getByRole("radio", { name: "하나" }));
  expect(item.current!.parentElement).toHaveClass("one");
});

it("goes back with its form, on the screen and in what is sent", async () => {
  render(
    <form>
      <Example name="backup" defaultValue="week" />
      <RadioGroup label="알림" name="alarm">
        <RadioGroupItem value="on" label="받기" />
      </RadioGroup>
      <button type="reset">처음으로</button>
    </form>,
  );
  const sent = () => [...new FormData(document.querySelector("form")!)].join(" ");
  await userEvent.click(screen.getByRole("radio", { name: "매일" }));
  await userEvent.click(screen.getByRole("radio", { name: "받기" }));
  expect(sent()).toBe("backup,day alarm,on");
  await userEvent.click(screen.getByRole("button"));
  expect(screen.getByRole("radio", { checked: true })).toHaveAccessibleName("매주");
  expect(sent()).toBe("backup,week");
});
