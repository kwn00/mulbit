import type { ComponentProps } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { BottomNavigation } from "../../src/components/bottom-navigation/index.ts";
import { expectAccessible } from "./a11y.ts";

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
