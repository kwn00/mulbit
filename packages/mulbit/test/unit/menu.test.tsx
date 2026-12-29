import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import { ActionButton } from "../../src/components/action-button/index.ts";
import { Menu } from "../../src/components/menu/index.ts";
import { expectAccessible } from "./a11y.ts";

const Trigger = <Menu.Trigger render={<ActionButton>편집</ActionButton>} />;
const openMenu = async () => {
  await userEvent.click(screen.getByRole("button", { name: "편집" }));
  return screen.findByRole("menu", { name: "편집" });
};

it("runs a command, closes and gives the focus back", async () => {
  const rename = vi.fn();
  render(
    <Menu.Root>
      {Trigger}
      <Menu.Content>
        <Menu.Item onClick={rename} prefixIcon={<svg />} suffix="⌘R" description="다른 사람에게도 보여요">
          이름 바꾸기
        </Menu.Item>
        <Menu.Item disabled>잠금</Menu.Item>
        <Menu.Separator />
        <Menu.Item tone="critical">삭제</Menu.Item>
      </Menu.Content>
    </Menu.Root>,
  );
  const menu = await openMenu();
  await expectAccessible(menu);
  const item = screen.getByRole("menuitem", { name: "이름 바꾸기" });
  expect(item).toHaveAccessibleDescription("다른 사람에게도 보여요 ⌘R");
  expect(screen.getByRole("menuitem", { name: "잠금" })).toHaveAttribute("aria-disabled", "true");
  expect(screen.getByRole("menuitem", { name: "삭제" })).toHaveClass("mulbit-menu__item--tone_critical");
  await userEvent.click(item);
  expect(rename).toHaveBeenCalledOnce();
  await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  await waitFor(() => expect(screen.getByRole("button", { name: "편집" })).toHaveFocus());
});

it("is worked with the keyboard, also by the first letters", async () => {
  const pick = vi.fn();
  render(
    <Menu.Root>
      {Trigger}
      <Menu.Content>
        <Menu.Item>복제</Menu.Item>
        <Menu.Item>공유</Menu.Item>
        <Menu.Item onClick={pick}>Delete</Menu.Item>
      </Menu.Content>
    </Menu.Root>,
  );
  screen.getByRole("button", { name: "편집" }).focus();
  await userEvent.keyboard("{Enter}");
  await waitFor(() => expect(screen.getByRole("menuitem", { name: "복제" })).toHaveFocus());
  await userEvent.keyboard("{ArrowDown}");
  await waitFor(() => expect(screen.getByRole("menuitem", { name: "공유" })).toHaveAttribute("data-highlighted"));
  await userEvent.keyboard("d");
  await waitFor(() => expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveFocus());
  await userEvent.keyboard("{Enter}");
  expect(pick).toHaveBeenCalledOnce();
});

it("stays open while things are turned on and chosen", async () => {
  const sort = vi.fn();
  const hidden = vi.fn();
  render(
    <Menu.Root>
      {Trigger}
      <Menu.Content size="small">
        <Menu.RadioGroup label="정렬" defaultValue="recent" onValueChange={sort}>
          <Menu.RadioItem value="recent">최근순</Menu.RadioItem>
          <Menu.RadioItem value="name">이름순</Menu.RadioItem>
        </Menu.RadioGroup>
        <Menu.Group label="표시">
          <Menu.CheckboxItem onCheckedChange={hidden}>숨긴 파일</Menu.CheckboxItem>
        </Menu.Group>
      </Menu.Content>
    </Menu.Root>,
  );
  const menu = await openMenu();
  expect(menu).toHaveClass("mulbit-menu__popup--size_small");
  const group = screen.getByRole("group", { name: "정렬" });
  await userEvent.click(within(group).getByRole("menuitemradio", { name: "이름순" }));
  expect(sort).toHaveBeenCalledWith("name", expect.objectContaining({ reason: "item-press" }));
  expect(screen.getByRole("menuitemradio", { name: "이름순" })).toBeChecked();
  expect(screen.getByRole("menuitemradio", { name: "최근순" })).not.toBeChecked();
  const box = within(screen.getByRole("group", { name: "표시" })).getByRole("menuitemcheckbox", { name: "숨긴 파일" });
  await userEvent.click(box);
  expect(hidden).toHaveBeenCalledWith(true, expect.anything());
  expect(box).toBeChecked();
  await expectAccessible(menu);
});

