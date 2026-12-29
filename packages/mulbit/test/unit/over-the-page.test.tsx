import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactNode, useState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { ActionButton } from "../../src/components/action-button/index.ts";
import { AlertDialog } from "../../src/components/alert-dialog/index.ts";
import { BottomSheet } from "../../src/components/bottom-sheet/index.ts";
import { Dialog } from "../../src/components/dialog/index.ts";
import { Popover } from "../../src/components/popover/index.ts";
import { snackbar, SnackbarRegion } from "../../src/components/snackbar/index.ts";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const gone = (role: string) => waitFor(() => expect(screen.queryByRole(role)).not.toBeInTheDocument());
const root = document.documentElement;

it("shows only on the answer that was pressed that it is under way, and takes no other meanwhile", async () => {
  let fail!: () => void;
  const work = vi.fn(() => new Promise<boolean>((done) => (fail = () => done(false))));
  const drop = vi.fn();
  render(
    <AlertDialog.Root defaultOpen>
      <AlertDialog.Content title="쓰던 글이 있어요">
        <AlertDialog.Cancel>계속 쓰기</AlertDialog.Cancel>
        <AlertDialog.Action tone="critical" onClick={drop}>버리기</AlertDialog.Action>
        <AlertDialog.Action onClick={work}>임시 저장</AlertDialog.Action>
        <AlertDialog.Action disabled>보내기</AlertDialog.Action>
      </AlertDialog.Content>
    </AlertDialog.Root>,
  );
  const button = (name: string) => screen.getByRole("button", { name: new RegExp(name) });
  await screen.findByRole("alertdialog");
  await userEvent.click(button("임시 저장"));
  expect(button("임시 저장")).toHaveAttribute("aria-busy", "true");
  expect(button("임시 저장")).toHaveFocus();
  expect(button("버리기")).not.toHaveAttribute("aria-busy");
  expect(button("버리기")).toBeDisabled();
  expect(button("계속 쓰기")).toBeDisabled();
  await userEvent.click(button("버리기"));
  expect(drop).not.toHaveBeenCalled();
  await act(async () => fail());
  expect(button("임시 저장")).not.toHaveAttribute("aria-busy");
  expect(button("버리기")).toBeEnabled();
  expect(button("보내기")).toBeDisabled();
});

it("takes no answer from a press that began too soon after an alert has opened, but any from the keyboard", async () => {
  const remove = vi.fn();
  render(
    <AlertDialog.Root defaultOpen>
      <AlertDialog.Content title="지울까요?">
        <AlertDialog.Cancel />
        <AlertDialog.Action onClick={remove}>지우기</AlertDialog.Action>
      </AlertDialog.Content>
    </AlertDialog.Root>,
  );
  const answer = await screen.findByRole("button", { name: "지우기" });
  await waitFor(() => expect(screen.getByRole("button", { name: "취소" })).toHaveFocus());
  // There is no stylesheet here. This is what the recipe says of the answers for half a second.
  const footer = answer.parentElement!;
  footer.style.pointerEvents = "none";
  fireEvent.pointerDown(footer);
  footer.style.pointerEvents = "";
  expect(fireEvent.mouseDown(answer)).toBe(false);
  fireEvent.click(answer, { detail: 1 });
  expect(remove).not.toHaveBeenCalled();
  expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  fireEvent.click(answer);
  expect(remove).toHaveBeenCalledOnce();
  await gone("alertdialog");
});

it("tells of a missing name only once something is open", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  function Late({ part, children }: { part: string; children: (open: boolean, title: string | undefined) => ReactNode }) {
    const [open, setOpen] = useState(false);
    const [title, setTitle] = useState<string>();
    return (
      <>
        <button onClick={() => (setTitle("물결 컵"), setOpen(true))}>{part}</button>
        <button onClick={() => (setTitle(undefined), setOpen(false))}>{part} 닫기</button>
        <button onClick={() => setOpen(true)}>{part} 이름 없이</button>
        {children(open, title)}
      </>
    );
  }
  const parts: Record<string, (open: boolean, title: string | undefined) => ReactNode> = {
    Dialog: (open, title) => <Dialog.Root open={open}><Dialog.Content title={title}>열두 개</Dialog.Content></Dialog.Root>,
    BottomSheet: (open, title) => <BottomSheet.Root open={open}><BottomSheet.Content title={title}>열두 개</BottomSheet.Content></BottomSheet.Root>,
    AlertDialog: (open, title) => <AlertDialog.Root open={open}><AlertDialog.Content title={title}><AlertDialog.Cancel /></AlertDialog.Content></AlertDialog.Root>,
    Popover: (open, title) => <Popover.Root open={open}><Popover.Trigger>컵</Popover.Trigger><Popover.Content title={title}>열두 개</Popover.Content></Popover.Root>,
  };
  const press = (name: string) => fireEvent.click(screen.getByText(name));
  for (const [part, children] of Object.entries(parts)) {
    const { unmount } = render(<Late part={part}>{children}</Late>);
    press(part);
    await screen.findByText("물결 컵");
    press(`${part} 닫기`);
    await waitFor(() => expect(screen.queryByText("열두 개")).not.toBeInTheDocument());
    expect(warn).not.toHaveBeenCalled();
    press(`${part} 이름 없이`);
    await waitFor(() => expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining(`${part}.Content`)));
    warn.mockClear();
    unmount();
  }
});

