import { Toggle } from "@base-ui/react/toggle";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ButtonGroup, ButtonGroupItem, ButtonGroupSeparator, Toolbar, ToolbarButton, ToolbarSpacer } from "../../src/components/button-group/index.ts";
import { Menu } from "../../src/components/menu/index.ts";
import { expectAccessible } from "./a11y.ts";

const button = (name: string) => screen.getByRole("button", { name });

it("is a toolbar with one tab stop, whose arrow keys go from button to button", async () => {
  render(
    <>
      <ButtonGroup aria-label="파일">
        <ButtonGroupItem icon={<svg />}>공유</ButtonGroupItem>
        <ButtonGroupItem disabled>복사</ButtonGroupItem>
        <ButtonGroupSeparator />
        <ButtonGroupItem icon={<svg />} aria-label="삭제" />
      </ButtonGroup>
      <button type="button">다음</button>
    </>,
  );
  expect(screen.getByRole("toolbar", { name: "파일" })).toHaveAttribute("aria-orientation", "horizontal");
  expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
  await userEvent.tab();
  expect(button("공유")).toHaveFocus();
  // What cannot be used now can still be found.
  await userEvent.keyboard("{ArrowRight}");
  expect(button("복사")).toHaveFocus();
  expect(button("복사")).toHaveAttribute("aria-disabled", "true");
  await userEvent.keyboard("{ArrowRight}");
  expect(button("삭제")).toHaveFocus();
  await userEvent.keyboard("{ArrowRight}");
  expect(button("공유")).toHaveFocus();
  await userEvent.tab();
  expect(button("다음")).toHaveFocus();
  await expectAccessible();
});

it("goes up and down when it stands", async () => {
  render(
    <ButtonGroup orientation="vertical" aria-label="지도 크기" size="large">
      <ButtonGroupItem icon={<svg />} aria-label="확대" />
      <ButtonGroupItem icon={<svg />} aria-label="축소" />
    </ButtonGroup>,
  );
  await userEvent.tab();
  await userEvent.keyboard("{ArrowDown}");
  expect(button("축소")).toHaveFocus();
  expect(button("축소")).toHaveClass("mulbit-button-group__item--size_large", "mulbit-button-group__item--layout_iconOnly");
});

it("presses what can be pressed, and can hold toggles", async () => {
  const share = vi.fn();
  const copy = vi.fn();
  render(
    <ButtonGroup aria-label="파일">
      <ButtonGroupItem onClick={share}>공유</ButtonGroupItem>
      <ButtonGroupItem onClick={copy} disabled>
        복사
      </ButtonGroupItem>
      <ButtonGroupItem render={<Toggle />}>고정</ButtonGroupItem>
    </ButtonGroup>,
  );
  await userEvent.click(button("공유"));
  await userEvent.click(button("복사"));
  await userEvent.click(button("고정"));
  expect(share).toHaveBeenCalledOnce();
  expect(copy).not.toHaveBeenCalled();
  expect(button("고정")).toHaveAttribute("aria-pressed", "true");
  await expectAccessible();
});

it("leaves a link a link, with the arrow keys of the bar", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  render(
    <Toolbar aria-label="도구">
      <ToolbarButton render={<a href="#back" />}>뒤로</ToolbarButton>
      <ButtonGroup aria-label="파일">
        <ButtonGroupItem render={<a href="#share" />}>공유</ButtonGroupItem>
        <ButtonGroupItem render={<a href="#copy" />} disabled>
          복사
        </ButtonGroupItem>
      </ButtonGroup>
    </Toolbar>,
  );
  const [back, share, copy] = screen.getAllByRole("link");
  expect(back).not.toHaveAttribute("type");
  expect(share).toHaveAttribute("href", "#share");
  expect(copy).toHaveAttribute("aria-disabled", "true");
  await userEvent.tab();
  await userEvent.keyboard("{ArrowRight}");
  expect(share).toHaveFocus();
  expect(error).not.toHaveBeenCalled();
  error.mockRestore();
  await expectAccessible();
});

