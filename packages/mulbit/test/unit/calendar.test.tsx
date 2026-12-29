import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { useState } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Calendar } from "../../src/components/calendar/index.ts";
import { Dialog } from "../../src/components/dialog/index.ts";
import { Popover } from "../../src/components/popover/index.ts";
import { enLabels, LabelsProvider } from "../../src/index.ts";
import { expectAccessible } from "./a11y.ts";

beforeEach(() => void vi.useFakeTimers({ now: new Date(2026, 2, 18, 12), toFake: ["Date"] }));
afterEach(() => void vi.useRealTimers());

const day = (date: string) => document.querySelector<HTMLButtonElement>(`[data-day="${date}"]`)!;
const title = () => screen.getByRole("button", { name: /고르기/ });
const chosen = () => [...document.querySelectorAll("[aria-selected=true] > [data-day]")].map((node) => (node as HTMLElement).dataset.day);

it("shows this month and tells the days to a screen reader", async () => {
  render(<Calendar />);
  expect(title()).toHaveAccessibleName("2026년 3월, 연도와 월 고르기");
  expect(screen.getByRole("grid", { name: "2026년 3월" })).toBeInTheDocument();
  expect(screen.getAllByRole("columnheader").map((head) => head.getAttribute("aria-label"))).toEqual(["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"]);
  expect(day("2026-03-18")).toHaveAccessibleName("2026년 3월 18일 수요일");
  expect(day("2026-03-18")).toHaveAttribute("aria-current", "date");
  // One of them is reached with Tab, the others with the arrow keys.
  expect(document.querySelectorAll("[data-day][tabindex='0']")).toHaveLength(1);
  expect(day("2026-03-18")).toHaveAttribute("tabindex", "0");
  await expectAccessible();
});

it("chooses a day, and goes to the month of one that comes from outside", async () => {
  const change = vi.fn();
  function Both() {
    const [value, setValue] = useState("2026-03-14");
    return (
      <>
        <button onClick={() => setValue("2027-01-02")}>새해 여행</button>
        <Calendar value={value} onValueChange={(next) => (change(next), setValue(next))} />
      </>
    );
  }
  render(<Both />);
  expect(chosen()).toEqual(["2026-03-14"]);
  await userEvent.click(day("2026-03-20"));
  expect(change).toHaveBeenCalledExactlyOnceWith("2026-03-20");
  expect(chosen()).toEqual(["2026-03-20"]);
  await userEvent.click(screen.getByRole("button", { name: "다음 달" }));
  expect(title()).toHaveTextContent("2026년 4월");
  await userEvent.click(screen.getByRole("button", { name: "새해 여행" }));
  expect(title()).toHaveTextContent("2027년 1월");
  expect(chosen()).toEqual(["2027-01-02"]);
});

it("is walked through with the keyboard, over the end of the month", async () => {
  const month = vi.fn();
  render(<Calendar defaultValue="2026-03-30" onMonthChange={month} min="2026-01-15" max="2027-05-20" />);
  await userEvent.tab();
  await userEvent.tab();
  await userEvent.tab();
  await userEvent.tab();
  expect(day("2026-03-30")).toHaveFocus();
  for (const [key, date] of [
    ["{ArrowRight}", "2026-03-31"], ["{ArrowRight}", "2026-04-01"], ["{ArrowUp}", "2026-03-25"], ["{Home}", "2026-03-22"], ["{End}", "2026-03-28"],
    ["{PageDown}", "2026-04-28"], ["{ArrowDown}", "2026-05-05"], ["{Shift>}{PageDown}{/Shift}", "2027-05-05"], ["{PageDown}", "2027-05-20"],
    ["{Shift>}{PageUp}{/Shift}", "2026-05-20"], ["{Shift>}{PageUp}{/Shift}", "2026-01-15"], ["{ArrowLeft}", "2026-01-15"],
  ] as const) {
    await userEvent.keyboard(key);
    expect(document.activeElement, key).toHaveAttribute("data-day", date);
  }
  expect(month).toHaveBeenLastCalledWith("2026-01");
  await userEvent.keyboard("{Enter}");
  expect(chosen()).toEqual(["2026-01-15"]);
});

