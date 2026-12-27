import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import { Field } from "../../src/components/field/index.ts";
import { SegmentedControl, SegmentedControlItem, type SegmentedControlProps } from "../../src/components/segmented-control/index.ts";
import { expectAccessible } from "./a11y.ts";

const Example = (props: SegmentedControlProps) => (
  <SegmentedControl aria-label="기간" {...props}>
    <SegmentedControlItem value="day">일간</SegmentedControlItem>
    <SegmentedControlItem value="week">주간</SegmentedControlItem>
    <SegmentedControlItem value="month" disabled>
      월간
    </SegmentedControlItem>
  </SegmentedControl>
);
const chosen = () => screen.getByRole("radio", { checked: true });

it("is a named group of radios, one of them chosen", async () => {
  render(<Example defaultValue="day" variant="glass" />);
  expect(screen.getByRole("radiogroup", { name: "기간" })).toBeInTheDocument();
  expect(screen.getAllByRole("radio")).toHaveLength(3);
  expect(chosen()).toHaveAccessibleName("일간");
  await expectAccessible();
});

it("chooses by press and by arrow keys, and passes over what is disabled", async () => {
  const change = vi.fn();
  render(<Example defaultValue="day" onValueChange={change} />);
  await userEvent.click(screen.getByRole("radio", { name: "주간" }));
  expect(change).toHaveBeenLastCalledWith("week", expect.anything());
  expect(chosen()).toHaveAccessibleName("주간");
  await userEvent.keyboard("{ArrowRight}");
  expect(chosen()).toHaveAccessibleName("일간");
  await userEvent.click(screen.getByRole("radio", { name: "월간" }));
  expect(change).toHaveBeenCalledTimes(2);
});

it("stays where its value says", async () => {
  const change = vi.fn();
  const { rerender } = render(<Example value="day" onValueChange={change} />);
  await userEvent.click(screen.getByRole("radio", { name: "주간" }));
  expect(change).toHaveBeenCalledOnce();
  expect(chosen()).toHaveAccessibleName("일간");
  rerender(<Example value="week" onValueChange={change} />);
  expect(chosen()).toHaveAccessibleName("주간");
});

it("is part of a form", () => {
  const { container } = render(
    <form>
      <Example defaultValue="week" name="period" />
    </form>,
  );
  expect(new FormData(container.querySelector("form")!).get("period")).toBe("week");
});

it("holds the mark only while the chosen segment is pressed", () => {
  render(<Example defaultValue="day" />);
  const group = screen.getByRole("radiogroup");
  fireEvent.pointerDown(screen.getByRole("radio", { name: "주간" }), { button: 0, isPrimary: true });
  expect(group).not.toHaveAttribute("data-held");
  fireEvent.pointerDown(chosen(), { button: 0, isPrimary: true });
  expect(group).toHaveAttribute("data-held");
  fireEvent.pointerUp(document);
  expect(group).not.toHaveAttribute("data-held");
});

it("passes on its ref, class name and style", () => {
  const ref = { current: null as HTMLDivElement | null };
  render(<Example ref={ref} className="mine" style={{ marginTop: 3 }} defaultValue="day" />);
  expect(ref.current).toBe(screen.getByRole("radiogroup"));
  expect(ref.current).toHaveClass("mine", "mulbit-segmented-control__root");
  expect(ref.current).toHaveStyle({ marginTop: "3px" });
});

it("goes back with its form, on the screen and in what is sent", async () => {
  render(
    <form>
      <Example defaultValue="week" name="period" />
      <button type="reset">처음으로</button>
    </form>,
  );
  const sent = () => new FormData(document.querySelector("form")!).get("period");
  await userEvent.click(screen.getByRole("radio", { name: "일간" }));
  expect(sent()).toBe("day");
  await userEvent.click(screen.getByRole("button"));
  expect(chosen()).toHaveAccessibleName("주간");
  expect(sent()).toBe("week");
});

it("takes its name from a field around it, and its segments keep theirs", async () => {
  render(
    <Field label="기간" group>
      <Example aria-label={undefined} defaultValue="day" />
    </Field>,
  );
  expect(screen.getByRole("radiogroup", { name: "기간" })).toBeInTheDocument();
  expect(screen.getAllByRole("radio").map((each) => each.textContent)).toEqual(["일간", "주간", "월간"]);
  for (const name of ["일간", "주간", "월간"]) expect(screen.getByRole("radio", { name })).toBeInTheDocument();
  const ids = [...document.querySelectorAll("[id]")].map((each) => each.id);
  expect(new Set(ids).size).toBe(ids.length);
  await expectAccessible();
});

/** jsdom has no layout: every segment is 80px wide, one beside the other. */
function withLayout() {
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(80);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(40);
  vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (this: HTMLElement) {
    const radio = this.matches("[role=radio]") ? this : null;
    return radio ? screen.getAllByRole("radio").indexOf(radio) * 80 : 0;
  });
}
const press = (node: Element, x: number) => fireEvent.pointerDown(node, { button: 0, buttons: 1, isPrimary: true, pointerId: 1, clientX: x });
const move = (x: number) => fireEvent.pointerMove(document, { buttons: 1, pointerId: 1, clientX: x });
const letGo = () => fireEvent.pointerUp(document, { pointerId: 1 });