it("passes on refs, class names and styles", () => {
  const root = { current: null as HTMLDivElement | null };
  const item = { current: null as HTMLButtonElement | null };
  render(
    <ButtonGroup ref={root} aria-label="파일" className="mine" style={{ marginTop: 3 }}>
      <ButtonGroupItem ref={item} className="item">
        공유
      </ButtonGroupItem>
    </ButtonGroup>,
  );
  expect(root.current).toBe(screen.getByRole("toolbar"));
  expect(root.current).toHaveClass("mine", "mulbit-glass--material_regular");
  expect(root.current).toHaveStyle({ marginTop: "3px" });
  expect(item.current).toBe(button("공유"));
  expect(item.current).toHaveClass("item");
});

it("has toggles, which look after themselves or are looked after", async () => {
  const onPressedChange = vi.fn();
  render(
    <ButtonGroup aria-label="글자">
      <ButtonGroupItem defaultPressed>굵게</ButtonGroupItem>
      <ButtonGroupItem pressed={false} onPressedChange={onPressedChange}>
        기울임
      </ButtonGroupItem>
      <ButtonGroupItem>지우기</ButtonGroupItem>
    </ButtonGroup>,
  );
  expect(button("굵게")).toHaveAttribute("aria-pressed", "true");
  await userEvent.click(button("굵게"));
  expect(button("굵게")).toHaveAttribute("aria-pressed", "false");
  await userEvent.click(button("기울임"));
  expect(onPressedChange).toHaveBeenCalledWith(true, expect.anything());
  expect(button("기울임")).toHaveAttribute("aria-pressed", "false");
  expect(button("지우기")).not.toHaveAttribute("aria-pressed");
  await userEvent.keyboard("{ArrowRight}");
  expect(button("지우기")).toHaveFocus();
  await expectAccessible();
});

it("knows of each button in a toolbar how narrow it may get, whatever its size", () => {
  render(
    <Toolbar aria-label="편집" size="large">
      <ToolbarButton className="mine">취소</ToolbarButton>
      <ToolbarButton size="xsmall" icon={<svg />} aria-label="완료" />
    </Toolbar>,
  );
  expect(button("취소")).toHaveClass("mine", "mulbit-action-button__root--size_large", "mulbit-button-group__button--size_large", "mulbit-button-group__button--layout_withText");
  expect(button("완료")).toHaveClass("mulbit-action-button__root--size_xsmall", "mulbit-button-group__button", "mulbit-button-group__button--layout_iconOnly");
  // There is no such size of a group.
  expect(button("완료").className).not.toMatch(/button-group__button--size/);
});

it("shares a toolbar with other groups and buttons, all of them one tab stop", async () => {
  const done = vi.fn();
  render(
    <>
      <Toolbar aria-label="편집" size="small">
        <ButtonGroup aria-label="되돌리기">
          <ButtonGroupItem icon={<svg />} aria-label="되돌리기" />
          <ButtonGroupItem icon={<svg />} aria-label="다시 하기" />
        </ButtonGroup>
        <ToolbarSpacer />
        <ToolbarButton disabled>선택</ToolbarButton>
        <ToolbarButton variant="brandSolid" icon={<svg />} aria-label="완료" onClick={done} />
      </Toolbar>
      <button type="button">다음</button>
    </>,
  );
  expect(screen.getAllByRole("toolbar")).toHaveLength(1);
  expect(screen.getByRole("group", { name: "되돌리기" })).toHaveClass("mulbit-button-group__root--size_small");
  expect(button("완료")).toHaveClass("mulbit-action-button__root--variant_brandSolid", "mulbit-action-button__root--size_small");
  expect(button("선택")).toBeDisabled();
  await userEvent.tab();
  expect(button("되돌리기")).toHaveFocus();
  await userEvent.keyboard("{ArrowRight}{ArrowRight}");
  expect(button("완료")).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  expect(done).toHaveBeenCalledOnce();
  await userEvent.tab();
  expect(button("다음")).toHaveFocus();
  await expectAccessible();
});