it("does not go or choose where it must not", async () => {
  const change = vi.fn();
  render(<Calendar min="2026-03-10" max="2026-04-02" isDateDisabled={(date) => date === "2026-03-20"} onValueChange={change} />);
  const back = screen.getByRole("button", { name: "이전 달" });
  expect(back).toHaveAttribute("aria-disabled", "true");
  await userEvent.click(back);
  expect(title()).toHaveTextContent("2026년 3월");
  for (const date of ["2026-03-09", "2026-03-20"]) {
    // It can still be reached and read, and only not be chosen.
    expect(day(date)).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(day(date));
  }
  expect(change).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "다음 달" }));
  expect(day("2026-04-03")).toHaveAttribute("aria-disabled", "true");
  expect(screen.getByRole("button", { name: "다음 달" })).toHaveAttribute("aria-disabled", "true");
});

it("takes the two ends of a range in either order", async () => {
  const change = vi.fn();
  render(<Calendar range onValueChange={change} />);
  await userEvent.click(day("2026-03-12"));
  expect(change).not.toHaveBeenCalled();
  await userEvent.hover(day("2026-03-14"));
  expect(chosen()).toEqual(["2026-03-12", "2026-03-13", "2026-03-14"]);
  await userEvent.click(day("2026-03-10"));
  expect(change).toHaveBeenCalledExactlyOnceWith(["2026-03-10", "2026-03-12"]);
  expect(chosen()).toEqual(["2026-03-10", "2026-03-11", "2026-03-12"]);
  expect(day("2026-03-10")).toHaveAccessibleName("2026년 3월 10일 화요일, 시작");
  expect(day("2026-03-12")).toHaveAccessibleName("2026년 3월 12일 목요일, 끝");
  await expectAccessible();
  // Escape takes back the one that was begun and leaves what there was.
  await userEvent.click(day("2026-03-20"));
  await userEvent.keyboard("{Escape}");
  expect(chosen()).toEqual(["2026-03-10", "2026-03-11", "2026-03-12"]);
});

it("does not let a range go over a day that cannot be chosen", async () => {
  const change = vi.fn();
  render(<Calendar range isDateDisabled={(date) => date === "2026-03-16"} onValueChange={change} />);
  await userEvent.click(day("2026-03-12"));
  await userEvent.click(day("2026-03-18"));
  // That one begins another.
  expect(change).not.toHaveBeenCalled();
  expect(chosen()).toEqual(["2026-03-18"]);
  await userEvent.click(day("2026-03-19"));
  expect(change).toHaveBeenCalledExactlyOnceWith(["2026-03-18", "2026-03-19"]);
});

it("turns to a far month by its year", async () => {
  render(<Calendar defaultMonth="1990-06" min="1920-03-01" max="2026-03-18" />);
  await userEvent.click(title());
  expect(title()).toHaveAttribute("aria-expanded", "true");
  expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  await expectAccessible();
  const years = screen.getByRole("listbox", { name: "연도" });
  expect(within(years).getAllByRole("option")).toHaveLength(107);
  await userEvent.click(within(years).getByRole("option", { name: "2026년" }));
  // There is no June of that year yet.
  expect(title()).toHaveTextContent("2026년 3월");
  const months = screen.getByRole("listbox", { name: "월" });
  expect(within(months).getByRole("option", { name: "4월" })).toHaveAttribute("aria-disabled", "true");
  months.focus();
  await userEvent.keyboard("{ArrowDown}");
  expect(title()).toHaveTextContent("2026년 3월");
  await userEvent.keyboard("{ArrowUp}");
  expect(title()).toHaveTextContent("2026년 2월");
  expect(months).toHaveAttribute("aria-activedescendant", within(months).getByRole("option", { name: "2월" }).id);
  await userEvent.click(title());
  expect(day("2026-02-10")).toBeInTheDocument();
});

it("turns with a finger, which does not choose the day it lands on", async () => {
  const change = vi.fn();
  render(<Calendar onValueChange={change} />);
  const swipe = (to: number, down = 0) => {
    const node = document.querySelector("[data-day]")!;
    fireEvent.pointerDown(node, { pointerType: "touch", clientX: 200, clientY: 100 });
    fireEvent.pointerUp(node, { pointerType: "touch", clientX: 200 + to, clientY: 100 + down });
    fireEvent.click(node, { detail: 1 });
  };
  swipe(-80);
  expect(title()).toHaveTextContent("2026년 4월");
  swipe(80);
  expect(title()).toHaveTextContent("2026년 3월");
  // Down the page, or hardly at all.
  swipe(50, 90);
  expect(title()).toHaveTextContent("2026년 3월");
  expect(change).toHaveBeenCalledExactlyOnceWith("2026-03-01");
});