it("can be dragged from one segment to another, which is chosen when the mark is let go", async () => {
  withLayout();
  const change = vi.fn();
  render(<Example defaultValue="day" onValueChange={(value) => change(value)} />);
  const group = screen.getByRole("radiogroup");
  press(chosen(), 40);
  move(110);
  await waitFor(() => expect(screen.getByRole("radio", { name: "주간" })).toHaveAttribute("data-under"));
  expect(group).toHaveAttribute("data-lifted", "up");
  expect(change).not.toHaveBeenCalled();
  letGo();
  expect(change.mock.calls).toEqual([["week"]]);
  await waitFor(() => expect(group).not.toHaveAttribute("data-lifted"), { timeout: 2000 });
  expect(chosen()).toHaveAccessibleName("주간");
  expect(document.querySelector("[data-under]")).toBeNull();
  vi.restoreAllMocks();
});

it("waits where it was put down for a page that takes a moment to agree", async () => {
  withLayout();
  let answer: ((value: string) => void) | undefined;
  const Asking = () => {
    const [value, setValue] = useState("day");
    answer = setValue;
    return <Example value={value} />;
  };
  render(<Asking />);
  const group = screen.getByRole("radiogroup");
  press(chosen(), 40);
  move(118);
  letGo();
  await new Promise((done) => setTimeout(done, 200));
  const offset = () => parseFloat(/translate\((.+?)px/.exec(group.style.getPropertyValue("--mulbit-drop-fill"))?.[1] ?? "0");
  expect(offset()).toBeGreaterThan(70);
  act(() => answer!("week"));
  await waitFor(() => expect(Math.abs(offset())).toBeLessThan(2));
  // It has not been back at its old place in between.
  expect(group.style.getPropertyValue("--mulbit-mark-x")).toBe("80px");
  await waitFor(() => expect(group).not.toHaveAttribute("data-lifted"), { timeout: 2000 });
  // Without an answer it goes home.
  press(chosen(), 120);
  move(40);
  letGo();
  await waitFor(() => expect(group).not.toHaveAttribute("data-lifted"), { timeout: 3000 });
  expect(chosen()).toHaveAccessibleName("주간");
  vi.restoreAllMocks();
});

it("leaves the focus where the mark was put down, so that the arrow keys go on from there", async () => {
  withLayout();
  render(<Example defaultValue="day" />);
  chosen().focus();
  press(chosen(), 40);
  move(110);
  letGo();
  await waitFor(() => expect(screen.getByRole("radio", { name: "주간" })).toHaveFocus());
  vi.restoreAllMocks();
});

it("leaves nothing under the lens on a segment that is disabled as it passes", async () => {
  withLayout();
  const { rerender } = render(<Example value="day" />);
  press(chosen(), 40);
  move(100);
  await waitFor(() => expect(screen.getByRole("radio", { name: "주간" })).toHaveAttribute("data-under"));
  screen.getByRole("radio", { name: "주간" }).setAttribute("data-disabled", "");
  letGo();
  press(chosen(), 40);
  expect(screen.getByRole("radio", { name: "주간" })).not.toHaveAttribute("data-under");
  letGo();
  rerender(<></>);
  vi.restoreAllMocks();
});

it("stays under the finger where the page is zoomed", async () => {
  withLayout();
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 160, 80));
  render(<Example defaultValue="day" />);
  press(chosen(), 80);
  // Not yet halfway to the next one, which is 160px on the screen from here.
  move(150);
  letGo();
  expect(chosen()).toHaveAccessibleName("일간");
  press(chosen(), 80);
  move(170);
  letGo();
  expect(chosen()).toHaveAccessibleName("주간");
  vi.restoreAllMocks();
});

it("lets the mark go when the button is let go while another one is down", async () => {
  withLayout();
  render(<Example defaultValue="day" />);
  press(chosen(), 40);
  move(100);
  fireEvent.pointerMove(document, { pointerId: 1, buttons: 2, clientX: 110 });
  expect(screen.getByRole("radiogroup")).not.toHaveAttribute("data-held");
  await waitFor(() => expect(screen.getByRole("radiogroup")).not.toHaveAttribute("data-lifted"), { timeout: 2000 });
  expect(chosen()).toHaveAccessibleName("일간");
  vi.restoreAllMocks();
});

it("brings the mark to a finger that drags from another segment, and never to a disabled one", async () => {
  withLayout();
  render(<Example defaultValue="day" />);
  const group = screen.getByRole("radiogroup");
  press(screen.getByRole("radio", { name: "주간" }), 120);
  expect(group).not.toHaveAttribute("data-held");
  move(130);
  expect(group).toHaveAttribute("data-held");
  move(230);
  letGo();
  expect(chosen()).toHaveAccessibleName("주간");
  await waitFor(() => expect(group).not.toHaveAttribute("data-lifted"), { timeout: 2000 });
  vi.restoreAllMocks();
});
