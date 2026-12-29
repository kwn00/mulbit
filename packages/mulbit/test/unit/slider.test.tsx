import { cleanup, createEvent, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { cloneElement, type ComponentProps, type ReactElement, useState } from "react";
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

/**
 * A finger or a pen on a slider with a track of 200px, 2px for each of a hundred. It comes down so many px from the
 * middle of a thumb, or, without one, on the track. The slider hears of it twice, and of the second kind to the very end.
 * `other` is a second one on the same screen, and `next` one that comes when there is no other.
 */
function touched(slider: ReactElement<ComponentProps<typeof Slider>>, by: "touch" | "pen" = "touch") {
  withLayout();
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    const input = this.querySelector("input");
    return this.hasAttribute("data-drop") ? new DOMRect((+input!.value / +input!.max) * 200 - 14, 0, 28, 24) : new DOMRect(0, 0, 200, 24);
  });
  const told: string[] = [];
  const { container } = render(
    cloneElement(slider, {
      onValueChange: (value, details) => (told.push(`${value}`), slider.props.onValueChange?.(value as never, details)),
      onValueCommitted: (value) => told.push(`saved ${value}`),
    }),
  );
  let time = 1000;
  const hand = (id: number) => {
    let target: Element;
    const send = (type: "pointerDown" | "pointerMove" | "pointerUp" | "pointerCancel" | "touchStart" | "touchMove" | "touchEnd", x: number, y: number) => {
      const touch = [{ identifier: id, target, clientX: x, clientY: y } as unknown as Touch];
      const init = type.startsWith("touch")
        ? { changedTouches: touch, targetTouches: touch }
        : { pointerId: id, isPrimary: id !== 2, pointerType: by, button: 0, buttons: type === "pointerUp" ? 0 : 1, clientX: x, clientY: y };
      const event = createEvent[type](target, init);
      Object.defineProperty(event, "timeStamp", { value: time });
      return fireEvent(target, event);
    };
    return {
      down(x: number, y: number, thumb?: number) {
        target = thumb === undefined ? container.querySelector(".mulbit-slider__control")! : container.querySelectorAll(".mulbit-slider__reach")[thumb]!;
        const left = send("pointerDown", x, y);
        send("touchStart", x, y);
        // Whether it is left to the page.
        return left;
      },
      /** After so many ms. Says whether the page may scroll by it. */
      move(x: number, y: number, after = 16) {
        time += after;
        send("pointerMove", x, y);
        return send("touchMove", x, y);
      },
      taken: () => send("pointerCancel", 0, 0),
      // After that there are only these.
      drift: (x: number, y: number) => send("touchMove", x, y),
      up(x: number, y: number, after = 200) {
        time += after;
        send("pointerUp", x, y);
        send("touchEnd", x, y);
      },
    };
  };
  return { told, finger: hand(1), other: hand(2), next: hand(3), container };
}

it.each(["touch", "pen"] as const)("does nothing for a %s beside its thumb", async (by) => {
  const { told, finger, container } = touched(<Slider aria-label="음량" defaultValue={40} />, by);
  // A popup, for one, closes by what the browser makes of it.
  expect(finger.down(160, 10)).toBe(true);
  finger.up(160, 10);
  finger.down(160, 10);
  expect(finger.move(190, 12, 300)).toBe(true);
  finger.move(120, 12);
  await new Promise((done) => setTimeout(done, 50));
  finger.up(120, 12);
  expect(told).toEqual([]);
  expect(container.querySelector("[data-lifted],[data-dragging]")).toBeNull();
  expect(screen.getByRole("slider")).not.toHaveFocus();
});

it.each(["touch", "pen"] as const)("lifts its thumb for a %s, and tells nothing until that goes to the side", async (by) => {
  const { told, finger, container } = touched(<Slider aria-label="음량" defaultValue={40} />, by);
  finger.down(95, 30, 0);
  await waitFor(() => expect(container.querySelector("[data-drop]")).toHaveAttribute("data-lifted", "up"));
  finger.move(98, 33);
  finger.up(98, 33);
  expect(told).toEqual([]);
  // The thumb stays as far from the finger as it was, 15px to the left of it.
  finger.down(95, 30, 0);
  finger.move(105, 34);
  finger.move(135, 90);
  finger.up(135, 90);
  expect(told).toEqual(["45", "60", "saved 60"]);
});

