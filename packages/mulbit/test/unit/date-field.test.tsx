import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { DateField } from "../../src/components/date-field/index.ts";
import { expectAccessible } from "./a11y.ts";

beforeEach(() => void vi.useFakeTimers({ now: new Date(2026, 2, 18, 12), toFake: ["Date"] }));
afterEach(() => void vi.useRealTimers());

const field = () => screen.getByRole("combobox");
const day = (date: string) => document.querySelector<HTMLButtonElement>(`[data-day="${date}"]`)!;
const opened = () => screen.findByRole("dialog");
const closed = () => waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

it("opens a calendar and writes the day that was chosen", async () => {
  const change = vi.fn();
  render(<DateField label="떠나는 날" description="하루 전까지 바꿀 수 있어요" placeholder="날짜 선택" onValueChange={change} />);
  expect(field()).toHaveAccessibleName("떠나는 날");
  expect(field()).toHaveAccessibleDescription("하루 전까지 바꿀 수 있어요");
  expect(field()).toHaveTextContent("날짜 선택");
  await expectAccessible();
  await userEvent.click(field());
  expect(await opened()).toHaveAccessibleName("떠나는 날");
  // At the day itself, so that the arrow keys work at once.
  await waitFor(() => expect(day("2026-03-18")).toHaveFocus());
  await expectAccessible();
  await userEvent.click(day("2026-03-20"));
  expect(change).toHaveBeenCalledExactlyOnceWith("2026-03-20");
  await closed();
  expect(field()).toHaveTextContent("2026년 3월 20일 금요일");
  expect(field()).toHaveFocus();
});

it("works with the keyboard alone", async () => {
  render(<DateField label="떠나는 날" defaultValue="2026-03-14" />);
  await userEvent.tab();
  await userEvent.keyboard("{ArrowDown}");
  await opened();
  await waitFor(() => expect(day("2026-03-14")).toHaveFocus());
  await userEvent.keyboard("{Escape}");
  await closed();
  expect(field()).toHaveTextContent("2026년 3월 14일 토요일");
  await userEvent.keyboard("{Enter}");
  await opened();
  await waitFor(() => expect(day("2026-03-14")).toHaveFocus());
  await userEvent.keyboard("{ArrowRight}{Enter}");
  await closed();
  expect(field()).toHaveTextContent("2026년 3월 15일 일요일");
});

it("stays open until both ends of a range are chosen", async () => {
  const change = vi.fn();
  render(<DateField label="여행 기간" range onValueChange={change} />);
  await userEvent.click(field());
  await opened();
  await userEvent.click(day("2026-03-20"));
  expect(change).not.toHaveBeenCalled();
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  await userEvent.click(day("2026-03-22"));
  expect(change).toHaveBeenCalledExactlyOnceWith(["2026-03-20", "2026-03-22"]);
  await closed();
  expect(field().textContent).toMatch(/2026년 3월 20일.*22일/);
});

it("can be emptied when it says so, and takes a format of its own", async () => {
  const change = vi.fn();
  render(<DateField label="떠나는 날" defaultValue="2026-03-14" clearable format={{ month: "long", day: "numeric" }} placeholder="날짜 선택" onValueChange={change} />);
  expect(field()).toHaveTextContent(/^3월 14일$/);
  await userEvent.click(field());
  await opened();
  await userEvent.click(screen.getByRole("button", { name: "지우기" }));
  expect(change).toHaveBeenCalledExactlyOnceWith("");
  await closed();
  expect(field()).toHaveTextContent("날짜 선택");
});

it("keeps to its value when it is controlled", async () => {
  function Refuses() {
    const [value] = useState("2026-03-14");
    return <DateField label="떠나는 날" value={value} />;
  }
  render(<Refuses />);
  await userEvent.click(field());
  await opened();
  await userEvent.click(day("2026-03-20"));
  await closed();
  expect(field()).toHaveTextContent("2026년 3월 14일 토요일");
});