it("only shows what is read-only, and sends nothing while it is disabled", async () => {
  const change = vi.fn();
  const { container, rerender } = render(<form><Calendar range name="stay" defaultValue={["2026-03-10", "2026-03-12"]} readOnly onValueChange={change} /></form>);
  const sent = () => new FormData(container.querySelector("form")!).getAll("stay");
  await userEvent.click(day("2026-03-20"));
  expect(change).not.toHaveBeenCalled();
  expect(sent()).toEqual(["2026-03-10", "2026-03-12"]);
  rerender(<form><Calendar range name="stay" defaultValue={["2026-03-10", "2026-03-12"]} disabled /></form>);
  expect(day("2026-03-20")).toBeDisabled();
  expect(sent()).toEqual([]);
});

it("goes back to its first value with the form around it", async () => {
  const { container } = render(<form><Calendar name="day" defaultValue="2026-03-10" /></form>);
  const form = container.querySelector("form")!;
  await userEvent.click(day("2026-03-20"));
  expect(new FormData(form).get("day")).toBe("2026-03-20");
  form.reset();
  await waitFor(() => expect(new FormData(form).get("day")).toBe("2026-03-10"));
});

it("speaks the language of the labels, and begins the week where it is told to", () => {
  render(<LabelsProvider labels={enLabels}><Calendar weekStartsOn={1} /></LabelsProvider>);
  expect(screen.getByRole("grid", { name: "March 2026" })).toBeInTheDocument();
  expect(screen.getAllByRole("columnheader")[0]).toHaveAccessibleName("Monday");
  expect(day("2026-03-18")).toHaveAccessibleName("Wednesday, March 18, 2026");
});

it("knows no today on a server, which may be in another one", () => {
  expect(renderToString(<Calendar />)).not.toMatch(/data-day|aria-current="date"/);
  const html = renderToString(<Calendar defaultValue="2026-03-14" />);
  expect(html).toContain('data-day="2026-03-14"');
  expect(html).not.toContain('aria-current="date"');
});

it("stays where it is when a range ends in the next month", async () => {
  const month = vi.fn();
  render(<Calendar range defaultValue={["2026-03-12", "2026-03-14"]} onMonthChange={month} />);
  await userEvent.click(day("2026-03-25"));
  await userEvent.click(screen.getByRole("button", { name: "다음 달" }));
  await userEvent.click(day("2026-04-05"));
  expect(title()).toHaveTextContent("2026년 4월");
  expect(day("2026-04-05")).toHaveFocus();
  expect(month.mock.calls).toEqual([["2026-04"]]);
});

it("takes back what was begun from anywhere in it", async () => {
  render(<Calendar range />);
  await userEvent.click(day("2026-03-25"));
  await userEvent.click(screen.getByRole("button", { name: "다음 달" }));
  await userEvent.keyboard("{Escape}");
  await userEvent.click(screen.getByRole("button", { name: "이전 달" }));
  expect(chosen()).toEqual([]);
});

it("takes a key after a finger has turned it", () => {
  const change = vi.fn();
  render(<Calendar onValueChange={change} />);
  const node = document.querySelector("[data-day]")!;
  fireEvent.pointerDown(node, { pointerType: "touch", clientX: 200, clientY: 100 });
  fireEvent.pointerUp(node, { pointerType: "touch", clientX: 100, clientY: 100 });
  // A browser sends no click after that. This is what Enter makes.
  fireEvent.click(day("2026-04-10"), { detail: 0 });
  expect(change).toHaveBeenCalledExactlyOnceWith("2026-04-10");
});

