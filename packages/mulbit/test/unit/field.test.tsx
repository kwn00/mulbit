import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useActionState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { Checkbox } from "../../src/components/checkbox/index.ts";
import { ComboboxField } from "../../src/components/combobox/index.ts";
import { countCharacters, Field, FieldControl } from "../../src/components/field/index.ts";
import { Switch } from "../../src/components/switch/index.ts";
import { enLabels, LabelsProvider } from "../../src/labels.tsx";
import { SearchField } from "../../src/components/search-field/index.ts";
import { TextArea } from "../../src/components/text-area/index.ts";
import { TextField } from "../../src/components/text-field/index.ts";
import { expectAccessible } from "./a11y.ts";

afterEach(() => vi.useRealTimers());

const live = () => document.querySelector("[aria-live]");

it("ties the label, the description and the error to the input", async () => {
  const { rerender } = render(<TextField label="메일" indicator="선택" description="업무용 주소" />);
  const input = screen.getByRole("textbox", { name: "메일" });
  expect(input).toHaveAccessibleDescription("선택 업무용 주소");
  expect(input).not.toHaveAttribute("aria-invalid");
  rerender(<TextField label="메일" indicator="선택" description="업무용 주소" errorMessage="@를 넣어주세요" />);
  expect(input).toHaveAttribute("aria-invalid", "true");
  expect(input).toHaveAccessibleDescription("선택 업무용 주소 @를 넣어주세요");
  // It comes into a region that was there before, so that it is heard.
  expect(live()).toHaveTextContent("@를 넣어주세요");
  await expectAccessible();
});

it("says what is wrong only while it is invalid", () => {
  const { rerender } = render(<TextField label="메일" errorMessage="@를 넣어주세요" invalid={false} />);
  expect(screen.queryByText("@를 넣어주세요")).not.toBeInTheDocument();
  rerender(<TextField label="메일" invalid />);
  expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
});

it("counts, and politely says when it is too much", async () => {
  render(
    <LabelsProvider labels={enLabels}>
      <TextField label="Name" maxCount={3} />
    </LabelsProvider>,
  );
  const input = screen.getByRole("textbox");
  expect(input).toHaveAccessibleDescription("Up to 3 characters");
  await userEvent.type(input, "가나👨‍👩‍👧");
  expect(screen.getByText("3/3")).toBeInTheDocument();
  expect(live()).toBeEmptyDOMElement();
  await userEvent.type(input, "다");
  expect(screen.getByText("4/3")).toBeInTheDocument();
  expect(live()).toHaveTextContent("1 character too many");
  expect(input).toHaveAttribute("aria-invalid", "true");
});

it("names what a label element cannot be tied to", async () => {
  render(
    <Field label="색" group>
      <TextField hideLabel label="빨강" />
    </Field>,
  );
  expect(screen.getByText("색").tagName).toBe("DIV");
  expect(screen.getByRole("textbox", { name: "빨강" })).toBeInTheDocument();
  await expectAccessible();
});

it("passes on its ref, class name and style", () => {
  const ref = { current: null as HTMLDivElement | null };
  render(<Field ref={ref} className="mine" style={{ marginTop: 3 }} />);
  expect(ref.current).toHaveClass("mine", "mulbit-field__root");
  expect(ref.current).toHaveStyle({ marginTop: "3px" });
});

it("says how much is too much at once, and then only when the writing pauses", () => {
  vi.useFakeTimers();
  render(<TextField label="이름" maxCount={3} />);
  const write = (value: string) => fireEvent.change(screen.getByRole("textbox"), { target: { value } });
  const wait = (time: number) => act(() => vi.advanceTimersByTime(time));
  write("가나다라");
  expect(live()).toHaveTextContent("1자를 줄여주세요");
  wait(500);
  write("가나다라마");
  wait(900);
  write("가나다라마바");
  wait(900);
  expect(screen.getByText("6/3")).toBeInTheDocument();
  expect(live()).toHaveTextContent("1자를 줄여주세요");
  wait(200);
  expect(live()).toHaveTextContent("3자를 줄여주세요");
  write("가나다");
  expect(live()).toBeEmptyDOMElement();
});

it("counts for others as it does itself", () => {
  expect(countCharacters("가나👨‍👩‍👧")).toBe(3);
  expect(countCharacters("각".normalize("NFD"))).toBe(1);
  expect(countCharacters("")).toBe(0);
});

it("is tied to a control of one's own, which has its state", async () => {
  const ref = { current: null as HTMLElement | null };
  const { rerender } = render(
    <Field label="태어난 날" name="birthday" description="쿠폰을 보내드려요" errorMessage="날짜를 골라주세요" required>
      <FieldControl ref={ref} render={<input type="date" />} defaultValue="2000-01-01" />
    </Field>,
  );
  const input = screen.getByLabelText(/^태어난 날/);
  expect(input).toBe(ref.current);
  expect(input).toHaveAttribute("type", "date");
  expect(input).toHaveAttribute("name", "birthday");
  expect(input).toHaveValue("2000-01-01");
  expect(input).toHaveAccessibleDescription("쿠폰을 보내드려요 날짜를 골라주세요");
  expect(input).toBeRequired();
  expect(input).toBeInvalid();
  await expectAccessible();
  rerender(
    <Field label="태어난 날" required disabled>
      <FieldControl required={false} />
    </Field>,
  );
  expect(screen.getByRole("textbox")).toBeDisabled();
  expect(screen.getByRole("textbox")).not.toBeRequired();
});

it("starts from what an action gave its form", async () => {
  function Name() {
    const [name, save] = useActionState((_: string, form: FormData) => `${form.get("name")}!`, "물");
    return (
      <form action={save}>
        <TextField label="이름" name="name" defaultValue={name} />
        <button>저장</button>
      </form>
    );
  }
  render(<Name />);
  await userEvent.type(screen.getByRole("textbox"), "빛");
  await userEvent.click(screen.getByRole("button"));
  expect(screen.getByRole("textbox")).toHaveValue("물빛!");
});

it("gives several controls with names of their own an id each", () => {
  render(
    <Field label="알림" description="언제든 바꿀 수 있어요" group>
      <Checkbox label="메일" />
      <Switch label="문자" />
      <Switch label="전화" />
    </Field>,
  );
  const ids = [...document.querySelectorAll("[id]")].map((node) => node.id);
  expect(ids).toEqual([...new Set(ids)]);
  expect(screen.getByRole("checkbox", { name: "메일" })).toBeInTheDocument();
  expect(screen.getByRole("switch", { name: "전화" })).toBeInTheDocument();
});

it.each([
  ["TextField", TextField],
  ["TextArea", TextArea],
  ["SearchField", SearchField],
  ["ComboboxField", ComboboxField],
])("%s gives its theme to the glass around the input", (_, Component) => {
  render(<Component aria-label="이름" variant="glass" data-mulbit-theme="dark" options={[]} />);
  const themed = document.querySelectorAll("[data-mulbit-theme]");
  expect(themed).toHaveLength(1);
  expect(themed[0]).toHaveClass("mulbit-glass");
  expect(themed[0]).toContainElement(document.querySelector("input,textarea"));
});
