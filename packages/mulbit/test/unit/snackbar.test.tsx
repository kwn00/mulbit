import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { Dialog } from "../../src/components/dialog/index.ts";
import { snackbar, SnackbarRegion } from "../../src/components/snackbar/index.ts";
import { expectAccessible } from "./a11y.ts";

afterEach(() => {
  act(() => snackbar.dismiss());
  vi.useRealTimers();
});

const region = () => screen.getByRole("region", { name: "알림" });
const gone = (name: string) => waitFor(() => expect(screen.queryByRole("dialog", { name })).not.toBeInTheDocument());

it("shows what is told from anywhere, in a region that is read out politely", async () => {
  render(<SnackbarRegion />);
  expect(region()).toHaveAttribute("aria-live", "polite");
  act(() => void snackbar("저장했어요"));
  act(() => void snackbar.info({ title: "점검해요", description: "내일 새벽 2시부터" }));
  expect(await within(region()).findByRole("dialog", { name: "저장했어요" })).toBeInTheDocument();
  expect(within(region()).getByRole("dialog", { name: "점검해요" })).toHaveAccessibleDescription("내일 새벽 2시부터");
  await expectAccessible();
});

it("keeps what it is told before the region is there", async () => {
  const id = snackbar("먼저 말했어요");
  const second = snackbar({ id: "two", title: "처음" });
  expect(second).toBe("two");
  snackbar({ id: "two", title: "나중" });
  const close = vi.fn();
  snackbar.dismiss(snackbar({ title: "바로 거둔 말이에요", onClose: close }));
  expect(close).toHaveBeenCalledOnce();
  render(<SnackbarRegion />);
  expect(await screen.findByRole("dialog", { name: "먼저 말했어요" })).toBeInTheDocument();
  expect(screen.getByRole("dialog", { name: "나중" })).toBeInTheDocument();
  expect(screen.queryByText("처음")).not.toBeInTheDocument();
  expect(screen.queryByText("바로 거둔 말이에요")).not.toBeInTheDocument();
  act(() => snackbar.dismiss(id));
  await gone("먼저 말했어요");
});

it("runs its action once, closes and says so", async () => {
  const undo = vi.fn();
  const close = vi.fn();
  render(<SnackbarRegion />);
  act(() => void snackbar({ title: "메모를 지웠어요", action: { label: "되돌리기", onClick: undo }, onClose: close }));
  await userEvent.click(await screen.findByRole("button", { name: "되돌리기" }));
  expect(undo).toHaveBeenCalledOnce();
  await gone("메모를 지웠어요");
  expect(close).toHaveBeenCalledOnce();
});

it("goes away by itself, unless it is to stay", async () => {
  vi.useFakeTimers();
  render(<SnackbarRegion />);
  act(() => void snackbar("짧게"));
  act(() => void snackbar({ title: "오래", duration: Infinity }));
  act(() => void vi.advanceTimersByTime(3900));
  expect(screen.getByRole("dialog", { name: "짧게" })).toBeInTheDocument();
  await act(() => vi.advanceTimersByTimeAsync(200));
  expect(screen.queryByRole("dialog", { name: "짧게" })).not.toBeInTheDocument();
  await act(() => vi.advanceTimersByTimeAsync(60_000));
  const stays = screen.getByRole("dialog", { name: "오래" });
  // It can be reached with Tab, as nothing else would close it.
  expect(within(stays).getByRole("button", { name: "닫기" })).not.toHaveAttribute("tabindex", "-1");
});

it("reads errors out at once and once, and keeps their button within reach", async () => {
  render(<SnackbarRegion />);
  act(() => void snackbar.error({ title: "올리지 못했어요", action: { label: "다시 시도", onClick() {} } }));
  expect(await screen.findByRole("alert")).toHaveTextContent("올리지 못했어요");
  expect(screen.getByRole("alertdialog", { name: "올리지 못했어요" })).toHaveAttribute("aria-live", "off");
  expect(screen.getByRole("button", { name: "다시 시도" })).toBeInTheDocument();
  await expectAccessible();
});

it("follows a promise and gives it back", async () => {
  render(<SnackbarRegion />);
  let finish!: (count: number) => void;
  const upload = new Promise<number>((resolve) => (finish = resolve));
  let given!: Promise<number>;
  act(() => {
    given = snackbar.promise(upload, { loading: "올리는 중이에요", success: (count) => `${count}장을 올렸어요`, error: "안 됐어요" });
  });
  expect(given).toBe(upload);
  expect(await screen.findByRole("dialog", { name: "올리는 중이에요" })).toBeInTheDocument();
  // The new words come into focus. Those that were there at first did not.
  const animate = vi.fn();
  Element.prototype.animate = animate;
  await act(async () => finish(3));
  expect(await screen.findByRole("dialog", { name: "3장을 올렸어요" })).toBeInTheDocument();
  expect(animate.mock.contexts.filter((node) => (node as Element).className.includes("snackbar__content"))).toHaveLength(1);
  delete (Element.prototype as Partial<Element>).animate;
  expect(screen.queryByText("올리는 중이에요")).not.toBeInTheDocument();
  const failing = Promise.reject(new Error("offline"));
  act(() => void snackbar.promise(failing, { loading: "…", success: "", error: (error) => (error as Error).message }));
  expect(await screen.findByRole("alertdialog", { name: "offline" })).toBeInTheDocument();
});