/** Boxes as a browser would lay them out: what scrolls ends at 200px, and the checkbox in it is so far down. */
function layOut(down: number) {
  const isBody = (node: Element) => /__body/.test(node.className);
  vi.spyOn(Element.prototype, "scrollHeight", "get").mockImplementation(function (this: Element) { return isBody(this) ? down + 40 : 0; });
  vi.spyOn(Element.prototype, "clientHeight", "get").mockImplementation(function (this: Element) { return isBody(this) ? 200 : 0; });
  vi.spyOn(Element.prototype, "getClientRects").mockImplementation(() => [{}] as unknown as DOMRectList);
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    return new DOMRect(0, 0, 100, isBody(this) ? 200 : this.matches("input[type=text]") ? down + 20 : 0);
  });
  const style = document.head.appendChild(document.createElement("style"));
  style.textContent = "[class*=__body]{overflow-y:auto}";
  return () => style.remove();
}

it("opens at its beginning if the first thing to use lies further down than one can see, unless the page says where", async () => {
  const input = <input type="text" aria-label="서명" />;
  const parts: Array<(props: { initialFocus?: () => HTMLElement | null }) => ReactNode> = [
    (props) => <Dialog.Root defaultOpen><Dialog.Content title="약관" {...props}><Dialog.Body>{input}</Dialog.Body></Dialog.Content></Dialog.Root>,
    (props) => <Popover.Root defaultOpen><Popover.Trigger>약관 보기</Popover.Trigger><Popover.Content title="약관" {...props}>{input}</Popover.Content></Popover.Root>,
  ];
  for (const part of parts) {
    for (const [down, own] of [[60, false], [400, false], [400, true]] as const) {
      const clear = layOut(down);
      const { unmount } = render(part(own ? { initialFocus: () => screen.getByLabelText("서명") } : {}));
      await waitFor(() => expect(down === 60 || own ? screen.getByLabelText("서명") : screen.getByRole("dialog", { name: "약관" })).toHaveFocus());
      unmount();
      clear();
      vi.restoreAllMocks();
    }
  }
});

it("does not take what a finger can touch of the last row for something to scroll to", async () => {
  // As with a slider at the end: 8px more than there is room for while it scrolls, and nothing more while it does not.
  let more = 300;
  vi.spyOn(Element.prototype, "scrollHeight", "get").mockImplementation(function (this: Element) { return 100 + more + (more || this.hasAttribute("data-overflow") ? 8 : 0); });
  vi.spyOn(Element.prototype, "clientHeight", "get").mockImplementation(() => 100);
  render(<Dialog.Root defaultOpen><Dialog.Content title="소리"><Dialog.Body data-testid="body"><p>크기</p></Dialog.Body></Dialog.Content></Dialog.Root>);
  const body = await screen.findByTestId("body");
  expect(body).toHaveAttribute("data-overflow");
  more = 0;
  body.append("더");
  await waitFor(() => expect(body).not.toHaveAttribute("data-overflow"));
});

const Sheet = (props: BottomSheet.RootProps) => (
  <BottomSheet.Root {...props}>
    <BottomSheet.Trigger>열기</BottomSheet.Trigger>
    <BottomSheet.Content title="산책로" data-testid="sheet">
      <BottomSheet.Body>목록</BottomSheet.Body>
      <BottomSheet.Footer>
        <ActionButton>지도에서 보기</ActionButton>
      </BottomSheet.Footer>
    </BottomSheet.Content>
  </BottomSheet.Root>
);

it("does not travel to its height when a sheet is open from the start, and does when it is opened", async () => {
  const { unmount } = render(<Sheet defaultOpen snapPoints={[0.5, 1]} />);
  expect(screen.getByTestId("sheet").style.transition).toBe("none");
  await waitFor(() => expect(screen.getByTestId("sheet").style.transition).toBe(""));
  unmount();
  render(<Sheet snapPoints={[0.5, 1]} />);
  fireEvent.click(screen.getByText("열기"));
  expect((await screen.findByTestId("sheet")).style.transition).toBe("");
});