it("opens a menu in the menu and leaves it one step at a time", async () => {
  render(
    <Menu.Root>
      {Trigger}
      <Menu.Content size="small">
        <Menu.Sub>
          <Menu.SubTrigger suffix="여행">폴더로 옮기기</Menu.SubTrigger>
          <Menu.SubContent>
            <Menu.Item>영수증</Menu.Item>
          </Menu.SubContent>
        </Menu.Sub>
      </Menu.Content>
    </Menu.Root>,
  );
  screen.getByRole("button", { name: "편집" }).focus();
  await userEvent.keyboard("{Enter}");
  const outer = await screen.findByRole("menuitem", { name: "폴더로 옮기기" });
  await waitFor(() => expect(outer).toHaveFocus());
  await userEvent.keyboard("{ArrowRight}");
  const inner = await screen.findByRole("menuitem", { name: "영수증" });
  await waitFor(() => expect(inner).toHaveFocus());
  // The size comes down from the outer menu.
  expect(inner).toHaveClass("mulbit-menu__item--size_small");
  await expectAccessible();
  await userEvent.keyboard("{ArrowLeft}");
  await waitFor(() => expect(screen.queryByRole("menuitem", { name: "영수증" })).not.toBeInTheDocument());
  expect(outer).toHaveFocus();
});

it("has links, which close it too", async () => {
  const go = vi.fn((event: React.MouseEvent) => event.preventDefault());
  render(
    <Menu.Root>
      {Trigger}
      <Menu.Content>
        <Menu.LinkItem href="/help" onClick={go}>
          도움말
        </Menu.LinkItem>
      </Menu.Content>
    </Menu.Root>,
  );
  await openMenu();
  const link = screen.getByRole("menuitem", { name: "도움말" });
  expect(link).toHaveAttribute("href", "/help");
  await userEvent.click(link);
  expect(go).toHaveBeenCalledOnce();
  await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
});

it("passes on refs, class names and styles, and can be controlled", async () => {
  const content = { current: null as HTMLDivElement | null };
  const item = { current: null as HTMLElement | null };
  const change = vi.fn();
  render(
    <Menu.Root open onOpenChange={change}>
      {Trigger}
      <Menu.Content ref={content} className="mine" style={{ width: 300 }}>
        <Menu.Item ref={item} className="row">
          복제
        </Menu.Item>
      </Menu.Content>
    </Menu.Root>,
  );
  expect(content.current).toBe(await screen.findByRole("menu"));
  expect(content.current).toHaveClass("mine", "mulbit-glass");
  expect(content.current).toHaveStyle({ width: "300px" });
  expect(item.current).toBe(screen.getByRole("menuitem"));
  expect(item.current).toHaveClass("row", "mulbit-menu__item");
  await userEvent.click(item.current!);
  expect(change).toHaveBeenCalledWith(false, expect.objectContaining({ reason: "item-press" }));
  expect(screen.getByRole("menu")).toBeInTheDocument();
});

it("is joined to triggers somewhere else by a handle", async () => {
  const handle = Menu.createHandle<string>();
  render(
    <>
      <Menu.Trigger handle={handle} payload="여름">편집</Menu.Trigger>
      <Menu.Root handle={handle}>
        {({ payload }) => (
          <Menu.Content>
            <Menu.Item>{payload} 지우기</Menu.Item>
          </Menu.Content>
        )}
      </Menu.Root>
    </>,
  );
  await openMenu();
  expect(screen.getByRole("menuitem", { name: "여름 지우기" })).toBeInTheDocument();
});

