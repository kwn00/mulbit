import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { ActionButton } from "../../src/components/action-button/index.ts";
import { AlertDialog } from "../../src/components/alert-dialog/index.ts";
import { BottomSheet } from "../../src/components/bottom-sheet/index.ts";
import { ComboboxField } from "../../src/components/combobox/index.ts";
import { DateField } from "../../src/components/date-field/index.ts";
import { Dialog } from "../../src/components/dialog/index.ts";
import { Menu } from "../../src/components/menu/index.ts";
import { Popover } from "../../src/components/popover/index.ts";
import { SelectField } from "../../src/components/select/index.ts";
import { Sidebar } from "../../src/components/sidebar/index.ts";

const change = vi.fn();
const own = { "Dialog": Dialog, "Bottom Sheet": BottomSheet };
/** What a press beside it closes, with something in it that opens. */
const around: Record<string, (what: ReactNode) => ReactNode> = {
  ...Object.fromEntries(
    Object.entries(own).map(([name, Part]) => [
      name,
      (what: ReactNode) => (
        <Part.Root onOpenChange={change}>
          <Part.Trigger render={<ActionButton>예약하기</ActionButton>} />
          <Part.Content title="예약">
            <Part.Body>{what}</Part.Body>
          </Part.Content>
        </Part.Root>
      ),
    ]),
  ),
  Popover: (what) => (
    <Popover.Root onOpenChange={change}>
      <Popover.Trigger render={<ActionButton>예약하기</ActionButton>} />
      <Popover.Content title="예약">{what}</Popover.Content>
    </Popover.Root>
  ),
};
const cities = [{ value: "a", label: "나루" }, { value: "b", label: "바다" }];
/** What opens in it, and what one sees of that. */
const within: Record<string, [what: ReactNode, open: () => HTMLElement, seen: () => HTMLElement | null]> = {
  DateField: [<DateField label="날짜" />, () => screen.getByRole("combobox", { name: /날짜/ }), () => screen.queryByRole("grid")],
  ComboboxField: [<ComboboxField label="도시" options={cities} />, () => screen.getByRole("combobox", { name: /도시/ }), () => screen.queryByRole("listbox")],
  SelectField: [<SelectField label="도시" options={cities} />, () => screen.getByRole("combobox", { name: /도시/ }), () => screen.queryByRole("listbox")],
  Popover: [
    <Popover.Root>
      <Popover.Trigger render={<ActionButton>안내</ActionButton>} />
      <Popover.Content title="안내">물이 깊어요</Popover.Content>
    </Popover.Root>,
    () => screen.getByRole("button", { name: "안내" }),
    () => screen.queryByRole("dialog", { name: "안내" }),
  ],
  Menu: [
    <Menu.Root modal={false}>
      <Menu.Trigger render={<ActionButton>더 보기</ActionButton>} />
      <Menu.Content>
        <Menu.Item>복제</Menu.Item>
      </Menu.Content>
    </Menu.Root>,
    () => screen.getByRole("button", { name: "더 보기" }),
    () => screen.queryByRole("menu"),
  ],
};
const beside = () => document.querySelector("[class*=__backdrop]") ?? document.body;
const outer = () => screen.queryByRole("dialog", { name: "예약", hidden: true });

afterEach(() => change.mockClear());

it.each(Object.keys(around).flatMap((name) => Object.keys(within).map((what) => [what, name] as const)))("closes a %s in a %s first, and that with the next press", async (what, name) => {
  const [element, open, seen] = within[what]!;
  render(around[name]!(element));
  await userEvent.click(screen.getByRole("button", { name: "예약하기" }));
  await screen.findByRole("dialog", { name: "예약" });
  change.mockClear();
  // More than once: what was open at the last press says nothing about this one.
  for (let i = 0; i < 2; i++) {
    await userEvent.click(open());
    await waitFor(() => expect(seen()).toBeInTheDocument());
    // Those that are modal have a layer of their own for that.
    await userEvent.click(what === "SelectField" ? document.body : beside(), { pointerEventsCheck: 0 });
    await waitFor(() => expect(seen()).not.toBeInTheDocument());
    expect(outer()).toBeInTheDocument();
    expect(change).not.toHaveBeenCalled();
  }
  await userEvent.click(beside(), { pointerEventsCheck: 0 });
  await waitFor(() => expect(outer()).not.toBeInTheDocument());
  expect(change).toHaveBeenLastCalledWith(false, expect.objectContaining({ reason: "outside-press" }));
});

it.each(["DateField", "ComboboxField", "Popover"])("does so too where the focus alone is kept in, and one press is told of twice: %s", async (what) => {
  const [element, open, seen] = within[what]!;
  render(
    <Dialog.Root modal="trap-focus" onOpenChange={change}>
      <Dialog.Trigger render={<ActionButton>예약하기</ActionButton>} />
      <Dialog.Content title="예약">{element}</Dialog.Content>
    </Dialog.Root>,
  );
  await userEvent.click(screen.getByRole("button", { name: "예약하기" }));
  await screen.findByRole("dialog", { name: "예약" });
  change.mockClear();
  await userEvent.click(open());
  await waitFor(() => expect(seen()).toBeInTheDocument());
  await userEvent.click(document.body);
  await waitFor(() => expect(seen()).not.toBeInTheDocument());
  expect(change).not.toHaveBeenCalled();
  await userEvent.click(document.body);
  await waitFor(() => expect(outer()).not.toBeInTheDocument());
});

