import type { ComponentProps } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { BottomNavigation } from "../../src/components/bottom-navigation/index.ts";
import { expectAccessible } from "./a11y.ts";

/** Who wants to know when an element has another size. */
const looks = vi.hoisted(() => new Set<{ node: Element; look: () => (() => void) | void }>());
vi.mock("../../src/glass/together.ts", async (original) => ({
  ...(await original<object>()),
  sizes: {
    observe(node: Element, look: () => (() => void) | void) {
      const each = { node, look };
      looks.add(each);
      return () => void looks.delete(each);
    },
  },
}));

const Example = (props: ComponentProps<typeof BottomNavigation.Root>) => (
  <BottomNavigation.Root aria-label="주요 화면" {...props}>
    <BottomNavigation.Item value="home" icon={<svg />} activeIcon={<svg data-testid="home-active" />}>
      홈
    </BottomNavigation.Item>
    <BottomNavigation.Item value="chat" icon={<svg />} badge={<span>3</span>}>
      대화
    </BottomNavigation.Item>
    <BottomNavigation.Item value="me" icon={<svg />}>
      나
    </BottomNavigation.Item>
  </BottomNavigation.Root>
);
const current = () => document.querySelector("[aria-current=page]");

it("is a named navigation that says which page is shown", async () => {
  render(
    <Example defaultValue="home" trailing={<BottomNavigation.IconButton icon={<svg />} aria-label="검색" />} />,
  );
  expect(screen.getByRole("navigation", { name: "주요 화면" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "홈" })).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("button", { name: "대화 3" })).not.toHaveAttribute("aria-current");
  expect(screen.getByRole("button", { name: "검색" })).toHaveAttribute("type", "button");
  await expectAccessible();
});

it("moves to the item that is pressed and tells so once", async () => {
  const change = vi.fn();
  const press = vi.fn();
  render(
    <BottomNavigation.Root aria-label="주요 화면" defaultValue="home" onValueChange={change}>
      <BottomNavigation.Item value="home" icon={<svg />}>
        홈
      </BottomNavigation.Item>
      <BottomNavigation.Item value="me" icon={<svg />} onClick={press}>
        나
      </BottomNavigation.Item>
    </BottomNavigation.Root>,
  );
  const me = screen.getByRole("button", { name: "나" });
  await userEvent.click(me);
  expect(change).toHaveBeenCalledExactlyOnceWith("me", { event: expect.any(Event) });
  expect(current()).toBe(me);
  // Pressing it again is for the app, to scroll up or the like.
  await userEvent.click(me);
  expect(change).toHaveBeenCalledOnce();
  expect(press).toHaveBeenCalledTimes(2);
});

it("stays where its value says, and nowhere for null", async () => {
  const { rerender } = render(<Example value="home" />);
  await userEvent.click(screen.getByRole("button", { name: "나" }));
  expect(current()).toHaveAccessibleName("홈");
  rerender(<Example value="me" />);
  expect(current()).toHaveAccessibleName("나");
  rerender(<Example value={null} />);
  expect(current()).toBeNull();
});

it("shows the active icon in place of the other", () => {
  const { rerender } = render(<Example value="home" />);
  const shown = () => !screen.getByTestId("home-active").parentElement!.hasAttribute("data-off");
  expect(shown()).toBe(true);
  rerender(<Example value="me" />);
  expect(shown()).toBe(false);
});

it("can be links, which open in another tab without moving this one", () => {
  const change = vi.fn();
  render(
    <BottomNavigation.Root aria-label="주요 화면" defaultValue="home" onValueChange={change}>
      <BottomNavigation.Item value="home" icon={<svg />} render={<a href="#home" />}>
        홈
      </BottomNavigation.Item>
      <BottomNavigation.Item value="me" icon={<svg />} render={<a href="#me" />}>
        나
      </BottomNavigation.Item>
    </BottomNavigation.Root>,
  );
  const link = screen.getByRole("link", { name: "나" });
  expect(link).not.toHaveAttribute("type");
  fireEvent.click(link, { metaKey: true });
  expect(change).not.toHaveBeenCalled();
  fireEvent.click(link);
  expect(link).toHaveAttribute("aria-current", "page");
});

