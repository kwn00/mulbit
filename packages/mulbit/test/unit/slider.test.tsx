import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, expect, expectTypeOf, it, vi } from "vitest";
import { Slider } from "../../src/components/slider/index.ts";
import { enLabels, LabelsProvider } from "../../src/labels.tsx";
import { expectAccessible } from "./a11y.ts";

afterEach(() => vi.restoreAllMocks());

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

/** jsdom has no layout. */
function withLayout(track = 200) {
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (this: HTMLElement) {
    return this.className.includes("slider__track") ? track : this.className.includes("slider__lens") ? 36 : 28;
  });
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(24);
}
/** How far to either side a thumb is seen from its place, until it rests. */
async function strays(thumb: HTMLElement): Promise<number> {
  let most = 0;
  await waitFor(() => expect(thumb).toHaveAttribute("data-lifted"));
  await waitFor(
    () => {
      most = Math.max(most, Math.abs(parseFloat(/translate\((.+?)px/.exec(thumb.style.getPropertyValue("--mulbit-drop-fill"))?.[1] ?? "0")));
      expect(thumb).not.toHaveAttribute("data-lifted");
    },
    { interval: 5, timeout: 2000 },
  );
  return most;
}

it("lifts the thumb that is pressed and lets the coloured part follow it", async () => {
  withLayout();
  const { container } = render(<Slider aria-label="가격대" defaultValue={[20, 70]} />);
  const control = container.querySelector<HTMLElement>(".mulbit-slider__control")!;
  const [from, to] = [...container.querySelectorAll("[data-drop]")];
  expect(from).not.toHaveAttribute("data-lifted");
  fireEvent.pointerDown(from!, { button: 0, buttons: 1, pointerId: 1, clientX: 40 });
  await waitFor(() => expect(from).toHaveAttribute("data-lifted", "up"));
  expect(to).not.toHaveAttribute("data-lifted");
  fireEvent.pointerUp(document, { pointerId: 1 });
  await waitFor(() => expect(from).not.toHaveAttribute("data-lifted"));
  // A key sends it on its way as well, and the coloured part lags behind the value just as the thumb does.
  fireEvent.keyDown(screen.getAllByRole("slider")[1]!, { key: "End" });
  await waitFor(() => expect(parseFloat(control.style.getPropertyValue("--mulbit-slider-lag-end"))).toBeLessThan(0));
  await waitFor(() => expect(to).not.toHaveAttribute("data-lifted"), { timeout: 2000 });
  expect(control.style.getPropertyValue("--mulbit-slider-lag-end")).toBe("");
});

it("lifts the thumb the finger goes on with, where thumbs change places", async () => {
  withLayout();
  const { container } = render(<Slider aria-label="가격대" defaultValue={[20, 70]} thumbCollisionBehavior="swap" />);
  const [from, to] = [...container.querySelectorAll("[data-drop]")];
  fireEvent.pointerDown(from!, { button: 0, buttons: 1, pointerId: 1, clientX: 40 });
  await waitFor(() => expect(from).toHaveAttribute("data-lifted", "up"));
  // What the slider does when they have met.
  fireEvent.focusIn(to!.querySelector("input")!);
  await waitFor(() => expect(to).toHaveAttribute("data-lifted", "up"));
  await waitFor(() => expect(from).not.toHaveAttribute("data-lifted"), { timeout: 2000 });
  fireEvent.pointerUp(document, { pointerId: 1 });
  await waitFor(() => expect(to).not.toHaveAttribute("data-lifted"), { timeout: 2000 });
});

it("lifts the lower thumb of two at the very end, which is the one that can be moved", async () => {
  withLayout();
  const { container } = render(<Slider aria-label="가격대" defaultValue={[100, 100]} />);
  const [from, to] = [...container.querySelectorAll("[data-drop]")];
  fireEvent.pointerDown(to!, { button: 0, buttons: 1, pointerId: 1, clientX: 300 });
  await waitFor(() => expect(from).toHaveAttribute("data-lifted", "up"));
  expect(to).not.toHaveAttribute("data-lifted");
  fireEvent.pointerUp(document, { pointerId: 1 });
});

it.each([
  ["got wider", 200],
  ["was not shown at first", 0],
])("goes on from where it is seen after it %s", async (_, before) => {
  withLayout(before);
  const { container } = render(<Slider aria-label="음량" defaultValue={50} />);
  const thumb = container.querySelector<HTMLElement>("[data-drop]")!;
  withLayout(600);
  fireEvent.keyDown(screen.getByRole("slider"), { key: "ArrowRight" });
  // One step is 6px, and the thumb was 200 to 300px from here.
  expect(await strays(thumb)).toBeLessThan(10);
});

it("lets go of the thumb when it is disabled under the finger, and can be held again afterwards", async () => {
  withLayout();
  const { container, rerender } = render(<Slider aria-label="음량" defaultValue={50} />);
  const thumb = container.querySelector<HTMLElement>("[data-drop]")!;
  const press = () => fireEvent.pointerDown(thumb, { button: 0, buttons: 1, pointerId: 1, clientX: 100 });
  press();
  await waitFor(() => expect(thumb).toHaveAttribute("data-lifted", "up"));
  rerender(<Slider aria-label="음량" defaultValue={50} disabled />);
  await waitFor(() => expect(thumb).not.toHaveAttribute("data-lifted"));
  rerender(<Slider aria-label="음량" defaultValue={50} />);
  press();
  await waitFor(() => expect(thumb).toHaveAttribute("data-lifted", "up"));
  fireEvent.pointerUp(document, { pointerId: 1 });
  await waitFor(() => expect(thumb).not.toHaveAttribute("data-lifted"));
});

/** A finger or a pen on a slider that is 100px wide and has 40 at first. The slider hears of it twice, and of the second kind to the very end. */
function touchOf(control: Element, pointerType: "touch" | "pen") {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 100, 24));
  const at = (x: number, y: number) => ({ pointerId: 1, pointerType, button: 0, buttons: 1, clientX: x, clientY: y });
  const touches = (x: number, y: number) => ({ changedTouches: [{ identifier: 1, target: control, clientX: x, clientY: y } as unknown as Touch] });
  return {
    down(x: number, y: number) {
      fireEvent.pointerDown(control, at(x, y));
      fireEvent.touchStart(control, touches(x, y));
    },
    move(x: number, y: number) {
      fireEvent.pointerMove(control, at(x, y));
      fireEvent.touchMove(control, touches(x, y));
    },
    taken: () => fireEvent.pointerCancel(control, at(0, 0)),
    // After that there are only these.
    drift: (x: number, y: number) => fireEvent.touchMove(control, touches(x, y)),
    up(x: number, y: number) {
      fireEvent.pointerUp(control, { ...at(x, y), buttons: 0 });
      fireEvent.touchEnd(control, touches(x, y));
    },
  };
}
function touched(by: "touch" | "pen" = "touch") {
  const told: string[] = [];
  const { container } = render(
    <Slider aria-label="음량" defaultValue={40} onValueChange={(value) => told.push(`${value}`)} onValueCommitted={(value) => told.push(`saved ${value}`)} />,
  );
  return { told, finger: touchOf(container.querySelector(".mulbit-slider__control")!, by) };
}

