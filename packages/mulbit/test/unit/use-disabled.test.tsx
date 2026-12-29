import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { cloneElement, memo, type ReactElement, type ReactNode, StrictMode, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ActionButton } from "../../src/components/action-button/index.ts";
import { Calendar } from "../../src/components/calendar/index.ts";
import { Checkbox, CheckboxGroup } from "../../src/components/checkbox/index.ts";
import { Chip, ChipGroup, ChipGroupItem, ToggleChip } from "../../src/components/chip/index.ts";
import { ComboboxField } from "../../src/components/combobox/index.ts";
import { DateField } from "../../src/components/date-field/index.ts";
import { Field, FieldControl } from "../../src/components/field/index.ts";
import { FloatingActionButton } from "../../src/components/floating-action-button/index.ts";
import { QuantityPicker } from "../../src/components/quantity-picker/index.ts";
import { RadioGroup, RadioGroupItem } from "../../src/components/radio-group/index.ts";
import { SegmentedControl, SegmentedControlItem } from "../../src/components/segmented-control/index.ts";
import { SearchField } from "../../src/components/search-field/index.ts";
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

/** Locks what is in it, and unlocks it again. */
let lock: (off: boolean) => void;
function Lock({ children, off: first = true }: { children: ReactNode; off?: boolean }) {
  const [off, setOff] = useState(first);
  lock = setOff;
  return <fieldset disabled={off}>{children}</fieldset>;
}

describe("what the browser turns off by itself can have the focus as soon as the page has turned its fieldset on", () => {
  type Draw = (ref: (node: HTMLElement | null) => void) => ReactElement;
  it.each<[string, Draw]>([
    ["TextField", (ref) => <TextField label="이름" ref={ref} />],
    ["TextArea", (ref) => <TextArea label="글" ref={ref} />],
    ["SearchField", (ref) => <SearchField label="찾기" ref={ref} />],
    ["SelectField", (ref) => <SelectField label="도시" options={options} ref={ref} />],
    ["ComboboxField", (ref) => <ComboboxField label="역" options={options} ref={ref} />],
    ["DateField", (ref) => <DateField label="날" ref={ref} />],
    ["QuantityPicker", (ref) => <QuantityPicker label="인원" ref={ref} />],
    ["FieldControl", (ref) => <Field label="시각"><FieldControl ref={ref} /></Field>],
    ["ActionButton", (ref) => <ActionButton ref={ref}>취소</ActionButton>],
    ["FloatingActionButton", (ref) => <FloatingActionButton icon={null} label="쓰기" ref={ref} />],
    ["Chip", (ref) => <Chip ref={ref}>추천</Chip>],
    ["Chip with a button to remove it", (ref) => <Chip onRemove={() => {}} ref={ref}>서울</Chip>],
    ["ToggleChip", (ref) => <ToggleChip ref={ref}>조용한 방</ToggleChip>],
    ["ToggleButton", (ref) => <ToggleButton ref={ref}>알림</ToggleButton>],
    ["ChipGroupItem", (ref) => <ChipGroup multiple aria-label="요일"><ChipGroupItem value="sat" ref={ref}>토요일</ChipGroupItem></ChipGroup>],
  ])("%s", async (_name, draw) => {
    let node: HTMLElement | null = null;
    const drawn = draw((each) => void (node = each));
    let tell: (error: string) => void;
    function Page() {
      const [error, setError] = useState("");
      tell = setError;
      useEffect(() => void (error && node!.focus()), [error]);
      return drawn;
    }
    render(<Lock><Page /></Lock>);
    expect(node).toBeDisabled();
    act(() => node!.focus());
    expect(node).not.toHaveFocus();
    // Nobody has told us of it yet.
    act(() => {
      flushSync(() => lock(false));
      node!.focus();
    });
    expect(node).toHaveFocus();
    act(() => node!.blur());
    await act(async () => lock(true));
    act(() => {
      lock(false);
      tell("이미 있는 주소예요");
    });
    expect(node).toHaveFocus();
    await act(async () => {});
    expect(node).toHaveFocus();
  });

  it("Slider", () => {
    render(<Lock><Slider label="예산" /></Lock>);
    act(() => {
      flushSync(() => lock(false));
      screen.getByRole("slider").focus();
    });
    expect(screen.getByRole("slider")).toHaveFocus();
  });
});

it("does not let the button that sends look disabled in the moment its work is done", async () => {
  const Form = ({ sending }: { sending: boolean }) => <fieldset disabled={sending}><ActionButton loading={sending}>보내기</ActionButton></fieldset>;
  const { rerender } = render(<Form sending />);
  await act(async () => {});
  rerender(<Form sending={false} />);
  expect(screen.getByRole("button")).not.toHaveAttribute("data-disabled");
  rerender(<Form sending />);
  await act(async () => {});
  rerender(<fieldset disabled><ActionButton loading={false}>보내기</ActionButton></fieldset>);
  expect(screen.getByRole("button")).toHaveAttribute("data-disabled");
});

it("does not take a press on the words of a button that a fieldset turns off, of which older browsers tell", () => {
  const pressed = vi.fn();
  render(
    <fieldset disabled>
      <ActionButton onClick={pressed}>취소</ActionButton>
      <Chip onClick={pressed}>추천</Chip>
      <ToggleChip onClick={pressed} onPressedChange={pressed}>조용한 방</ToggleChip>
      <ToggleButton onClick={pressed} onPressedChange={pressed}>알림</ToggleButton>
    </fieldset>,
  );
  for (const words of ["취소", "추천", "조용한 방", "알림"]) fireEvent.click(screen.getByText(words));
  expect(pressed).not.toHaveBeenCalled();
});