it("passes on its ref, class name and style", () => {
  const ref = { current: null as HTMLElement | null };
  render(<Example ref={ref} className="mine" style={{ marginTop: 3 }} position="static" />);
  expect(ref.current).toBe(screen.getByRole("navigation"));
  expect(ref.current).toHaveClass("mine", "mulbit-bottom-navigation__root--position_static");
  expect(ref.current).toHaveStyle({ marginTop: "3px" });
});

it("does not move to an item that is disabled, a link neither", async () => {
  const change = vi.fn();
  render(
    <BottomNavigation.Root aria-label="주요 화면" defaultValue="home" onValueChange={change}>
      <BottomNavigation.Item value="home" icon={<svg />}>
        홈
      </BottomNavigation.Item>
      <BottomNavigation.Item value="chat" icon={<svg />} disabled>
        대화
      </BottomNavigation.Item>
      <BottomNavigation.Item value="me" icon={<svg />} disabled render={<a href="#me" />}>
        나
      </BottomNavigation.Item>
    </BottomNavigation.Root>,
  );
  expect(screen.getByRole("link", { name: "나" })).toHaveAttribute("aria-disabled", "true");
  await userEvent.click(screen.getByRole("link", { name: "나" }));
  await userEvent.click(screen.getByRole("button", { name: "대화" }));
  expect(change).not.toHaveBeenCalled();
  expect(current()).toHaveAccessibleName("홈");
});

it("has a disabled button beside it that is no glass", () => {
  render(<Example trailing={<BottomNavigation.IconButton icon={<svg />} aria-label="검색" disabled />} />);
  expect(screen.getByRole("button", { name: "검색" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "검색" })).not.toHaveClass("mulbit-glass");
});

it("takes the mark away with the choice, even while it is still on its way", async () => {
  // jsdom has no layout: every item is 80px wide, one beside the other.
  const width = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(80);
  const left = vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (this: HTMLElement) {
    return this.textContent?.startsWith("나") ? 160 : 0;
  });
  vi.useFakeTimers();
  try {
    const { rerender } = render(<Example value="home" />);
    const dock = current()!.parentElement!;
    expect(dock).toHaveAttribute("data-mark", "still");
    rerender(<Example value="me" />);
    await vi.advanceTimersByTimeAsync(50);
    expect(dock).toHaveAttribute("data-mark", "right");
    rerender(<Example value={null} />);
    await vi.advanceTimersByTimeAsync(2000);
    expect(dock).not.toHaveAttribute("data-mark");
  } finally {
    vi.useRealTimers();
    width.mockRestore();
    left.mockRestore();
  }
});

it("does not send the mark over the page while the dock is drawn in, or on its way out of that", async () => {
  let pane = 60;
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(80);
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (this: HTMLElement) {
    return this.matches("[class*=__pane]") ? pane : 240;
  });
  vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (this: HTMLElement) {
    return this.textContent?.startsWith("나") ? 160 : 0;
  });
  vi.useFakeTimers();
  try {
    const { rerender } = render(<Example value="home" minimized />);
    const dock = current()!.parentElement!;
    const show = async (value: string, minimized: boolean, after = 50) => {
      rerender(<Example value={value} minimized={minimized} />);
      await vi.advanceTimersByTimeAsync(after);
      return `${dock.style.getPropertyValue("--mulbit-mark-x")}${dock.hasAttribute("data-lifted") ? " as a lens" : ""}`;
    };
    expect(await show("me", true)).toBe("160px");
    // At once with the place, and a moment later.
    expect(await show("home", false)).toBe("0px");
    expect(await show("me", false)).toBe("160px");
    pane = 240;
    expect(await show("home", false)).toBe("0px as a lens");
    // The page scrolls down before it has arrived.
    expect(await show("home", true)).toBe("0px");
    expect(await show("home", false)).toBe("0px");
    expect(await show("me", false)).toBe("160px as a lens");
    expect(await show("me", false, 2000)).toBe("160px");
  } finally {
    vi.useRealTimers();
    vi.restoreAllMocks();
  }
});