it("keeps a popover when the press that closes the list in it moves the focus to the page", async () => {
  render(
    <>
      {around.Popover!(within.ComboboxField![0])}
      <button>다른 곳</button>
    </>,
  );
  await userEvent.click(screen.getByRole("button", { name: "예약하기" }));
  await userEvent.click(within.ComboboxField![1]());
  await screen.findByRole("listbox");
  await userEvent.click(screen.getByRole("button", { name: "다른 곳", hidden: true }));
  await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
  expect(outer()).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "다른 곳", hidden: true }));
  await waitFor(() => expect(outer()).not.toBeInTheDocument());
});

it("closes a dialog with the second press when what is open in it stays, and at once by a click without a press", async () => {
  const { unmount } = render(
    around.Dialog!(
      <Popover.Root open>
        <Popover.Trigger render={<ActionButton>안내</ActionButton>} />
        <Popover.Content title="안내">물이 깊어요</Popover.Content>
      </Popover.Root>,
    ),
  );
  await userEvent.click(screen.getByRole("button", { name: "예약하기" }));
  await screen.findByRole("dialog", { name: "안내" });
  await userEvent.click(beside(), { pointerEventsCheck: 0 });
  await new Promise((done) => setTimeout(done, 20));
  expect(outer()).toBeInTheDocument();
  await userEvent.click(beside(), { pointerEventsCheck: 0 });
  await waitFor(() => expect(outer()).not.toBeInTheDocument());
  unmount();
  render(around.Dialog!(within.DateField![0]));
  await userEvent.click(screen.getByRole("button", { name: "예약하기" }));
  await userEvent.click(within.DateField![1]());
  await userEvent.click((await screen.findAllByRole("button", { name: /15일/ }))[0]!);
  await waitFor(() => expect(screen.queryByRole("grid")).not.toBeInTheDocument());
  await new Promise((done) => setTimeout(done, 20));
  act(() => (beside() as HTMLElement).click());
  await waitFor(() => expect(outer()).not.toBeInTheDocument());
});

it("closes the drawer of a sidebar after what is open in it", async () => {
  vi.stubGlobal("innerWidth", 390);
  vi.spyOn(window, "matchMedia").mockImplementation((query) => ({ matches: /max-width|width </.test(query), addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList);
  render(
    <Sidebar.Root>
      <Sidebar.Trigger>열기</Sidebar.Trigger>
      <Sidebar.Content aria-label="메모">
        <Sidebar.Body>{within.DateField![0]}</Sidebar.Body>
      </Sidebar.Content>
    </Sidebar.Root>,
  );
  await userEvent.click(screen.getByRole("button"));
  const drawer = () => screen.queryByRole("dialog", { name: "메모", hidden: true });
  await waitFor(() => expect(drawer()).toBeInTheDocument());
  await userEvent.click(within.DateField![1]());
  await screen.findByRole("grid");
  await userEvent.click(beside(), { pointerEventsCheck: 0 });
  await waitFor(() => expect(screen.queryByRole("grid")).not.toBeInTheDocument());
  expect(drawer()).toBeInTheDocument();
  await userEvent.click(beside(), { pointerEventsCheck: 0 });
  await waitFor(() => expect(drawer()).not.toBeInTheDocument());
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("keeps a popover open under a dialog that has been opened in it", async () => {
  const { unmount } = render(
    around.Popover!(
      <Dialog.Root>
        <Dialog.Trigger render={<ActionButton>자세히</ActionButton>} />
        <Dialog.Content title="자세히">물이 깊어요</Dialog.Content>
      </Dialog.Root>,
    ),
  );
  await userEvent.click(screen.getByRole("button", { name: "예약하기" }));
  await userEvent.click(await screen.findByRole("button", { name: "자세히" }));
  await screen.findByRole("dialog", { name: "자세히" });
  await userEvent.click(beside(), { pointerEventsCheck: 0 });
  await waitFor(() => expect(screen.queryByRole("dialog", { name: "자세히" })).not.toBeInTheDocument());
  expect(outer()).toBeInTheDocument();
  unmount();
  render(
    around.Popover!(
      <AlertDialog.Root>
        <AlertDialog.Trigger render={<ActionButton>지우기</ActionButton>} />
        <AlertDialog.Content title="지울까요?">
          <AlertDialog.Cancel>취소</AlertDialog.Cancel>
        </AlertDialog.Content>
      </AlertDialog.Root>,
    ),
  );
  await userEvent.click(screen.getByRole("button", { name: "예약하기" }));
  await userEvent.click(await screen.findByRole("button", { name: "지우기" }));
  await screen.findByRole("alertdialog");
  await userEvent.click(beside(), { pointerEventsCheck: 0 });
  expect(screen.getByRole("alertdialog")).toBeInTheDocument();
});