it("hears nothing of a finger that lands on it and scrolls the page", () => {
  const { told, finger } = touched();
  finger.down(20, 10);
  finger.move(22, 3);
  finger.taken();
  finger.drift(25, -60);
  finger.up(28, -90);
  expect(told).toEqual([]);
  // Nor of one that has gone up or down where nothing can be scrolled.
  finger.down(20, 10);
  finger.move(22, -20);
  finger.move(80, -20);
  finger.up(80, -20);
  expect(told).toEqual([]);
  // What comes after is heard again.
  fireEvent.keyDown(screen.getByRole("slider"), { key: "ArrowRight" });
  expect(told).toEqual(["41", "saved 41"]);
});

it("takes a tap when the finger is lifted, and a finger that goes to the side at once", () => {
  const { told, finger } = touched();
  finger.down(20, 10);
  finger.move(22, 12);
  expect(told).toEqual([]);
  finger.up(22, 12);
  expect(told.splice(0)).toEqual(["20", "saved 20"]);
  finger.down(20, 10);
  finger.move(30, 14);
  finger.move(50, 40);
  finger.up(50, 40);
  expect(told).toEqual(["30", "50", "saved 50"]);
});

it("goes on with a pen that has gone up or down first, as it does not scroll everywhere", () => {
  const { told, finger: pen } = touched("pen");
  pen.down(40, 10);
  pen.move(40, 0);
  pen.move(41, -12);
  expect(told).toEqual([]);
  pen.move(50, -14);
  pen.move(20, -14);
  pen.up(20, -14);
  expect(told.splice(0)).toEqual(["50", "20", "saved 20"]);
  // Straight, and more down than to the side.
  pen.down(20, 10);
  pen.move(30, 22);
  pen.move(40, 34);
  pen.move(50, 46);
  pen.up(50, 46);
  expect(told).toEqual(["40", "50", "saved 50"]);
});

it.each([
  ["at once", [[28, -40]]],
  ["late", [[23, -20], [26, -50], [30, -80]]],
])("hears nothing of a pen that the browser takes %s to scroll the page", (_, moves) => {
  const { told, finger: pen } = touched("pen");
  pen.down(20, 10);
  for (const [x, y] of moves) pen.move(x!, y!);
  pen.taken();
  pen.drift(60, -90);
  pen.up(60, -90);
  // Nor of one that is lifted elsewhere: that was no tap.
  pen.down(20, 10);
  pen.move(21, -8);
  pen.up(21, -8);
  expect(told).toEqual([]);
});

it("goes back when the finger is taken away in the middle of it", () => {
  const { told, finger } = touched();
  finger.down(20, 10);
  finger.move(30, 12);
  finger.taken();
  finger.drift(35, -40);
  finger.up(35, -80);
  expect(told).toEqual(["30", "40"]);
});

it("can turn from one value into a range and back", () => {
  const { rerender } = render(<Slider<number | readonly [number, number]> aria-label="가격" value={30} />);
  rerender(<Slider<number | readonly [number, number]> aria-label="가격" value={[20, 60]} />);
  expect(screen.getAllByRole("slider").map((each) => each.getAttribute("aria-valuenow"))).toEqual(["20", "60"]);
  rerender(<Slider<number | readonly [number, number]> aria-label="가격" value={40} />);
  expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "40");
});

it("waits at its start while there is nothing to choose from", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const { rerender } = render(<Slider aria-label="재생 위치" value={0} max={0} />);
  const thumb = screen.getByRole("slider");
  expect(thumb).toBeDisabled();
  expect(thumb).toHaveAttribute("aria-valuenow", "0");
  expect(warn).not.toHaveBeenCalled();
  // The song is there.
  rerender(<Slider aria-label="재생 위치" value={74} max={214} />);
  expect(thumb).toBeEnabled();
  expect(thumb).toHaveAttribute("aria-valuenow", "74");
});