it("puts the mark back when the dock is drawn in while a finger has hold of it, and chooses nothing", async () => {
  let pane = 240;
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(80);
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (this: HTMLElement) {
    return this.matches("[class*=__pane]") ? pane : 240;
  });
  vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (this: HTMLElement) {
    return this.textContent?.startsWith("나") ? 160 : this.textContent?.includes("대화") ? 80 : 0;
  });
  const told = vi.fn();
  const { rerender } = render(<Example value="home" onValueChange={told} minimized={false} />);
  const dock = current()!.parentElement!;
  const drag = (small: boolean) => {
    fireEvent.pointerDown(current()!, { button: 0, buttons: 1, isPrimary: true, pointerId: 1, clientX: 40 });
    fireEvent.pointerMove(document, { buttons: 1, pointerId: 1, clientX: 120 });
    if (small) {
      pane = 60;
      rerender(<Example value="home" onValueChange={told} minimized />);
    }
    fireEvent.pointerMove(document, { buttons: 1, pointerId: 1, clientX: 200 });
    fireEvent.pointerUp(document, { pointerId: 1 });
  };
  drag(false);
  expect(told).toHaveBeenLastCalledWith("me", expect.anything());
  told.mockClear();
  drag(true);
  await waitFor(() => expect(dock.style.getPropertyValue("--mulbit-mark-x")).toBe("0px"));
  expect(told).not.toHaveBeenCalled();
  vi.restoreAllMocks();
});

const nav = () => screen.getByRole("navigation");
/** jsdom has no layout, so the page is given a height. */
function tallPage() {
  const page = document.documentElement;
  const height = vi.spyOn(page, "scrollHeight", "get").mockReturnValue(3000);
  const seen = vi.spyOn(page, "clientHeight", "get").mockReturnValue(800);
  page.scrollTop = 0;
  return () => {
    height.mockRestore();
    seen.mockRestore();
    page.scrollTop = 0;
  };
}
const scrollTo = (top: number) => {
  document.documentElement.scrollTop = top;
  fireEvent.scroll(document);
};

it("makes room while the page scrolls down, and comes back on the way up and at the top", () => {
  const undo = tallPage();
  const change = vi.fn();
  render(<Example defaultValue="home" minimizeOnScroll onMinimizedChange={change} />);
  scrollTo(20);
  expect(nav()).not.toHaveAttribute("data-minimized");
  scrollTo(90);
  expect(nav()).toHaveAttribute("data-minimized");
  scrollTo(400);
  expect(change).toHaveBeenCalledExactlyOnceWith(true, { event: expect.any(Event) });
  // Not for a finger that only trembles.
  scrollTo(392);
  scrollTo(400);
  expect(nav()).toHaveAttribute("data-minimized");
  scrollTo(380);
  expect(nav()).not.toHaveAttribute("data-minimized");
  scrollTo(500);
  scrollTo(0);
  expect(nav()).not.toHaveAttribute("data-minimized");
  undo();
});

it("keeps its size while the page scrolls, unless it is asked to make room", () => {
  const undo = tallPage();
  const change = vi.fn();
  render(<Example defaultValue="home" onMinimizedChange={change} />);
  for (const top of [90, 400, 380, 500]) {
    scrollTo(top);
    expect(nav()).not.toHaveAttribute("data-minimized");
  }
  expect(change).not.toHaveBeenCalled();
  undo();
});