it("is reached with F6 and closed with Escape", async () => {
  render(
    <>
      <button type="button">저장</button>
      <SnackbarRegion placement="top" max={1} offset={72} className="mine" />
    </>,
  );
  expect(region()).toHaveClass("mine", "mulbit-snackbar__region--placement_top");
  expect(region().style.getPropertyValue("--mulbit-snackbar-offset")).toBe("72px");
  await userEvent.click(screen.getByRole("button", { name: "저장" }));
  act(() => void snackbar("하나"));
  act(() => void snackbar("둘"));
  await userEvent.keyboard("{F6}");
  expect(region()).toHaveFocus();
  await userEvent.tab();
  const front = screen.getByRole("dialog", { name: "둘" });
  await waitFor(() => expect(front).toHaveFocus());
  await userEvent.keyboard("{Escape}");
  await gone("둘");
});

it("closes with Escape before the dialog behind it does", async () => {
  render(
    <>
      <Dialog.Root defaultOpen>
        <Dialog.Content title="글쓰기">
          <input aria-label="제목" />
        </Dialog.Content>
      </Dialog.Root>
      <SnackbarRegion />
    </>,
  );
  const field = await screen.findByRole("textbox");
  await userEvent.click(field);
  act(() => void snackbar("하나"));
  act(() => void snackbar("둘"));
  // On the region, where the one in front shows the focus, and then on the snackbar that is left.
  await userEvent.keyboard("{F6}{Escape}");
  await gone("둘");
  await waitFor(() => expect(screen.getByRole("dialog", { name: "하나" })).toHaveFocus());
  await userEvent.keyboard("{Escape}");
  await gone("하나");
  expect(screen.getByRole("dialog", { name: "글쓰기" })).toBeInTheDocument();
  await waitFor(() => expect(field).toHaveFocus());
  await userEvent.keyboard("{Escape}");
  await gone("글쓰기");
});

it("shows what its action says under the same id", async () => {
  const close = vi.fn();
  render(<SnackbarRegion />);
  act(() => void snackbar.error({ id: "upload", title: "올리지 못했어요", onClose: close, action: { label: "다시 시도", onClick: () => snackbar({ id: "upload", title: "다시 올리는 중이에요" }) } }));
  await userEvent.click(await screen.findByRole("button", { name: "다시 시도" }));
  expect(await screen.findByRole("dialog", { name: "다시 올리는 중이에요" })).toBeInTheDocument();
  expect(close).toHaveBeenCalledOnce();
});

it("warns about a second region, but not about one that takes the place of another", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const { rerender } = render(<StrictMode><SnackbarRegion key="a" /></StrictMode>);
  rerender(<StrictMode><SnackbarRegion key="b" /></StrictMode>);
  expect(warn).not.toHaveBeenCalled();
  rerender(<StrictMode><SnackbarRegion key="b" /><SnackbarRegion key="c" /></StrictMode>);
  expect(warn).toHaveBeenCalledWith(expect.stringContaining("more than one"));
  warn.mockRestore();
});

it("says which of them are more than a pill, for their corners", () => {
  const height = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (this: HTMLElement) {
    return this.textContent!.includes("올리지") ? 110 : 48;
  });
  const width = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(300);
  render(<SnackbarRegion />);
  act(() => void snackbar({ title: "올리지 못했어요", description: "공간이 모자라요" }));
  expect(region()).toHaveAttribute("data-front-tall");
  act(() => void snackbar("저장했어요"));
  // The one behind has the size of the one in front until they are spread out.
  expect(region()).not.toHaveAttribute("data-front-tall");
  expect(screen.getByRole("dialog", { name: "올리지 못했어요" })).toHaveAttribute("data-tall");
  expect(screen.getByRole("dialog", { name: "저장했어요" })).not.toHaveAttribute("data-tall");
  height.mockRestore();
  width.mockRestore();
});

it("goes to another size only once it has been told of it, when Base UI has measured it too", () => {
  const observers: Array<{ call: ResizeObserverCallback; nodes: Set<Element> }> = [];
  const known = globalThis.ResizeObserver;
  globalThis.ResizeObserver = class {
    own = { call: (() => {}) as ResizeObserverCallback, nodes: new Set<Element>() };
    constructor(call: ResizeObserverCallback) {
      this.own.call = call;
      observers.push(this.own);
    }
    observe(node: Element) {
      this.own.nodes.add(node);
    }
    unobserve() {}
    disconnect() {
      this.own.nodes.clear();
    }
  } as unknown as typeof ResizeObserver;
  const tell = () =>
    act(() => {
      for (const { call, nodes } of observers) {
        const news = [...nodes].filter((node) => node.className.includes("snackbar__content"));
        if (news.length) call(news.map((target) => ({ target })) as unknown as ResizeObserverEntry[], {} as ResizeObserver);
      }
    });
  const frames: FrameRequestCallback[] = [];
  const request = vi.spyOn(window, "requestAnimationFrame").mockImplementation((call) => frames.push(call));
  const frame = () => act(() => frames.splice(0).forEach((call) => call(0)));
  let high = 129;
  const height = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(() => high);
  const width = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(300);
  const now = () => region().style.getPropertyValue("--mulbit-snackbar-front-height");
  render(<SnackbarRegion />);
  act(() => void snackbar("두 줄이에요"));
  expect(now()).toBe("129px");
  tell();
  // A font has arrived in between.
  high = 109;
  frame();
  expect(now()).toBe("129px");
  tell();
  frame();
  expect(now()).toBe("109px");
  for (const each of [request, height, width]) each.mockRestore();
  globalThis.ResizeObserver = known;
});