it("hears nothing of a finger that comes down on the thumb and scrolls the page", async () => {
  const { told, finger, container } = touched(<Slider aria-label="음량" defaultValue={40} />);
  finger.down(80, 10, 0);
  expect(finger.move(82, 3)).toBe(true);
  finger.taken();
  finger.drift(85, -60);
  finger.up(88, -90);
  // Nor of one that has gone up or down where nothing can be scrolled.
  finger.down(80, 10, 0);
  expect(finger.move(82, -20)).toBe(true);
  await waitFor(() => expect(container.querySelector("[data-drop]")).not.toHaveAttribute("data-lifted", "up"));
  finger.move(140, -20);
  finger.up(140, -20);
  expect(told).toEqual([]);
  // What comes after is heard again.
  fireEvent.keyDown(screen.getByRole("slider"), { key: "ArrowRight" });
  expect(told).toEqual(["41", "saved 41"]);
});

it("holds the page still once the finger has rested on the thumb, and only slides to the side", () => {
  const { told, finger } = touched(<Slider aria-label="음량" defaultValue={40} />);
  const heard = vi.fn();
  document.addEventListener("touchmove", heard, true);
  finger.down(80, 10, 0);
  expect(finger.move(81, 6, 160)).toBe(false);
  expect(finger.move(82, -120)).toBe(false);
  expect(told).toEqual([]);
  // Nor does a sheet around it go along.
  expect(heard).not.toHaveBeenCalled();
  expect(finger.move(100, -150)).toBe(false);
  finger.up(100, -150);
  expect(told).toEqual(["50", "saved 50"]);
  document.removeEventListener("touchmove", heard, true);
});

it("goes back when the finger is taken away in the middle of it", () => {
  const { told, finger } = touched(<Slider aria-label="음량" defaultValue={40} />);
  finger.down(80, 10, 0);
  finger.move(100, 12);
  finger.taken();
  finger.drift(110, -40);
  finger.up(110, -80);
  expect(told).toEqual(["50", "40"]);
});

/** Slides to the side by so many px every 16ms, and is lifted a little later. */
function fling(finger: ReturnType<typeof touched>["finger"], from: number, by: number, times = 8, thumb = 0, after = 0) {
  finger.down(from, 10, thumb);
  for (let i = 1; i <= times; i++) finger.move(from + by * i, 10);
  finger.up(from + by * times, 10, after);
}

it("goes on a little when it is let go with speed, and tells the page of that at once", () => {
  const { told, finger } = touched(<Slider aria-label="음량" defaultValue={0} />);
  fling(finger, 0, 8);
  // 500px/s for a tenth of a second.
  expect(told.slice(-3)).toEqual(["32", "57", "saved 57"]);
});

it.each([
  ["is slow", 0.8, 0],
  ["had stopped before", 8, 60],
])("stays where the finger has left it when that %s", (_, by, after) => {
  const { told, finger } = touched(<Slider aria-label="음량" defaultValue={0} />);
  fling(finger, 0, by, 20, 0, after);
  expect(told.at(-1)).toBe(`saved ${by * 10}`);
  expect(told.at(-2)).toBe(`${by * 10}`);
});

it("stays when the finger only gives a start as it is lifted", () => {
  const { told, finger } = touched(<Slider aria-label="음량" defaultValue={0} />);
  finger.down(0, 10, 0);
  finger.move(40, 10);
  finger.move(43, 10, 300);
  finger.move(46, 10);
  finger.up(46, 10, 5);
  expect(told.slice(-2)).toEqual(["23", "saved 23"]);
});

it("goes on no further than to its end, to the other thumb, or to the next step", () => {
  const { told, finger } = touched(<Slider aria-label="음량" defaultValue={80} />);
  fling(finger, 160, 8, 4);
  expect(told.slice(-2)).toEqual(["100", "saved 100"]);
  cleanup();
  const range = touched(<Slider aria-label="가격대" defaultValue={[20, 60]} minStepsBetweenValues={5} />);
  fling(range.finger, 40, 8);
  expect(range.told.slice(-2)).toEqual(["55,60", "saved 55,60"]);
  cleanup();
  // A step is 50px here. From between two of them it is no nearer to the next.
  const steps = touched(<Slider aria-label="글자 크기" defaultValue={1} max={4} />);
  fling(steps.finger, 50, 2, 11);
  expect(steps.told).toEqual([]);
  fling(steps.finger, 50, 5, 4);
  expect(steps.told).toEqual(["2", "saved 2"]);
});