it("sends no range of which only one end is chosen, and gives it up with the form or for a value of the page", async () => {
  function Both() {
    const [value, setValue] = useState<[string, string]>(["2026-03-04", "2026-03-06"]);
    return (
      <form data-testid="form">
        <Calendar range name="own" defaultValue={["2026-03-10", "2026-03-12"]} data-testid="own" />
        <Calendar range name="given" value={value} onValueChange={setValue} data-testid="given" />
        <button type="button" onClick={() => setValue(["2026-03-04", "2026-03-07"])}>하루 더</button>
      </form>
    );
  }
  render(<Both />);
  const form = screen.getByTestId<HTMLFormElement>("form");
  const sent = (name: string) => new FormData(form).getAll(name);
  const [own, given] = ["own", "given"].map((id) => {
    const calendar = screen.getByTestId(id);
    return {
      press: (date: string) => userEvent.click(calendar.querySelector(`[data-day="${date}"]`)!),
      chosen: () => [...calendar.querySelectorAll<HTMLElement>("[data-selected]")].map((node) => node.dataset.day),
    };
  }) as [{ press: (date: string) => Promise<void>; chosen: () => Array<string | undefined> }, { press: (date: string) => Promise<void>; chosen: () => Array<string | undefined> }];
  await own.press("2026-03-20");
  await given.press("2026-03-20");
  expect(own.chosen()).toEqual(["2026-03-20"]);
  expect(sent("own")).toEqual(["", ""]);
  expect(sent("given")).toEqual(["", ""]);
  // What the page changes takes its place, be it only the last day.
  await userEvent.click(screen.getByRole("button", { name: "하루 더" }));
  expect(given.chosen()).toEqual(["2026-03-04", "2026-03-07"]);
  expect(sent("given")).toEqual(["2026-03-04", "2026-03-07"]);
  await given.press("2026-03-20");
  form.reset();
  await waitFor(() => expect(own.chosen()).toEqual(["2026-03-10", "2026-03-12"]));
  expect(given.chosen()).toEqual(["2026-03-04", "2026-03-07"]);
  expect(sent("own")).toEqual(["2026-03-10", "2026-03-12"]);
  // The next press begins another one.
  await own.press("2026-03-25");
  expect(own.chosen()).toEqual(["2026-03-25"]);
});

it("names the months of its weeks where the calendar of the language has others", async () => {
  render(<Calendar locale="fa-IR-u-nu-latn" defaultValue="2026-05-14" />);
  expect(title()).toHaveTextContent(/2026/);
  expect(day("2026-05-14").getAttribute("aria-label")).toMatch(/14.*2026/);
  await userEvent.click(title());
  const years = screen.getByRole("listbox", { name: "연도" });
  expect(within(years).getByRole("option", { selected: true })).toHaveTextContent(/^2026$/);
  const months = screen.getByRole("listbox", { name: "월" });
  expect(title()).toHaveTextContent(within(months).getByRole("option", { selected: true }).textContent!.slice(0, 2));
});

it("keeps the years of a calendar that has the same months", () => {
  render(<Calendar locale="th-TH" defaultValue="2026-05-14" />);
  expect(title()).toHaveTextContent(/2569/);
});

it("has room for six weeks in what opens over the page, and in the page for as many as there are", () => {
  const weeks = (id: string) => screen.getByTestId(id).style.getPropertyValue("--mulbit-calendar-weeks");
  render(
    <>
      <Calendar defaultMonth="2026-02" data-testid="page" />
      <Dialog.Root defaultOpen><Dialog.Content title="떠나는 날"><Calendar defaultMonth="2026-02" data-testid="dialog" /></Dialog.Content></Dialog.Root>
      <Popover.Root defaultOpen><Popover.Content title="떠나는 날"><Calendar defaultMonth="2026-02" data-testid="popover" /></Popover.Content></Popover.Root>
    </>,
  );
  expect(weeks("page")).toBe("4");
  expect(weeks("dialog")).toBe("6");
  expect(weeks("popover")).toBe("6");
});

it("leaves room for the longest name of a month, whichever is seen", async () => {
  render(<LabelsProvider labels={enLabels}><Calendar defaultMonth="2026-05" /></LabelsProvider>);
  const letters = (node: Element) => (node as HTMLElement).style.getPropertyValue("--mulbit-calendar-letters");
  const name = screen.getByRole("button", { name: /May 2026/ });
  expect(letters(name.parentElement!)).toBe(String("September 2026".length));
  expect(letters(screen.getAllByRole("row")[0]!)).toBe(String("Wed".length));
  await userEvent.click(name);
  // The same for both lists.
  expect(letters(screen.getByRole("listbox", { name: "Month" }).parentElement!)).toBe(String("September".length));
});

it("shows where the arrow keys have gone, also after a press", async () => {
  render(<Calendar defaultValue="2026-03-14" />);
  await userEvent.click(day("2026-03-20"));
  const focus = vi.spyOn(HTMLElement.prototype, "focus");
  await userEvent.keyboard("{ArrowRight}");
  expect(day("2026-03-21")).toHaveFocus();
  // Safari draws no ring otherwise.
  expect(focus).toHaveBeenLastCalledWith({ focusVisible: true });
  focus.mockRestore();
});
