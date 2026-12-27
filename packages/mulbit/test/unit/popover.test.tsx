import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import { ActionButton } from "../../src/components/action-button/index.ts";
import { Popover } from "../../src/components/popover/index.ts";
import { expectAccessible } from "./a11y.ts";

const Example = ({ content, ...root }: Popover.RootProps & { content?: Popover.ContentProps }) => (
  <>
    <Popover.Root {...root}>
      <Popover.Trigger render={<ActionButton>공유</ActionButton>} />
      <Popover.Content title="공유 링크" description="링크를 아는 사람은 볼 수 있어요." {...content}>
        <Popover.Close render={<ActionButton>복사</ActionButton>} />
      </Popover.Content>
    </Popover.Root>
    <button type="button">다음</button>
  </>
);
const gone = () => waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

it("opens from its trigger with a name and a description, and moves the focus in and back", async () => {
  render(<Example />);
  const trigger = screen.getByRole("button", { name: "공유" });
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  await userEvent.click(trigger);
  const popover = await screen.findByRole("dialog", { name: "공유 링크" });
  expect(popover).toHaveAccessibleDescription("링크를 아는 사람은 볼 수 있어요.");
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  await waitFor(() => expect(screen.getByRole("button", { name: "복사" })).toHaveFocus());
  await expectAccessible(popover);
  await userEvent.keyboard("{Escape}");
  await gone();
  await waitFor(() => expect(trigger).toHaveFocus());
});

it("closes with a button in it, beside it, and with its trigger", async () => {
  render(<Example />);
  const trigger = screen.getByRole("button", { name: "공유" });
  for (const way of [screen.getByRole("button", { name: "다음" }), trigger, null]) {
    await userEvent.click(trigger);
    await screen.findByRole("dialog");
    await userEvent.click(way ?? screen.getByRole("button", { name: "복사" }));
    await gone();
  }
});

it("has a close button when asked for one, last in the order of focus", async () => {
  render(<Example defaultOpen content={{ showCloseButton: true }} />);
  const popover = await screen.findByRole("dialog");
  const buttons = Array.from(popover.querySelectorAll("button"));
  expect(buttons.at(-1)).toHaveAccessibleName("닫기");
  await userEvent.click(screen.getByRole("button", { name: "닫기" }));
  await gone();
});

it("shows the focus of what opened it, as long as that lies out of sight beneath it", async () => {
  render(<Example content={{ sideOffset: "over" }} />);
  const trigger = screen.getByRole("button", { name: "공유" });
  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  const popover = await screen.findByRole("dialog");
  await waitFor(() => expect(screen.getByRole("button", { name: "복사" })).toHaveFocus());
  trigger.style.opacity = "0";
  trigger.focus();
  expect(popover).toHaveAttribute("data-opener-focused");
  screen.getByRole("button", { name: "복사" }).focus();
  expect(popover).not.toHaveAttribute("data-opener-focused");
  trigger.style.opacity = "";
  trigger.focus();
  expect(popover).not.toHaveAttribute("data-opener-focused");
});

it("can be controlled", async () => {
  const change = vi.fn();
  function Controlled() {
    const [open, setOpen] = useState(false);
    return (
      <Example
        open={open}
        onOpenChange={(next, details) => {
          change(next, details.reason);
          setOpen(next);
        }}
      />
    );
  }
  render(<Controlled />);
  await userEvent.click(screen.getByRole("button", { name: "공유" }));
  await screen.findByRole("dialog");
  expect(change).toHaveBeenLastCalledWith(true, "trigger-press");
  await userEvent.keyboard("{Escape}");
  await gone();
  expect(change).toHaveBeenLastCalledWith(false, "escape-key");
});

it("passes on its ref, class name and style, and the glass it is made of", async () => {
  const ref = { current: null as HTMLDivElement | null };
  render(<Example defaultOpen content={{ ref, className: "mine", style: { width: 240 }, material: "thick" }} />);
  expect(ref.current).toBe(await screen.findByRole("dialog"));
  expect(ref.current).toHaveClass("mine", "mulbit-glass--material_thick");
  expect(ref.current).toHaveStyle({ width: "240px" });
});

it("is joined to triggers somewhere else by a handle", async () => {
  const handle = Popover.createHandle<string>();
  render(
    <>
      <Popover.Trigger handle={handle} payload="하나">첫째</Popover.Trigger>
      <Popover.Trigger handle={handle} payload="둘">둘째</Popover.Trigger>
      <Popover.Root handle={handle}>{({ payload }) => <Popover.Content title={payload} />}</Popover.Root>
    </>,
  );
  await userEvent.click(screen.getByRole("button", { name: "둘째" }));
  expect(await screen.findByRole("dialog", { name: "둘" })).toBeInTheDocument();
});
