import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { Callout } from "../../src/components/callout/index.ts";
import { expectAccessible } from "./a11y.ts";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it("has no role until it is there to announce something", () => {
  const { rerender } = render(<Callout data-testid="callout" title="안내" description="사진은 열 장까지 올릴 수 있어요." />);
  const box = screen.getByTestId("callout");
  expect(box).not.toHaveAttribute("role");
  rerender(<Callout live="polite" title="저장했어요" />);
  expect(screen.getByRole("status")).toHaveTextContent("저장했어요");
  rerender(<Callout live="assertive" title="연결이 끊겼어요" />);
  expect(screen.getByRole("alert")).toHaveTextContent("연결이 끊겼어요");
});

it("has an icon of its tone, one of your own, or none", () => {
  const { container, rerender } = render(<Callout tone="warning" title="안내" />);
  expect(container.querySelector("svg")).toBeInTheDocument();
  expect(container.querySelector("svg")!.parentElement).toHaveAttribute("aria-hidden", "true");
  rerender(<Callout title="안내" icon={<i data-testid="mine" />} />);
  expect(screen.getByTestId("mine")).toBeInTheDocument();
  expect(container.querySelector("svg")).toBeNull();
  rerender(<Callout title="안내" icon={null} />);
  expect(container.querySelector("[aria-hidden]")).toBeNull();
});

it("holds an action and can be dismissed", async () => {
  const act = vi.fn();
  const dismiss = vi.fn();
  render(<Callout title="저장 공간이 부족해요" action={<button onClick={act}>정리하기</button>} onDismiss={dismiss} />);
  await userEvent.click(screen.getByRole("button", { name: "정리하기" }));
  expect(act).toHaveBeenCalledOnce();
  expect(dismiss).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "닫기" }));
  expect(dismiss).toHaveBeenCalledOnce();
  await expectAccessible();
});

it("is one button when it has an onClick", async () => {
  const press = vi.fn();
  const ref = { current: null as HTMLElement | null };
  render(<Callout ref={ref} className="mine" title="새 소식" description="무엇이 달라졌는지 보세요." onClick={press} />);
  const button = screen.getByRole("button", { name: "새 소식 무엇이 달라졌는지 보세요." });
  expect(ref.current).toBe(button);
  expect(button).toHaveClass("mine");
  expect(button).toHaveAttribute("type", "button");
  await userEvent.tab();
  expect(button).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  expect(press).toHaveBeenCalledOnce();
  await expectAccessible();
});

it("is one link with render, and then leaves out what would be a button in it", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  render(<Callout title="공지" render={<a href="#notice" />} onDismiss={() => {}} />);
  const link = screen.getByRole("link", { name: "공지" });
  expect(link).toHaveAttribute("href", "#notice");
  expect(link).not.toHaveAttribute("type");
  expect(screen.queryByRole("button")).toBeNull();
  expect(warn).toHaveBeenCalledOnce();
  await expectAccessible();
});

it("lets a polite text come into its region only when the region is known", () => {
  vi.useFakeTimers();
  render(
    <StrictMode>
      <Callout live="polite" title="저장했어요" description="이제 닫아도 돼요." />
    </StrictMode>,
  );
  // Everybody who looks at it sees it at once.
  const text = screen.getByText("저장했어요").parentElement!;
  expect(screen.getByRole("status")).toContainElement(text);
  expect(text).toHaveAttribute("aria-hidden", "true");
  act(() => void vi.advanceTimersByTime(200));
  expect(text).not.toHaveAttribute("aria-hidden");
  expect(screen.getByRole("status")).toContainElement(text);
});

it.each([undefined, "assertive"] as const)("keeps nothing back when it is not polite (%s)", (live) => {
  const { container } = render(<Callout live={live} icon={null} title="연결이 끊겼어요" />);
  expect(container.querySelector("[aria-hidden]")).toBeNull();
});

it("keeps nothing back that the server sent", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const callout = <Callout live="polite" icon={null} title="저장했어요" />;
  const container = document.body.appendChild(document.createElement("div"));
  container.innerHTML = renderToString(callout);
  expect(container.querySelector("[aria-hidden]")).toBeNull();
  render(callout, { container, hydrate: true });
  expect(container.querySelector("[aria-hidden]")).toBeNull();
  expect(screen.getByRole("status")).toHaveTextContent("저장했어요");
  expect(error).not.toHaveBeenCalled();
});