it.each([
  ["the lower thumb", 0, 30, "50,65"],
  ["the lower thumb", 0, -30, "35,50"],
  ["the upper thumb", 1, 30, "50,65"],
  ["the upper thumb", 1, -30, "35,50"],
])("draws two in the same place apart, whichever lies on top: %s (%i) by %ipx", (_, top, by, expected) => {
  const { told, finger } = touched(<Slider aria-label="가격대" defaultValue={[50, 50]} />);
  finger.down(100, 10, top);
  finger.move(100 + by, 10, 300);
  finger.up(100 + by, 10);
  expect(told).toEqual([expected, `saved ${expected}`]);
  // From there on they push each other again, also when they meet with the finger still on one of them.
  const [low, high] = expected.split(",").map((value) => +value * 2) as [number, number];
  finger.down(low, 10, 0);
  finger.move(high, 10, 300);
  finger.move(high + 20, 10);
  finger.up(high + 20, 10);
  expect(told.at(-1)).toBe(`saved ${high / 2 + 10},${high / 2 + 10}`);
});

it("hears only of the finger that has hold of a thumb, and saves what is seen", () => {
  const { told, finger, other } = touched(<Slider aria-label="가격대" defaultValue={[40, 60]} />);
  finger.down(80, 10, 0);
  finger.move(60, 10);
  // On the other thumb, on the same one, and beside them.
  for (const thumb of [1, 0, undefined]) {
    other.down(120, 10, thumb);
    other.move(150, 10);
    finger.move(58, 10);
    other.up(150, 10);
  }
  finger.move(40, 10, 300);
  other.down(120, 10, 1);
  finger.up(40, 10);
  other.move(170, 10);
  other.up(170, 10);
  expect(told).toEqual(["30,60", "29,60", "20,60", "saved 20,60"]);
  // Another finger that is on the screen first does not keep it from being taken.
  other.down(180, 10);
  finger.down(120, 10, 1);
  finger.move(140, 10, 300);
  finger.up(140, 10);
  expect(told.slice(-2)).toEqual(["20,70", "saved 20,70"]);
});

it("leaves the event of another finger as it is for the page, and is not moved by a finger while a mouse holds a thumb", () => {
  // jsdom only knows the pointer of a mouse with the id 1.
  vi.spyOn(HTMLElement.prototype, "setPointerCapture").mockReturnValue();
  const { told, finger, other, container } = touched(<Slider aria-label="가격대" defaultValue={[40, 60]} />);
  const heard: boolean[] = [];
  const hear = (event: Event) => void heard.push("changedTouches" in event);
  // On its way down, where it is, and on its way up.
  window.addEventListener("pointerup", hear, true);
  container.addEventListener("pointerup", hear);
  window.addEventListener("pointerup", hear);
  finger.down(80, 10, 0);
  finger.move(60, 10);
  other.down(120, 10, 1);
  other.up(120, 10);
  finger.move(40, 10, 300);
  finger.up(40, 10);
  window.removeEventListener("pointerup", hear, true);
  window.removeEventListener("pointerup", hear);
  expect(heard).toEqual(Array(6).fill(false));
  expect(told).toEqual(["30,60", "20,60", "saved 20,60"]);
  const [thumb] = container.querySelectorAll(".mulbit-slider__reach");
  fireEvent.pointerDown(thumb!, { pointerId: 9, pointerType: "mouse", isPrimary: true, button: 0, buttons: 1, clientX: 40, clientY: 10 });
  other.down(120, 10, 1);
  other.move(160, 10);
  fireEvent.pointerUp(document, { pointerId: 9, pointerType: "mouse", isPrimary: true, clientX: 40, clientY: 10 });
  expect(told.filter((each) => !each.startsWith("saved"))).toEqual(["30,60", "20,60"]);
});

it("gives the focus to the thumb that slides when two in one place are pulled apart at once", async () => {
  for (const [to, index] of [[80, 0], [120, 1]] as const) {
    const { finger, container } = touched(<Slider aria-label="가격대" defaultValue={[50, 50]} />);
    finger.down(100, 10, 1 - index);
    finger.move(to, 10);
    await waitFor(() => expect(container.querySelectorAll("input")[index]).toHaveFocus());
    // Nor does it go to the other one after that.
    await new Promise((done) => setTimeout(done, 60));
    expect(container.querySelectorAll("input")[index]).toHaveFocus();
    finger.up(to, 10);
    cleanup();
  }
});