it("only gets smaller in the mode for that, with every item to press", async () => {
  const undo = tallPage();
  const [told, change] = [vi.fn(), vi.fn()];
  const accessory = vi.fn(() => <span>여름밤의 물빛</span>);
  const { container } = render(<Example defaultValue="home" minimizeOnScroll minimizeMode="scale" onMinimizedChange={told} onValueChange={change} accessory={accessory} />);
  const isScaled = () => !!container.querySelector("[data-scaled]");
  scrollTo(90);
  expect(told).toHaveBeenCalledExactlyOnceWith(true, { event: expect.any(Event) });
  expect(isScaled()).toBe(true);
  // Nothing of it is drawn in, and what lies over the dock stays there.
  expect(nav()).not.toHaveAttribute("data-minimized");
  expect(container.querySelector("[data-small]")).toBeNull();
  expect(accessory).toHaveBeenLastCalledWith({ minimized: false });
  // The chosen one can be pressed again, as the page may go to its top by that.
  fireEvent.click(screen.getByRole("button", { name: "홈" }));
  expect(isScaled()).toBe(true);
  // Another page begins with all of it.
  fireEvent.click(screen.getByRole("button", { name: "나" }));
  expect(change).toHaveBeenCalledExactlyOnceWith("me", { event: expect.any(Event) });
  expect(isScaled()).toBe(false);
  scrollTo(200);
  expect(isScaled()).toBe(true);
  scrollTo(180);
  expect(isScaled()).toBe(false);
  scrollTo(300);
  await userEvent.tab();
  expect(isScaled()).toBe(false);
  expect(told.mock.calls.map(([to]) => to)).toEqual([true, false, true, false, true, false]);
  undo();
});

it("stays for 40px once a press has brought it back, also far down the page", () => {
  const undo = tallPage();
  const { container } = render(<Example defaultValue="home" minimizeOnScroll minimizeMode="scale" />);
  const isScaled = () => !!container.querySelector("[data-scaled]");
  scrollTo(400);
  expect(isScaled()).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "나" }));
  for (const top of [401, 410, 440]) {
    scrollTo(top);
    expect(isScaled(), `${top}`).toBe(false);
  }
  scrollTo(441);
  expect(isScaled()).toBe(true);
  undo();
});

it("opens its search in full size, whatever the mode is", async () => {
  const { container } = render(<Example defaultValue="home" minimizeMode="scale" defaultMinimized trailing={<BottomNavigation.Search />} />);
  expect(container.querySelector("[data-scaled]")).not.toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "검색" }));
  expect(container.querySelector("[data-scaled]")).toBeNull();
  expect(container.querySelector("[data-small]")).not.toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "홈" }));
  expect(container.querySelector("[data-scaled]")).not.toBeNull();
  await expectAccessible();
});

it("keeps the finger that holds a link, and leaves a mouse its menu", async () => {
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(80);
  render(
    <BottomNavigation.Root aria-label="주요 화면" value="home">
      <BottomNavigation.Item value="home" icon={<svg />} render={<a href="#home" />}>
        홈
      </BottomNavigation.Item>
    </BottomNavigation.Root>,
  );
  const link = screen.getByRole("link");
  const down = (pointerType: string) => {
    link.dispatchEvent(Object.assign(new MouseEvent("pointerdown", { bubbles: true, button: 0, buttons: 1 }), { pointerId: 1, isPrimary: true, pointerType }));
    expect(document.querySelector("[data-held]")).not.toBeNull();
    // `false` when it was prevented.
    return fireEvent.contextMenu(link);
  };
  expect(down("touch")).toBe(false);
  expect(document.querySelector("[data-held]")).not.toBeNull();
  fireEvent.pointerUp(document, { pointerId: 1 });
  expect(down("mouse")).toBe(true);
  expect(document.querySelector("[data-held]")).toBeNull();
  vi.restoreAllMocks();
});

it("leaves an item that can be pressed, or nothing would bring the others back", async () => {
  render(
    <BottomNavigation.Root aria-label="주요 화면" value={null} defaultMinimized>
      <BottomNavigation.Item value="home" icon={<svg />} disabled>
        홈
      </BottomNavigation.Item>
      <BottomNavigation.Item value="chat" icon={<svg />}>
        대화
      </BottomNavigation.Item>
    </BottomNavigation.Root>,
  );
  expect(nav()).toHaveAttribute("data-minimized");
  await userEvent.click(screen.getByRole("button", { name: "대화" }));
  expect(nav()).not.toHaveAttribute("data-minimized");
});