describe("a list that is open while its field is turned off, as a form does that saves", () => {
  const list = (name: string) => screen.getByRole(name === "DateField" ? "dialog" : "listbox");
  const choose = async (name: string, [option, day]: [string, string]) =>
    name === "DateField" ? userEvent.click(list(name).querySelector(`[data-day="${day}"]`)!) : userEvent.click(screen.getByRole("option", { name: option }));
  it.each([
    ["SelectField", (change: () => void) => <SelectField label="역" options={options} onValueChange={change} />],
    ["ComboboxField", (change: () => void) => <ComboboxField label="역" options={options} onValueChange={change} />],
    ["ComboboxField", (change: () => void) => <ComboboxField label="역" options={options} multiple onValueChange={change} />],
    ["DateField", (change: () => void) => <DateField label="역" defaultMonth="2026-05" onValueChange={change} />],
  ])("%s keeps it open, takes no choice, and takes one as soon as it can be used again", async (name, draw) => {
    const change = vi.fn();
    const { rerender } = render(<Lock off={false}>{draw(change)}</Lock>);
    await userEvent.click(screen.getByRole("combobox"));
    await waitFor(() => list(name));
    const choice: [string, string] = [options[1]!.label, "2026-05-14"];
    await act(async () => lock(true));
    await choose(name, choice);
    expect(list(name)).toBeInTheDocument();
    await act(async () => lock(false));
    // By a word of its own as well.
    rerender(<Lock off={false}>{cloneElement(draw(change), { disabled: true })}</Lock>);
    await choose(name, choice);
    expect(list(name)).toBeInTheDocument();
    expect(change).not.toHaveBeenCalled();
    rerender(<Lock off={false}>{draw(change)}</Lock>);
    await choose(name, choice);
    expect(change).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["SelectField", <SelectField label="역" options={options} />],
    ["ComboboxField", <ComboboxField label="역" options={options} />],
    ["DateField", <DateField label="역" />],
  ])("%s can be closed", async (name, field) => {
    render(<Lock off={false}>{field}</Lock>);
    await userEvent.click(screen.getByRole("combobox"));
    await waitFor(() => list(name));
    await act(async () => lock(true));
    await userEvent.click(document.body);
    await waitFor(() => expect(screen.queryByRole("listbox") ?? screen.queryByRole("dialog")).toBeNull());
  });

  it("takes a press in a form that saves whenever the focus leaves a field in it", async () => {
    const saved = vi.fn();
    render(
      <div onBlur={saved}>
        <SelectField label="역" options={options} />
        <DateField label="날" defaultMonth="2026-05" />
      </div>,
    );
    const [select, date] = screen.getAllByRole("combobox");
    await userEvent.click(select!);
    const rows = await screen.findAllByRole("option");
    act(() => rows[0]!.focus());
    saved.mockClear();
    act(() => rows[1]!.focus());
    expect(saved).not.toHaveBeenCalled();
    await userEvent.click(rows[1]!);
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
    await userEvent.click(date!);
    const calendar = await screen.findByRole("dialog");
    const day = (day: string) => calendar.querySelector<HTMLElement>(`[data-day="${day}"]`)!;
    act(() => day("2026-05-13").focus());
    saved.mockClear();
    act(() => day("2026-05-14").focus());
    expect(saved).not.toHaveBeenCalled();
    act(() => date!.focus());
    expect(saved).toHaveBeenCalled();
  });

  it("empties no DateField by the button in its calendar", async () => {
    render(<Lock off={false}><DateField label="역" defaultValue="2026-05-14" clearable name="day" /></Lock>);
    await userEvent.click(screen.getByRole("combobox"));
    const clear = await screen.findByRole("button", { name: "지우기" });
    await act(async () => lock(true));
    await userEvent.click(clear);
    await act(async () => lock(false));
    expect(document.querySelector("input[name=day]")).toHaveValue("2026-05-14");
  });
});

it("turns off a calendar with all that is written in it", async () => {
  render(<form><Lock><Calendar name="day" defaultValue="2026-05-14" data-testid="calendar" /></Lock></form>);
  const calendar = screen.getByTestId("calendar");
  expect(calendar).toHaveAttribute("data-disabled");
  expect(within(calendar).getByRole("grid")).toHaveAttribute("aria-disabled", "true");
  expect(sent()).toEqual([]);
  act(() => {
    flushSync(() => lock(false));
    calendar.querySelector<HTMLElement>("[data-day][tabindex='0']")!.focus();
  });
  expect(calendar.querySelector("[data-day='2026-05-14']")).toHaveFocus();
  // What is sent in that moment has the day in it.
  expect(new FormData(document.querySelector("form")!).get("day")).toBe("2026-05-14");
  await act(async () => {});
  expect(calendar).not.toHaveAttribute("data-disabled");
  // The wheels stay for a page that is locked for a moment with every month it loads.
  await userEvent.click(within(calendar).getByRole("button", { name: /월 고르기/ }));
  expect(within(calendar).getAllByRole("listbox")).toHaveLength(2);
  await act(async () => lock(true));
  expect(within(calendar).getAllByRole("listbox")).toHaveLength(2);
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
