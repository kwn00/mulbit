import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { NotificationBadge } from "../../src/components/notification-badge/index.ts";
import { enLabels, LabelsProvider } from "../../src/labels.tsx";
import { expectAccessible } from "./a11y.ts";

const badge = (container: HTMLElement) => container.querySelector(".mulbit-notification-badge__badge");
/** What is left for a screen reader. */
const spoken = (container: HTMLElement) => {
  const copy = container.cloneNode(true) as HTMLElement;
  copy.querySelectorAll("[aria-hidden=true]").forEach((node) => node.remove());
  return copy.textContent;
};

it("counts up to a limit", async () => {
  const { container, rerender } = render(<NotificationBadge count={3}>알림</NotificationBadge>);
  expect(badge(container)).toHaveTextContent("3");
  expect(spoken(container)).toBe("알림3");
  rerender(<NotificationBadge count={100}>알림</NotificationBadge>);
  expect(badge(container)).toHaveTextContent("99+");
  rerender(
    <NotificationBadge count={100} max={999} label="새 알림 100개">
      알림
    </NotificationBadge>,
  );
  expect(badge(container)).toHaveTextContent("100");
  expect(spoken(container)).toBe("알림새 알림 100개");
  await expectAccessible();
});

it("is a dot without a count, with words of its own", () => {
  const { container, rerender } = render(<NotificationBadge>알림</NotificationBadge>);
  expect(badge(container)).toHaveTextContent("");
  expect(badge(container)).toHaveClass("mulbit-notification-badge__badge--kind_dot");
  expect(spoken(container)).toBe("알림새 소식 있음");
  rerender(
    <LabelsProvider labels={enLabels}>
      <NotificationBadge>Inbox</NotificationBadge>
    </LabelsProvider>,
  );
  expect(spoken(container)).toBe("InboxNew activity");
});

it("goes at zero and when it was seen, without showing a zero on its way", () => {
  const { container, rerender } = render(<NotificationBadge count={3}>알림</NotificationBadge>);
  const root = container.firstElementChild!;
  expect(root).toHaveAttribute("data-shown");
  rerender(<NotificationBadge count={0}>알림</NotificationBadge>);
  expect(root).not.toHaveAttribute("data-shown");
  expect(badge(container)).toHaveTextContent("3");
  expect(spoken(container)).toBe("알림");
  rerender(
    <NotificationBadge count={5} show={false}>
      알림
    </NotificationBadge>,
  );
  expect(root).not.toHaveAttribute("data-shown");
  expect(spoken(container)).toBe("알림");
});

it("stands alone, and leaves nothing behind when it goes", () => {
  const ref = { current: null as HTMLSpanElement | null };
  const { container, rerender } = render(<NotificationBadge ref={ref} count={3} className="mine" />);
  expect(ref.current).toHaveClass("mine");
  expect(badge(container)).not.toHaveClass("mulbit-notification-badge__badge--attached_true");
  rerender(<NotificationBadge count={0} />);
  expect(container).toBeEmptyDOMElement();
  expect(ref.current).toBeNull();
  rerender(<NotificationBadge show={false} />);
  expect(container).toBeEmptyDOMElement();
});

it("does not say again what the button in it says", async () => {
  const bell = (name: string) => <button type="button" aria-label={name} />;
  const { container, rerender } = render(<NotificationBadge count={3}>{bell("알림, 새 알림 3개")}</NotificationBadge>);
  expect(badge(container)).toHaveTextContent("3");
  expect(spoken(container)).toBe("");
  await expectAccessible();
  rerender(
    <NotificationBadge count={3} label="새 알림 3개">
      {bell("알림, 새 알림 3개")}
    </NotificationBadge>,
  );
  expect(spoken(container)).toBe("");
  rerender(<NotificationBadge>{bell("알림, 새 소식 있음")}</NotificationBadge>);
  expect(spoken(container)).toBe("");
});

it("says what the button in it does not", () => {
  const bell = (name?: string) => (
    <button type="button" aria-label={name}>
      알림
    </button>
  );
  const { container, rerender } = render(<NotificationBadge count={3}>{bell("알림")}</NotificationBadge>);
  expect(spoken(container)).toBe("알림3");
  // Another number that has the same digit in it.
  rerender(<NotificationBadge count={3}>{bell("알림 13개")}</NotificationBadge>);
  expect(spoken(container)).toBe("알림3");
  rerender(
    <NotificationBadge count={3} label="새 알림 3개">
      {bell("3층 알림")}
    </NotificationBadge>,
  );
  expect(spoken(container)).toBe("알림새 알림 3개");
  rerender(<NotificationBadge>{bell()}</NotificationBadge>);
  expect(spoken(container)).toBe("알림새 소식 있음");
});