it("does not take the bounce at the end of the page for a way up, and stays as it is without the option", () => {
  const undo = tallPage();
  const { rerender } = render(<Example defaultValue="home" minimizeOnScroll />);
  scrollTo(2200);
  scrollTo(2290);
  scrollTo(2200);
  expect(nav()).toHaveAttribute("data-minimized");
  scrollTo(0);
  rerender(<Example defaultValue="home" />);
  scrollTo(900);
  expect(nav()).not.toHaveAttribute("data-minimized");
  undo();
});

it("listens to the box that scrolls", () => {
  const box = { current: null as HTMLDivElement | null };
  render(
    <>
      <div ref={box} />
      <Example defaultValue="home" minimizeOnScroll scroller={box} />
    </>,
  );
  vi.spyOn(box.current!, "scrollHeight", "get").mockReturnValue(2000);
  box.current!.scrollTop = 300;
  fireEvent.scroll(box.current!);
  expect(nav()).toHaveAttribute("data-minimized");
});

it("follows the box that takes the place of another", () => {
  const box = { current: null as HTMLDivElement | null };
  const height = vi.spyOn(Element.prototype, "scrollHeight", "get").mockReturnValue(2000);
  const Page = ({ value }: { value: string }) => (
    <>
      {value !== "none" && <div key={value} ref={box} />}
      <Example value={value} minimizeOnScroll scroller={box} />
    </>
  );
  const { rerender } = render(<Page value="none" />);
  for (const value of ["home", "me"]) {
    rerender(<Page value={value} />);
    box.current!.scrollTop = 300;
    fireEvent.scroll(box.current!);
    expect(nav()).toHaveAttribute("data-minimized");
    box.current!.scrollTop = 0;
    fireEvent.scroll(box.current!);
    expect(nav()).not.toHaveAttribute("data-minimized");
  }
  height.mockRestore();
});

it("opens again with a press on the item that is left, which does nothing else then", async () => {
  const press = vi.fn();
  const change = vi.fn();
  render(
    <BottomNavigation.Root aria-label="주요 화면" defaultValue="me" onValueChange={change} defaultMinimized>
      <BottomNavigation.Item value="home" icon={<svg />}>
        홈
      </BottomNavigation.Item>
      <BottomNavigation.Item value="me" icon={<svg />} onClick={press} render={<a href="#me" />}>
        나
      </BottomNavigation.Item>
    </BottomNavigation.Root>,
  );
  const me = screen.getByRole("link", { name: "나" });
  expect(nav()).toHaveAttribute("data-minimized");
  expect(fireEvent.click(me)).toBe(false);
  expect(nav()).not.toHaveAttribute("data-minimized");
  expect(press).not.toHaveBeenCalled();
  fireEvent.click(me);
  expect(press).toHaveBeenCalledOnce();
  expect(change).not.toHaveBeenCalled();
});

it("can be told whether it is minimized", async () => {
  const change = vi.fn();
  const { rerender } = render(<Example defaultValue="home" minimized onMinimizedChange={change} />);
  await userEvent.click(screen.getByRole("button", { name: "홈" }));
  expect(change).toHaveBeenCalledExactlyOnceWith(false, { event: expect.any(Event) });
  expect(nav()).toHaveAttribute("data-minimized");
  rerender(<Example defaultValue="home" minimized={false} onMinimizedChange={change} />);
  expect(nav()).not.toHaveAttribute("data-minimized");
});

it("shows the items the keyboard goes to", async () => {
  render(<Example defaultValue="home" defaultMinimized />);
  await userEvent.tab();
  expect(screen.getByRole("button", { name: "홈" })).toHaveFocus();
  expect(nav()).toHaveAttribute("data-minimized");
  await userEvent.tab();
  expect(screen.getByRole("button", { name: "대화 3" })).toHaveFocus();
  expect(nav()).not.toHaveAttribute("data-minimized");
});