it("takes parts of a low screen from 600px, also for the reader's larger letters, and tells the page of its own numbers", async () => {
  const height = vi.spyOn(window, "innerHeight", "get").mockReturnValue(390);
  const change = vi.fn();
  render(<Sheet defaultOpen snapPoints={[0.5, 0.9, "20rem", 1]} onSnapPointChange={change} />);
  /** What it rests at, in px, where that is a part of the screen, and otherwise as it was said. */
  const heights = (screenHeight: number, letters = "") => {
    height.mockReturnValue(screenHeight);
    root.style.fontSize = letters;
    act(() => void dispatchEvent(new Event("resize")));
    const said = screen.getByTestId("sheet").parentElement!.style.getPropertyValue("--mulbit-sheet-lowest");
    return said.slice(4, -1).split(", ").map((each) => (each.endsWith("dvh") ? Math.round((parseFloat(each) / 100) * screenHeight) : each));
  };
  expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "1/4");
  expect(heights(844)).toEqual([422, 760, "20rem", 844]);
  expect(heights(844, "32px")).toEqual([600, 760, "20rem", 844]);
  // None but the last covers the screen: up to four fifths of it, or as much as was asked for.
  expect(heights(320)).toEqual([256, 288, "20rem", 320]);
  expect(heights(390, "32px")).toEqual([312, 351, "20rem", 390]);
  expect(heights(390)).toEqual([300, 351, "20rem", 390]);
  // Closing takes it back to the first one, which Base UI knows by another name now.
  await userEvent.keyboard("{Escape}");
  expect(change).toHaveBeenCalledWith(0.5, expect.anything());
  await gone("dialog");
});

it("goes to the next height on a low screen where the one below rests at the very part that the next one is called", async () => {
  // 0.5 of 600px is 0.75 of 400px.
  vi.spyOn(window, "innerHeight", "get").mockReturnValue(400);
  const change = vi.fn();
  render(<Sheet defaultOpen snapPoints={[0.5, 0.75, 1]} onSnapPointChange={change} />);
  const grabber = screen.getByRole("slider");
  for (const [at, point] of [[2, 0.75], [3, 1]]) {
    fireEvent.keyDown(grabber, { key: "ArrowUp" });
    expect(change).toHaveBeenLastCalledWith(point, expect.anything());
    expect(grabber).toHaveAttribute("aria-valuenow", `${at}`);
  }
});

it("says how far up the buttons of the uppermost open sheet reach", async () => {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    return /__footer/.test(this.className) ? new DOMRect(8, 700, 100, 52) : new DOMRect(8, 400, 300, 372);
  });
  const space = () => root.style.getPropertyValue("--mulbit-sheet-space");
  render(<Sheet />);
  expect(space()).toBe("");
  fireEvent.click(screen.getByText("열기"));
  await screen.findByRole("dialog");
  expect(space()).toBe("72px");
  await userEvent.keyboard("{Escape}");
  await gone("dialog");
  expect(space()).toBe("");
});

it("lets the time of a snackbar go on once the finger is gone, whatever mouse the browser makes up after it", () => {
  vi.useFakeTimers();
  // It knows only fingers that are really there.
  vi.spyOn(Element.prototype, "setPointerCapture").mockImplementation(() => {});
  render(<SnackbarRegion />);
  for (const swipe of [0, 6]) {
    act(() => void snackbar("메모를 지웠어요"));
    act(() => void vi.advanceTimersByTime(1000));
    const node = screen.getByRole("dialog", { name: "메모를 지웠어요" });
    const finger = { pointerType: "touch", pointerId: 7, button: 0, bubbles: true };
    fireEvent.pointerDown(node, finger);
    // While it rests there, time does not pass.
    act(() => void vi.advanceTimersByTime(9000));
    expect(node).toBeInTheDocument();
    if (swipe) for (let x = 1; x <= swipe; x++) fireEvent.pointerMove(node, { ...finger, clientX: x });
    fireEvent.pointerUp(node, { ...finger, clientX: swipe });
    if (!swipe) {
      fireEvent.mouseOver(node);
      fireEvent.mouseMove(node);
    }
    act(() => void vi.advanceTimersByTime(3500));
    act(() => void vi.advanceTimersByTime(100));
    expect(node).not.toBeInTheDocument();
  }
  // A real mouse still holds it.
  act(() => void snackbar("메모를 지웠어요"));
  const node = screen.getByRole("dialog", { name: "메모를 지웠어요" });
  fireEvent.pointerOver(node, { pointerType: "mouse" });
  fireEvent.mouseOver(node);
  act(() => void vi.advanceTimersByTime(9000));
  expect(node).toBeInTheDocument();
  act(() => snackbar.dismiss());
});