it("puts the focus close to where it was when a command takes its button away", async () => {
  function Row() {
    const [there, setThere] = useState(true);
    return (
      <ul tabIndex={-1}>
        {there && (
          <li>
            <Menu.Root>
              {Trigger}
              <Menu.Content>
                <Menu.Item onClick={() => setThere(false)}>삭제</Menu.Item>
              </Menu.Content>
            </Menu.Root>
          </li>
        )}
      </ul>
    );
  }
  render(<Row />);
  await openMenu();
  await userEvent.click(screen.getByRole("menuitem", { name: "삭제" }));
  await waitFor(() => expect(screen.getByRole("list")).toHaveFocus());
});

it("gives a ref to a group of choices", async () => {
  const group = { current: null as HTMLDivElement | null };
  render(
    <Menu.Root defaultOpen>
      {Trigger}
      <Menu.Content>
        <Menu.RadioGroup ref={group} label="정렬">
          <Menu.RadioItem value="name">이름순</Menu.RadioItem>
        </Menu.RadioGroup>
      </Menu.Content>
    </Menu.Root>,
  );
  expect(group.current).toBe(await screen.findByRole("group", { name: "정렬" }));
});

it("does not take the end of the press that opened it for a choice", async () => {
  const pick = vi.fn();
  render(
    <Menu.Root>
      {Trigger}
      <Menu.Content>
        <Menu.Item onClick={pick}>복제</Menu.Item>
      </Menu.Content>
    </Menu.Root>,
  );
  const press = async (to: { x: number; y: number }) => {
    fireEvent.mouseDown(screen.getByRole("button", { name: "편집" }), { button: 0 });
    const item = await screen.findByRole("menuitem", { name: "복제" });
    // Slowly enough for a release over a row to count.
    await new Promise((done) => setTimeout(done, 250));
    fireEvent.mouseMove(item, { buttons: 1, clientX: 20, clientY: 20 });
    fireEvent.mouseMove(item, { buttons: 1, clientX: to.x, clientY: to.y });
    fireEvent.mouseUp(item, { clientX: to.x, clientY: to.y });
  };
  // The menu lies over its button, so the row is where the pointer already is.
  await press({ x: 22, y: 21 });
  expect(pick).not.toHaveBeenCalled();
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  await press({ x: 40, y: 90 });
  expect(pick).toHaveBeenCalledOnce();
});

it("runs a command once when it is pressed after a press that opened the menu", async () => {
  const pick = vi.fn();
  const heard = vi.fn();
  render(
    <Menu.Root>
      <Menu.Trigger render={<ActionButton>더 보기</ActionButton>} />
      <Menu.Content>
        <Menu.Item onClick={pick}>복제</Menu.Item>
      </Menu.Content>
    </Menu.Root>,
  );
  fireEvent.mouseDown(screen.getByRole("button", { name: "더 보기" }), { button: 0, detail: 1, clientX: 20, clientY: 20 });
  const item = await screen.findByRole("menuitem", { name: "복제" });
  document.addEventListener("mouseup", heard);
  // The menu lies over its button, so the press that has opened it ends over a row.
  fireEvent.mouseUp(item, { clientX: 20, clientY: 20 });
  expect(heard).toHaveBeenCalledOnce();
  document.removeEventListener("mouseup", heard);
  await new Promise((done) => setTimeout(done, 250));
  expect(item).toBeInTheDocument();
  await userEvent.click(item);
  expect(pick).toHaveBeenCalledOnce();
});

it("says while a pointer goes over the rows, so that the ring is for the keys alone", async () => {
  render(
    <Menu.Root>
      {Trigger}
      <Menu.Content>
        <Menu.Item>복제</Menu.Item>
        <Menu.Item>삭제</Menu.Item>
      </Menu.Content>
    </Menu.Root>,
  );
  screen.getByRole("button", { name: "편집" }).focus();
  await userEvent.keyboard("{Enter}");
  const row = await screen.findByRole("menuitem", { name: "삭제" });
  expect(row.closest("[data-by-pointer]")).toBeNull();
  fireEvent.pointerMove(row);
  expect(row.closest("[data-by-pointer]")).not.toBeNull();
  await userEvent.keyboard("{ArrowUp}");
  expect(row.closest("[data-by-pointer]")).toBeNull();
});