it("keeps the items of a toolbar in a box of their own that can scroll, and what the page says on the pane", async () => {
  const pane = { current: null as HTMLDivElement | null };
  render(
    <>
      <Toolbar aria-label="편집">
        <ButtonGroup ref={pane} aria-label="파일" className="mine" style={{ gap: 6 }}>
          <ButtonGroupItem className="item">공유</ButtonGroupItem>
        </ButtonGroup>
      </Toolbar>
      <ButtonGroup aria-label="혼자">
        <ButtonGroupItem>복사</ButtonGroupItem>
      </ButtonGroup>
    </>,
  );
  const group = screen.getByRole("group", { name: "파일" });
  expect(pane.current).toBe(group);
  expect(group).toHaveClass("mine", "mulbit-glass--material_regular");
  expect(group).toHaveStyle({ gap: "6px" });
  const row = group.firstElementChild!;
  expect(row).toHaveClass("mulbit-button-group__items");
  expect(row).not.toHaveClass("mulbit-glass");
  expect(button("공유").parentElement).toBe(row);
  expect(button("공유")).toHaveClass("item");
  // A sheet around it leaves a finger that scrolls it alone, and the tab key goes past it to the items.
  expect(row).toHaveAttribute("data-base-ui-swipe-ignore", "x");
  await userEvent.tab();
  expect(button("공유")).toHaveFocus();
  await userEvent.tab();
  expect(button("복사")).toHaveFocus();
  expect(button("복사").parentElement).toBe(screen.getByRole("toolbar", { name: "혼자" }));
});