it("leaves the focus where the page has put it while a thumb of a range slides", async () => {
  const { finger, container } = touched(<Slider aria-label="가격대" defaultValue={[40, 60]} />);
  const note = document.body.appendChild(document.createElement("input"));
  finger.down(80, 10, 0);
  finger.move(60, 10);
  await waitFor(() => expect(container.querySelectorAll("input")[0]).toHaveFocus());
  note.focus();
  finger.move(40, 10);
  await new Promise((done) => setTimeout(done, 60));
  expect(note).toHaveFocus();
  finger.up(40, 10);
  note.remove();
});

it("leaves the event of another finger alone when it is not told of touches, as with some pens", () => {
  vi.spyOn(HTMLElement.prototype, "setPointerCapture").mockReturnValue();
  const { container } = touched(<Slider aria-label="음량" defaultValue={40} />);
  const heard: boolean[] = [];
  const hear = (event: Event) => void heard.push("changedTouches" in event);
  window.addEventListener("pointerup", hear);
  const [thumb] = container.querySelectorAll(".mulbit-slider__reach");
  fireEvent.pointerDown(thumb!, { pointerId: 7, pointerType: "pen", isPrimary: true, button: 0, buttons: 1, clientX: 80, clientY: 10 });
  fireEvent.pointerMove(document, { pointerId: 7, pointerType: "pen", isPrimary: true, buttons: 1, clientX: 120, clientY: 10 });
  fireEvent.pointerUp(document, { pointerId: 8, pointerType: "touch", clientX: 300, clientY: 300 });
  fireEvent.pointerUp(document, { pointerId: 7, pointerType: "pen", isPrimary: true, clientX: 120, clientY: 10 });
  window.removeEventListener("pointerup", hear);
  expect(heard).toEqual([false, false]);
});

it("can be taken again when the page has not been told that the finger is gone", () => {
  // jsdom only knows the pointer of a mouse.
  vi.spyOn(HTMLElement.prototype, "setPointerCapture").mockReturnValue();
  const { told, finger, next } = touched(<Slider aria-label="음량" defaultValue={40} />);
  finger.down(80, 10, 0);
  finger.move(100, 10, 300);
  next.down(100, 10, 0);
  next.move(120, 10, 300);
  next.up(120, 10);
  expect(told).toEqual(["50", "60", "saved 60"]);
});

it("does not go on for a reader who wants less motion, nor against the will of the page", () => {
  const { told, finger } = touched(<Slider aria-label="음량" defaultValue={0} onValueChange={(value, details) => value > 40 && details.cancel()} />);
  fling(finger, 0, 8);
  expect(told.slice(-3)).toEqual(["32", "57", "saved 32"]);
  cleanup();
  vi.spyOn(window, "matchMedia").mockImplementation((query) => ({ matches: query.includes("reduced-motion") }) as MediaQueryList);
  const calm = touched(<Slider aria-label="음량" defaultValue={0} />);
  fling(calm.finger, 0, 8);
  expect(calm.told.slice(-2)).toEqual(["32", "saved 32"]);
});

it("jumps to a mouse beside its thumb, also where a finger would have hold of that", () => {
  const { told, container } = touched(<Slider aria-label="음량" defaultValue={40} />);
  const reach = container.querySelector(".mulbit-slider__reach")!;
  const press = (x: number) => {
    fireEvent.pointerDown(reach, { pointerId: 1, pointerType: "mouse", button: 0, buttons: 1, clientX: x, clientY: 10 });
    fireEvent.pointerUp(reach, { pointerId: 1, pointerType: "mouse", clientX: x, clientY: 10 });
  };
  press(90);
  expect(told).toEqual([]);
  press(100);
  expect(told).toEqual(["50", "saved 50"]);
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

it("keeps a mouse that slides from marking text, and leaves alone what the browser makes of a tap", () => {
  const { container, rerender } = render(<Slider aria-label="음량" defaultValue={40} />);
  const control = container.querySelector(".mulbit-slider__control")!;
  /** Whether the browser goes on with it: marks text, and takes the focus away from where it is. */
  const goesOn = (pointerType: string) => {
    fireEvent.pointerDown(control, { pointerId: 1, pointerType, button: 0, buttons: 1, clientX: 90, clientY: 10 });
    const does = fireEvent.mouseDown(control, { button: 0, clientX: 90, clientY: 10 });
    fireEvent.pointerUp(control, { pointerId: 1, pointerType, clientX: 90, clientY: 10 });
    return does;
  };
  expect(goesOn("mouse")).toBe(false);
  expect(goesOn("touch")).toBe(true);
  rerender(<Slider aria-label="음량" defaultValue={40} disabled />);
  expect(goesOn("mouse")).toBe(true);
});
