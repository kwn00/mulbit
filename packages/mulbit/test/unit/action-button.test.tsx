import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ActionButton } from "../../src/components/action-button/index.ts";
import { Menu } from "../../src/components/menu/index.ts";
import { expectAccessible } from "./a11y.ts";

it("is a button that does not submit forms by itself", async () => {
  render(<ActionButton>저장</ActionButton>);
  expect(screen.getByRole("button", { name: "저장" })).toHaveAttribute("type", "button");
  await expectAccessible();
});

it("keeps its focus and ignores presses while it loads", async () => {
  const press = vi.fn();
  render(
    <ActionButton loading onClick={press}>
      저장
    </ActionButton>,
  );
  const button = screen.getByRole("button", { name: /저장/ });
  await userEvent.click(button);
  expect(press).not.toHaveBeenCalled();
  expect(button).toHaveFocus();
  expect(button).toHaveAttribute("aria-busy", "true");
  expect(button).not.toBeDisabled();
});

it("can be a link, which cannot be pressed when disabled", async () => {
  const press = vi.fn((event: React.MouseEvent) => event.preventDefault());
  const { rerender } = render(
    <ActionButton render={<a href="#docs" />} onClick={press}>
      문서
    </ActionButton>,
  );
  const link = screen.getByRole("link", { name: "문서" });
  expect(link).not.toHaveAttribute("type");
  await userEvent.click(link);
  expect(press).toHaveBeenCalledOnce();
  rerender(
    <ActionButton render={<a href="#docs" />} onClick={press} disabled>
      문서
    </ActionButton>,
  );
  await userEvent.click(link);
  expect(press).toHaveBeenCalledOnce();
  expect(link).toHaveAttribute("aria-disabled", "true");
});

it("passes on its ref, class name and style", () => {
  const ref = { current: null as HTMLButtonElement | null };
  render(<ActionButton ref={ref} className="mine" style={{ marginTop: 3 }} icon={<svg />} aria-label="추가" />);
  expect(ref.current).toBe(screen.getByRole("button", { name: "추가" }));
  expect(ref.current).toHaveClass("mine", "mulbit-action-button__root--layout_iconOnly");
  expect(ref.current).toHaveStyle({ marginTop: "3px" });
});

it("does not open the menu it is the trigger of while it loads", async () => {
  render(
    <Menu.Root>
      <Menu.Trigger render={<ActionButton loading />}>더 보기</Menu.Trigger>
      <Menu.Content>
        <Menu.Item>이름 바꾸기</Menu.Item>
      </Menu.Content>
    </Menu.Root>,
  );
  await userEvent.click(screen.getByRole("button"));
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
});

it("keeps what is said about it from outside", () => {
  const { rerender } = render(<ActionButton aria-disabled>저장</ActionButton>);
  expect(screen.getByRole("button")).toHaveAttribute("aria-disabled", "true");
  rerender(
    <ActionButton type="submit" render={<button />}>
      저장
    </ActionButton>,
  );
  expect(screen.getByRole("button")).toHaveAttribute("type", "submit");
});

it("leaves no gap beside its icon for a label that is not there", () => {
  render(
    <ActionButton prefixIcon={<svg />} aria-label="저장">
      {false}
    </ActionButton>,
  );
  expect(screen.getByRole("button").querySelector(".mulbit-action-button__text")).toBeNull();
});

it("opens no menu while it loads, by mouse or by keyboard", async () => {
  render(
    <Menu.Root>
      <Menu.Trigger render={<ActionButton loading>더 보기</ActionButton>} />
      <Menu.Content>
        <Menu.Item>이름 바꾸기</Menu.Item>
      </Menu.Content>
    </Menu.Root>,
  );
  await userEvent.tab();
  await userEvent.keyboard("{ArrowDown}{Enter} ");
  await userEvent.click(screen.getByRole("button"));
  expect(screen.queryByRole("menu")).toBeNull();
});