it("tells what stands over it how much room there is", () => {
  const accessory = ({ minimized }: { minimized: boolean }) => <button type="button">{minimized ? "재생" : "재생과 다음 곡"}</button>;
  const { rerender } = render(<Example defaultValue="home" accessory={accessory} minimized={false} />);
  expect(screen.getByRole("button", { name: "재생과 다음 곡" })).toBeInTheDocument();
  rerender(<Example defaultValue="home" accessory={accessory} minimized />);
  expect(screen.getByRole("button", { name: "재생" })).toBeInTheDocument();
});

it("opens the search into a field, and leads back by its item and by Escape", async () => {
  const open = vi.fn();
  const submit = vi.fn();
  render(<Example defaultValue="chat" trailing={<BottomNavigation.Search placeholder="이름, 말" onOpenChange={open} onSubmit={submit} />} />);
  expect(screen.queryByRole("searchbox")).toBeNull();
  const button = () => screen.getByRole("button", { name: "검색" });
  expect(button()).toHaveAttribute("aria-expanded", "false");
  await userEvent.click(button());
  expect(open).toHaveBeenLastCalledWith(true, { event: expect.any(Event) });
  expect(nav()).toHaveAttribute("data-searching");
  expect(screen.getByRole("searchbox", { name: "검색" })).toHaveFocus();
  await expectAccessible();
  await userEvent.keyboard("물결{Enter}");
  expect(submit).toHaveBeenCalledExactlyOnceWith("물결");
  // The first one empties the field, the second one closes it.
  await userEvent.keyboard("{Escape}");
  expect(screen.getByRole("searchbox")).toHaveValue("");
  await userEvent.keyboard("{Escape}");
  expect(screen.queryByRole("searchbox")).toBeNull();
  expect(button()).toHaveFocus();
  expect(nav()).not.toHaveAttribute("data-searching");

  await userEvent.click(button());
  await userEvent.click(screen.getByRole("button", { name: "대화 3" }));
  expect(open).toHaveBeenLastCalledWith(false, { event: expect.any(Event) });
  expect(screen.queryByRole("searchbox")).toBeNull();
  expect(current()).toHaveAccessibleName("대화 3");
});

it("keeps the search as it is told", async () => {
  const open = vi.fn();
  const ref = { current: null as HTMLInputElement | null };
  render(<Example defaultValue="home" minimized trailing={<BottomNavigation.Search ref={ref} aria-label="노래 찾기" open value="파도" onOpenChange={open} />} />);
  expect(ref.current).toBe(screen.getByRole("searchbox", { name: "노래 찾기" }));
  expect(ref.current).toHaveValue("파도");
  // It has the room now, so the bar counts as searched and not as minimized.
  expect(nav()).toHaveAttribute("data-searching");
  expect(nav()).not.toHaveAttribute("data-minimized");
  await userEvent.click(screen.getByRole("button", { name: "홈" }));
  expect(open).toHaveBeenCalledExactlyOnceWith(false, { event: expect.any(Event) });
  expect(screen.getByRole("searchbox")).toBeInTheDocument();
});

it("comes minimized from the server with nothing left to measure", () => {
  const box = document.createElement("div");
  box.innerHTML = renderToString(<Example defaultValue="chat" defaultMinimized />);
  // CSS puts it in the middle of the circle, and counts on what comes before the items.
  const stays = box.querySelector("[data-small] > [data-stays]")!;
  expect(stays).toHaveTextContent("대화");
  expect([...stays.parentElement!.children].indexOf(stays)).toBe(3);
  expect(stays.closest("[style]")).toBeNull();
});

it("takes nothing of the bottom of the screen while the page does not show it", async () => {
  let width = 0;
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(() => width);
  const { unmount } = render(<Example />);
  const dock = screen.getByRole("navigation");
  expect(dock).toHaveAttribute("data-gone");
  width = 390;
  for (const { node, look } of looks) if (node === dock) look()?.();
  expect(dock).not.toHaveAttribute("data-gone");
  unmount();
  // The glass comes off a moment later, once it is sure that the element does not come back.
  await Promise.resolve();
  expect(looks.size).toBe(0);
  // The server cannot know, and leaves the room for it, so that nothing moves on a phone.
  expect(renderToString(<Example />)).not.toContain("data-gone");
  vi.restoreAllMocks();
});
