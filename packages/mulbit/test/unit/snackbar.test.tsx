import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode } from "react";
import { afterEach, expect, it, vi } from "vitest";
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
  snackbar.dismiss(snackbar("바로 거둔 말이에요"));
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
  await act(async () => finish(3));
  expect(await screen.findByRole("dialog", { name: "3장을 올렸어요" })).toBeInTheDocument();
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
