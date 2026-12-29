import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { memo, type ReactNode, StrictMode, useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { ActionButton } from "../../src/components/action-button/index.ts";
import { Checkbox, CheckboxGroup } from "../../src/components/checkbox/index.ts";
import { Chip, ChipGroup, ChipGroupItem, ToggleChip } from "../../src/components/chip/index.ts";
import { ComboboxField } from "../../src/components/combobox/index.ts";
import { DateField } from "../../src/components/date-field/index.ts";
import { FloatingActionButton } from "../../src/components/floating-action-button/index.ts";
import { QuantityPicker } from "../../src/components/quantity-picker/index.ts";
import { RadioGroup, RadioGroupItem } from "../../src/components/radio-group/index.ts";
import { SegmentedControl, SegmentedControlItem } from "../../src/components/segmented-control/index.ts";
import { SelectField } from "../../src/components/select/index.ts";
import { Slider } from "../../src/components/slider/index.ts";
import { Switch } from "../../src/components/switch/index.ts";
import { TextArea } from "../../src/components/text-area/index.ts";
import { TextField } from "../../src/components/text-field/index.ts";
import { ToggleButton } from "../../src/components/toggle-button/index.ts";
import { expectAccessible } from "./a11y.ts";

afterEach(() => vi.restoreAllMocks());

const options = [{ value: "a", label: "서울" }, { value: "b", label: "부산" }];
/** It never renders again by itself, as what is passed down as `children` does not. */
const Inputs = memo(() => (
  <>
    <TextField label="이름" name="name" defaultValue="윤슬" clearable />
    <TextArea label="글" name="text" defaultValue="물" />
    <Switch label="메일" name="mail" required />
    <Checkbox label="동의" name="agree" defaultChecked />
    <CheckboxGroup label="여럿" name="several" defaultValue={["a"]}>
      <Checkbox value="a" label="가" />
    </CheckboxGroup>
    <RadioGroup label="방" name="room" defaultValue="sea">
      <RadioGroupItem value="sea" label="바다" />
      <RadioGroupItem value="garden" label="정원" />
    </RadioGroup>
    <SegmentedControl aria-label="기간" name="term" defaultValue="week">
      <SegmentedControlItem value="week">주간</SegmentedControlItem>
      <SegmentedControlItem value="month">월간</SegmentedControlItem>
    </SegmentedControl>
    <ChipGroup aria-label="요일" name="day" defaultValue="sat">
      <ChipGroupItem value="sat">토요일</ChipGroupItem>
      <ChipGroupItem value="sun">일요일</ChipGroupItem>
    </ChipGroup>
    <ToggleChip>조용한 방</ToggleChip>
    <ToggleButton>알림</ToggleButton>
    <QuantityPicker label="인원" name="people" min={1} defaultValue={2} />
    <Slider label="예산" name="budget" defaultValue={40} />
    <SelectField label="도시" name="city" defaultValue="a" options={options} />
    <ComboboxField label="역" name="station" defaultValue="a" options={options} />
    <DateField label="날" name="date" defaultValue="2026-12-24" />
  </>
));

const everything = () => [
  screen.getByRole("textbox", { name: "이름" }), screen.getByRole("textbox", { name: "글" }), screen.getByRole("switch"),
  ...screen.getAllByRole("checkbox"), ...screen.getAllByRole("radio"), screen.getByRole("button", { name: "조용한 방" }), screen.getByRole("button", { name: "알림" }),
  screen.getByRole("textbox", { name: "인원" }), screen.getByRole("button", { name: "늘리기" }), screen.getByRole("slider"), ...screen.getAllByRole("combobox"),
];
const isOff = (node: HTMLElement) => node.matches(":disabled,[aria-disabled=true]");
const values = () => [...screen.getAllByRole("switch"), ...screen.getAllByRole("checkbox"), ...screen.getAllByRole("radio")].map((node) => node.getAttribute("aria-checked"))
  .concat(screen.getAllByRole("button", { pressed: false }).map((node) => node.textContent), screen.getByRole<HTMLInputElement>("textbox", { name: "인원" }).value);
const sent = () => Array.from(new FormData(document.querySelector("form")!).keys());

it("turns off all inputs in a fieldset that is disabled, and turns them on again with it", async () => {
  let lock: (off: boolean) => void;
  function Form({ children }: { children: ReactNode }) {
    const [off, setOff] = useState(true);
    lock = setOff;
    return (
      <form>
        <fieldset disabled={off}>{children}</fieldset>
      </form>
    );
  }
  render(<Form><Inputs /></Form>, { wrapper: StrictMode });
  const press = async () => {
    for (const node of [...screen.getAllByRole("switch"), ...screen.getAllByRole("checkbox"), ...screen.getAllByRole("radio"), screen.getByRole("button", { name: "늘리기" })]) {
      fireEvent.click(node);
      act(() => node.focus());
      fireEvent.keyDown(node, { key: " " });
      fireEvent.keyUp(node, { key: " " });
    }
  };
  expect(everything().filter((node) => !isOff(node))).toEqual([]);
  expect(sent()).toEqual([]);
  expect(document.querySelector("form")!.checkValidity()).toBe(true);
  // What only looks otherwise while it is disabled knows it too.
  expect(screen.getByRole("button", { name: "알림" }).className).toContain("disabled");
  expect(screen.getByText("이름")).toHaveAttribute("data-disabled");
  const before = values();
  await press();
  expect(values()).toEqual(before);
  await expectAccessible();

  await act(async () => lock(false));
  expect(everything().filter(isOff)).toEqual([]);
  expect(sent()).toEqual(["name", "text", "agree", "several", "room", "term", "day", "people", "budget", "city", "station", "date"]);
  await press();
  expect(values()).not.toEqual(before);

  await act(async () => lock(true));
  expect(everything().filter((node) => !isOff(node))).toEqual([]);
});

it("lets buttons in a fieldset that is disabled look like it, but for a link and for the one at work", () => {
  render(
    <fieldset disabled>
      <ActionButton>취소</ActionButton>
      <FloatingActionButton icon={null} label="쓰기" />
      <ActionButton loading>보내기</ActionButton>
      <ActionButton render={<a href="/help" />}>도움말</ActionButton>
    </fieldset>,
  );
  for (const name of ["취소", "쓰기"]) expect(screen.getByRole("button", { name })).toHaveAttribute("data-disabled");
  expect(screen.getByRole("button", { name: /보내기/ })).not.toHaveAttribute("data-disabled");
  expect(screen.getByRole("link")).not.toHaveAttribute("aria-disabled");
});

it("goes by every fieldset around it, and leaves what is in the first legend of one alone", async () => {
  const Nested = ({ outer = false, inner = false }) => (
    <fieldset disabled={outer}>
      <legend>
        <Switch label="첫 이름" />
      </legend>
      <legend>
        <Switch label="둘째 이름" />
      </legend>
      <fieldset disabled={inner}>
        <legend>
          <Switch label="안쪽 이름" />
        </legend>
        <div>
          <Switch label="안쪽" />
        </div>
      </fieldset>
    </fieldset>
  );
  const { rerender } = render(<Nested outer />);
  const off = () => screen.getAllByRole("switch").filter(isOff).map((node) => node.closest("label")!.textContent);
  expect(off()).toEqual(["둘째 이름", "안쪽 이름", "안쪽"]);
  await act(async () => rerender(<Nested inner />));
  expect(off()).toEqual(["안쪽"]);
  await act(async () => rerender(<Nested outer inner />));
  expect(off()).toEqual(["둘째 이름", "안쪽 이름", "안쪽"]);
  await act(async () => rerender(<Nested />));
  expect(off()).toEqual([]);
});

it("stays disabled by itself in a fieldset that is not", async () => {
  render(
    <fieldset>
      <Switch label="메일" disabled />
      <TextField label="이름" disabled />
    </fieldset>,
  );
  expect(screen.getByRole("switch")).toHaveAttribute("aria-disabled", "true");
  expect(screen.getByRole("textbox")).toBeDisabled();
});

it("turns off a chip that is a button, and no link", () => {
  render(
    <fieldset disabled>
      <Chip>추천</Chip>
      <Chip onRemove={() => {}}>서울</Chip>
      <Chip render={<a href="#more" />}>더 보기</Chip>
    </fieldset>,
  );
  expect(screen.getByRole("button", { name: "추천" })).toHaveAttribute("data-disabled");
  expect(screen.getByText("서울").closest("[data-removable]")).toHaveAttribute("data-disabled");
  expect(screen.getByRole("link")).not.toHaveAttribute("aria-disabled");
});

it("watches nothing on a page without a fieldset", () => {
  const observe = vi.spyOn(MutationObserver.prototype, "observe");
  render(<Checkbox label="동의" />);
  expect(observe).not.toHaveBeenCalled();
  render(
    <fieldset>
      <Checkbox label="동의" />
    </fieldset>,
  );
  expect(observe).toHaveBeenCalledTimes(1);
});

it("can be drawn on a server, and is turned off as soon as the page is alive", async () => {
  const errors = vi.spyOn(console, "error").mockImplementation(() => {});
  const page = <fieldset disabled><Switch label="메일" /><Slider label="예산" /></fieldset>;
  const place = document.body.appendChild(document.createElement("div"));
  place.innerHTML = renderToString(page);
  const root = await act(async () => hydrateRoot(place, page));
  expect(screen.getByRole("switch")).toHaveAttribute("aria-disabled", "true");
  expect(screen.getByRole("slider")).toBeDisabled();
  expect(errors).not.toHaveBeenCalled();
  await act(async () => root.unmount());
  place.remove();
});

it("does not send a required input that is turned off, and does not wait for it", async () => {
  const submit = vi.fn((event: Event) => event.preventDefault());
  render(
    <form>
      <fieldset disabled><RadioGroup label="방" name="room" required><RadioGroupItem value="sea" label="바다" /></RadioGroup></fieldset>
      <button type="submit">보내기</button>
    </form>,
  );
  document.querySelector("form")!.addEventListener("submit", submit);
  await userEvent.click(screen.getByRole("button", { name: "보내기" }));
  expect(submit).toHaveBeenCalledTimes(1);
});
