import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, expectTypeOf, it, vi } from "vitest";
import { Slider } from "../../src/components/slider/index.ts";
import { enLabels, LabelsProvider } from "../../src/labels.tsx";
import { expectAccessible } from "./a11y.ts";

it("has a name, a description and a value that is written as it is read out", async () => {
  render(<Slider label="밝기" description="밤에는 낮아져요" defaultValue={0.7} max={1} step={0.1} format={{ style: "percent" }} showValue />);
  const thumb = screen.getByRole("slider", { name: "밝기" });
  expect(thumb).toHaveAccessibleDescription("밤에는 낮아져요");
  expect(thumb).toHaveAttribute("aria-valuetext", "70%");
  expect(screen.getByRole("status")).toHaveTextContent("70%");
  await expectAccessible();
});

it("moves by keyboard and reports each step", async () => {
  const change = vi.fn();
  const commit = vi.fn();
  render(<Slider aria-label="음량" defaultValue={40} onValueChange={(value) => change(value)} onValueCommitted={(value) => commit(value)} />);
  const thumb = screen.getByRole("slider", { name: "음량" });
  await userEvent.tab();
  expect(thumb).toHaveFocus();
  await userEvent.keyboard("{ArrowRight}{ArrowDown}{PageUp}{Home}{End}");
  expect(change.mock.calls.flat()).toEqual([41, 40, 50, 0, 100]);
  expect(commit.mock.calls).toEqual(change.mock.calls);
});

it("has two thumbs with names of their own for a range", async () => {
  const change = vi.fn();
  const { rerender } = render(<Slider label="가격대" defaultValue={[20, 70]} onValueChange={(value) => change(value)} showValue />);
  const [from, to] = screen.getAllByRole("slider");
  expect(from).toHaveAccessibleName("가격대 최솟값");
  expect(to).toHaveAccessibleName("가격대 최댓값");
  expect(from).toHaveAttribute("aria-valuetext", "20");
  expect(screen.getByRole("group", { name: "가격대" })).toBeInTheDocument();
  fireEvent.keyDown(to!, { key: "ArrowRight" });
  expect(change).toHaveBeenCalledWith([20, 71]);
  expect(screen.getByRole("status")).toHaveTextContent("20 – 71");
  await expectAccessible();
  rerender(
    <LabelsProvider labels={enLabels}>
      <Slider aria-label="Price" defaultValue={[20, 70]} />
    </LabelsProvider>,
  );
  expect(screen.getAllByRole("slider").map((each) => each.getAttribute("aria-label"))).toEqual(["Price Minimum", "Price Maximum"]);
});

it("can be controlled", () => {
  function Controlled() {
    const [value, setValue] = useState(10);
    return <Slider aria-label="음량" value={value} onValueChange={(next) => setValue(Math.min(next, 11))} />;
  }
  render(<Controlled />);
  const thumb = screen.getByRole("slider");
  for (const _ of [1, 2, 3]) fireEvent.keyDown(thumb, { key: "ArrowRight" });
  expect(thumb).toHaveAttribute("aria-valuenow", "11");
});

it("writes and reads out the text of a mark in place of its number", () => {
  render(<Slider label="글자 크기" showValue defaultValue={0} max={2} marks={[{ value: 0, label: "작게" }, { value: 1 }, { value: 2, label: "크게" }]} />);
  const thumb = screen.getByRole("slider");
  expect(thumb).toHaveAttribute("aria-valuetext", "작게");
  expect(screen.getByRole("status")).toHaveTextContent("작게");
  fireEvent.keyDown(thumb, { key: "ArrowRight" });
  expect(thumb).toHaveAttribute("aria-valuetext", "1");
  expect(screen.getByRole("status")).toHaveTextContent("1");
});

it("is sent with a form, and not while it is disabled", () => {
  const { container } = render(
    <form>
      <Slider aria-label="음량" name="volume" defaultValue={30} />
      <Slider aria-label="가격대" name="price" defaultValue={[1, 5]} max={10} />
      <Slider aria-label="밝기" name="light" disabled />
    </form>,
  );
  expect([...new FormData(container.querySelector("form")!)]).toEqual([["volume", "30"], ["price", "1"], ["price", "5"]]);
  expect(screen.getByRole("slider", { name: "밝기" })).toBeDisabled();
});

it("passes on its ref, class name and style", () => {
  const ref = { current: null as HTMLDivElement | null };
  const { container } = render(<Slider ref={ref} aria-label="음량" className="mine" style={{ marginTop: 3 }} />);
  expect(container.firstElementChild).toHaveClass("mine");
  expect(container.firstElementChild).toHaveStyle({ marginTop: "3px" });
  expect(ref.current).toContainElement(screen.getByRole("slider"));
});

it("reports a number or a pair, as it was given", () => {
  expectTypeOf<Parameters<NonNullable<React.ComponentProps<typeof Slider<number>>["onValueChange"]>>[0]>().toEqualTypeOf<number>();
  // @ts-expect-error a range is not a number
  <Slider defaultValue={[1, 2]} onValueChange={(value: number) => value} />;
  <Slider defaultValue={[1, 2]} onValueChange={(value: [number, number]) => value} />;
});

it("goes ten steps with Shift and Page Up, or the whole of a short range", () => {
  const keys = (...all: string[]) => {
    const thumb = screen.getByRole("slider");
    for (const key of all) fireEvent.keyDown(thumb, { key, shiftKey: key.startsWith("Arrow") });
    return thumb.getAttribute("aria-valuenow");
  };
  const { rerender } = render(<Slider key="1" aria-label="가격" defaultValue={12500} min={0} max={50000} step={500} />);
  expect(keys("PageUp")).toBe("17500");
  expect(keys("ArrowLeft", "PageDown")).toBe("7500");
  rerender(<Slider key="2" aria-label="빠르기" defaultValue={0} max={7} step={0.07} />);
  expect(keys("PageUp")).toBe("0.7");
  rerender(<Slider key="3" aria-label="글자 크기" defaultValue={1} max={4} />);
  expect(keys("PageUp")).toBe("4");
  rerender(<Slider key="4" aria-label="음량" defaultValue={0} largeStep={25} />);
  expect(keys("PageUp")).toBe("25");
});

it("goes back with its form", async () => {
  render(
    <form>
      <Slider aria-label="음량" name="volume" defaultValue={30} />
      <Slider aria-label="가격대" name="price" defaultValue={[1, 5]} max={10} />
      <button type="reset">처음으로</button>
    </form>,
  );
  const sent = () => [...new FormData(document.querySelector("form")!)].join(" ");
  for (const thumb of screen.getAllByRole("slider")) fireEvent.keyDown(thumb, { key: "ArrowRight" });
  expect(sent()).toBe("volume,31 price,2 price,6");
  await userEvent.click(screen.getByRole("button"));
  expect(sent()).toBe("volume,30 price,1 price,5");
});

it("puts a description of the page's own on its thumbs", () => {
  render(
    <>
      <p id="note">밤에는 낮아져요</p>
      <Slider aria-label="밝기" aria-describedby="note" />
    </>,
  );
  expect(screen.getByRole("slider")).toHaveAccessibleDescription("밤에는 낮아져요");
});