describe("with less room than its icons need", () => {
  /** The room there is in a group, and how wide its icons get in it. */
  let room = 200;
  const wide = (node: HTMLElement) => {
    if (node.hidden) return 0;
    if (node.getAttribute("role") === "separator" || node.style.position === "fixed") return 1;
    if (node.matches("[class*=iconOnly]")) return Number.parseFloat(node.parentElement!.style.getPropertyValue("--mulbit-button-group-least")) || 28;
    return 60;
  };
  const from = (node: HTMLElement): number => {
    if (wide(node) < 1 || node.style.position === "fixed") return 0;
    let before = node.previousElementSibling as HTMLElement | null;
    while (before && !from(before)) before = before.previousElementSibling as HTMLElement | null;
    return before ? from(before) + wide(before) + 2 : 4;
  };
  const inGroup = (node: HTMLElement) => !!node.parentElement?.matches("[class*=__items]");
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (this: HTMLElement) {
      return inGroup(this) ? wide(this) : 0;
    });
    vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (this: HTMLElement) {
      return inGroup(this) ? from(this) : 0;
    });
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (this: HTMLElement) {
      return this.matches("[class*=__items]") ? room : 0;
    });
  });
  afterEach(() => vi.restoreAllMocks());

  const Tools = ({ count = 5, orientation }: { count?: number; orientation?: "vertical" }) => (
    <Toolbar aria-label="편집" orientation={orientation}>
      <ButtonGroup aria-label="도구">
        {Array.from({ length: count }, (_, i) => (
          <ButtonGroupItem key={i} icon={<svg />} aria-label={`${i + 1}`} />
        ))}
      </ButtonGroup>
    </Toolbar>
  );
  const row = () => screen.getByRole("group").firstElementChild as HTMLElement;
  const least = () => row().style.getPropertyValue("--mulbit-button-group-least");

  it("scrolls, and stops to when all of them fit", async () => {
    room = 100;
    const { rerender } = render(<Tools />);
    expect(row()).toHaveAttribute("data-overflowing");
    expect(row().style.getPropertyValue("--mulbit-fade-right")).toBe("24px");
    rerender(<Tools count={3} />);
    await waitFor(() => expect(row()).not.toHaveAttribute("data-overflowing"));
    expect(row().style.getPropertyValue("--mulbit-fade-right")).toBe("0px");
    expect(least()).toBe("");
  });

  it("counts what takes up room, and neither what is hidden nor what lies beside the button of an open menu", async () => {
    // At first there is nothing to scroll to, and then there is.
    for (const [width, icons] of [[100, 3], [66, 5]] as const) {
      room = width;
      const { unmount } = render(
        <Toolbar aria-label="편집">
          <ButtonGroup aria-label="도구">
            <ButtonGroupItem icon={<svg />} aria-label="첫째" />
            <Menu.Root>
              <Menu.Trigger render={<ButtonGroupItem icon={<svg />} aria-label="더 보기" />} />
              <Menu.Content>
                <Menu.Item>복사</Menu.Item>
              </Menu.Content>
            </Menu.Root>
            {Array.from({ length: icons - 2 }, (_, i) => (
              <ButtonGroupItem key={i} icon={<svg />} aria-label={`${i + 3}`} />
            ))}
            <input type="file" hidden />
          </ButtonGroup>
        </Toolbar>,
      );
      const look = () => [row().hasAttribute("data-overflowing"), row().style.cssText];
      const before = look();
      expect(before[0]).toBe(icons === 5);
      expect(least()).toBe(icons === 5 ? "37px" : "");
      await userEvent.click(button("더 보기"));
      await waitFor(() => expect(row().querySelectorAll("[data-base-ui-focus-guard],[aria-owns]").length).toBeGreaterThan(3));
      // In Safari they are there for a screen reader as well.
      for (const guard of row().querySelectorAll("[data-base-ui-focus-guard]")) guard.removeAttribute("aria-hidden");
      fireEvent.scroll(row());
      expect(look()).toEqual(before);
      unmount();
    }
  });

  it("hears of an item that is hidden at first", () => {
    const observed = vi.spyOn(ResizeObserver.prototype, "observe");
    render(
      <Toolbar aria-label="편집">
        <ButtonGroup aria-label="도구">
          <ButtonGroupItem icon={<svg />} aria-label="첫째" />
          <ButtonGroupItem icon={<svg />} aria-label="나중" hidden />
        </ButtonGroup>
      </Toolbar>,
    );
    expect(observed.mock.calls.map(([node]) => node)).toContain(row().lastElementChild);
  });

  // At 28px the end is near the middle of the third one, just after its beginning, and just after its end.
  it.each([
    [76, ""],
    [66, "37px"],
    [92, "32px"],
  ])("in %ipx its icons go apart until the last one in sight is cut through the middle", (width, expected) => {
    room = width;
    render(<Tools />);
    expect(least()).toBe(expected);
    const last = [...row().children].find((each) => from(each as HTMLElement) + wide(each as HTMLElement) > room) as HTMLElement;
    const share = (room - from(last)) / wide(last);
    expect(share).toBeGreaterThan(0.3);
    expect(share).toBeLessThan(0.7);
  });

  it("leaves a group that stands as it is", () => {
    // Its box is not drawn as one then.
    room = 0;
    render(<Tools orientation="vertical" />);
    expect(row()).not.toHaveAttribute("data-overflowing");
    expect(least()).toBe("");
  });

  it("brings what the keyboard goes to out of the soft side, and nothing for what is drawn elsewhere", async () => {
    room = 100;
    render(
      <Toolbar aria-label="편집">
        <ButtonGroup aria-label="도구">
          <ButtonGroupItem icon={<svg />} aria-label="1" />
          <Menu.Root>
            <Menu.Trigger render={<ButtonGroupItem icon={<svg />} aria-label="더 보기" />} />
            <Menu.Content>
              <Menu.Item>복사</Menu.Item>
            </Menu.Content>
          </Menu.Root>
        </ButtonGroup>
      </Toolbar>,
    );
    const box = (left: number, width: number) => () => new DOMRect(left, 0, width, 36);
    row().getBoundingClientRect = box(0, 100);
    button("1").getBoundingClientRect = box(-20, 28);
    button("더 보기").getBoundingClientRect = box(90, 28);
    await userEvent.tab();
    expect(row().scrollLeft).toBe(-44);
    await userEvent.keyboard("{ArrowRight}");
    expect(row().scrollLeft).toBe(-2);
    await userEvent.keyboard("{Enter}");
    const item = await screen.findByRole("menuitem");
    item.getBoundingClientRect = box(900, 100);
    fireEvent.focus(item);
    expect(row().scrollLeft).toBe(-2);
  });
});

it("is off as a whole when the toolbar is", async () => {
  const hit = vi.fn();
  render(
    <Toolbar aria-label="편집" disabled>
      <ToolbarButton onClick={hit}>완료</ToolbarButton>
    </Toolbar>,
  );
  await userEvent.click(button("완료"));
  expect(hit).not.toHaveBeenCalled();
  expect(button("완료")).toBeDisabled();
});
