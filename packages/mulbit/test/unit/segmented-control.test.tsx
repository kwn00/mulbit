import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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