it("is part of a form, asks for what is required, and goes back to its first value", async () => {
  render(
    <form data-testid="form">
      <DateField label="떠나는 날" name="day" required />
      <DateField label="여행 기간" name="stay" range defaultValue={["2026-03-10", "2026-03-12"]} />
    </form>,
  );
  const form = screen.getByTestId<HTMLFormElement>("form");
  const sent = () => [...new FormData(form)].map(([name, value]) => `${name}=${value}`);
  expect(sent()).toEqual(["day=", "stay=2026-03-10", "stay=2026-03-12"]);
  const [one] = screen.getAllByRole("combobox");
  expect(one).toHaveAttribute("aria-required", "true");
  // The browser takes the reader to the input that is missing. That is nothing to see, so the focus goes on.
  expect(form.checkValidity()).toBe(false);
  form.querySelector<HTMLInputElement>("input[name=day]")!.focus();
  expect(one).toHaveFocus();
  await userEvent.click(one!);
  await opened();
  await userEvent.click(day("2026-03-20"));
  await closed();
  expect(form.checkValidity()).toBe(true);
  expect(sent()[0]).toBe("day=2026-03-20");
  form.reset();
  await waitFor(() => expect(sent()[0]).toBe("day="));
});

it("shows an error, and opens but does not change while it is read-only", async () => {
  const change = vi.fn();
  render(<DateField label="떠나는 날" defaultValue="2026-03-14" readOnly clearable errorMessage="오늘 이후의 날짜를 골라주세요" onValueChange={change} />);
  expect(field()).toBeInvalid();
  expect(field()).toHaveAccessibleDescription("오늘 이후의 날짜를 골라주세요");
  await expectAccessible();
  await userEvent.click(field());
  await opened();
  await userEvent.click(day("2026-03-20"));
  expect(change).not.toHaveBeenCalled();
  expect(screen.queryByRole("button", { name: "지우기" })).not.toBeInTheDocument();
});

it("does not open while it is disabled", async () => {
  render(<form data-testid="form"><DateField label="떠나는 날" name="day" defaultValue="2026-03-14" disabled /></form>);
  expect(field()).toBeDisabled();
  await userEvent.click(field());
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect([...new FormData(screen.getByTestId("form"))]).toEqual([]);
});

it("opens at the day that was chosen, wherever it opens without one", async () => {
  render(<DateField label="처음 만난 날" defaultMonth="2019-06" />);
  await userEvent.click(field());
  await opened();
  await waitFor(() => expect(day("2019-06-01")).toHaveFocus());
  await userEvent.click(screen.getByRole("button", { name: "이전 달" }));
  await userEvent.click(day("2019-05-10"));
  await closed();
  await userEvent.click(field());
  await opened();
  await waitFor(() => expect(day("2019-05-10")).toHaveFocus());
});

it("can end a line between two days, but not within the second one", () => {
  render(<DateField label="묵을 날" range defaultValue={["2026-12-30", "2027-01-02"]} />);
  const text = field().getElementsByClassName("mulbit-date-field__value")[0]!.firstElementChild;
  expect(text!.textContent).toMatch(/^2026년 12월 30일.*2027년 1월 2일$/);
  expect(text!.lastElementChild).toHaveTextContent(/^2027년 1월 2일$/);
  expect(text!.lastElementChild).toHaveStyle({ display: "inline-block" });
});

it("is read the way of its language, whatever the page says", () => {
  const read = (locale: string, format?: Intl.DateTimeFormatOptions) => {
    const { unmount } = render(<DateField label="날" locale={locale} range defaultValue={["2026-12-30", "2027-01-02"]} format={format} />);
    const way = field().getElementsByClassName("mulbit-date-field__value")[0]!.firstElementChild!.getAttribute("dir");
    unmount();
    return way;
  };
  expect(read("ar-EG")).toBe("rtl");
  expect(read("he-IL")).toBe("rtl");
  expect(read("ko-KR")).toBe("ltr");
  // Numbers alone are read like the page.
  expect(read("he-IL", { dateStyle: "short" })).toBeNull();
});

it("is written as the language has it while it is closed, and like the weeks once it is open", async () => {
  render(<DateField label="날" locale="fa-IR-u-nu-latn" defaultValue="2026-05-14" />);
  expect(field()).toHaveTextContent(/1405/);
  await userEvent.click(field());
  expect(await opened()).toHaveTextContent(/2026/);
  expect(screen.getByRole("dialog")).not.toHaveTextContent(/1405/);
});
