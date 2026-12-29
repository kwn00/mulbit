import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ActionButton } from "../../src/components/action-button/index.ts";
import { BottomSheet } from "../../src/components/bottom-sheet/index.ts";
import { expectAccessible } from "./a11y.ts";

const Example = (props: BottomSheet.RootProps & { content?: BottomSheet.ContentProps }) => {
  const { content, ...root } = props;
  return (
    <BottomSheet.Root {...root}>
      <BottomSheet.Trigger render={<ActionButton>열기</ActionButton>} />
      <BottomSheet.Content title="정렬" description="순서를 골라주세요." {...content}>
        <BottomSheet.Body>내용</BottomSheet.Body>
        <BottomSheet.Footer>
          <BottomSheet.Close render={<ActionButton size="large">적용</ActionButton>} />
        </BottomSheet.Footer>
      </BottomSheet.Content>
    </BottomSheet.Root>
  );
};
const gone = () => waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

it("opens with its name and description, holds the focus and gives it back", async () => {
  render(<Example />);
  const trigger = screen.getByRole("button", { name: "열기" });
  await userEvent.click(trigger);
  const sheet = await screen.findByRole("dialog", { name: "정렬" });
  expect(sheet).toHaveAccessibleDescription("순서를 골라주세요.");
  await waitFor(() => expect(sheet).toContainElement(document.activeElement as HTMLElement));
  await expectAccessible(sheet);
  await userEvent.keyboard("{Escape}");
  await gone();
  await waitFor(() => expect(trigger).toHaveFocus());
});

it("closes with the button in the corner and with the answers", async () => {
  render(<Example />);
  for (const name of ["닫기", "적용"]) {
    await userEvent.click(screen.getByRole("button", { name: "열기" }));
    await screen.findByRole("dialog");
    await userEvent.click(screen.getByRole("button", { name }));
    await gone();
  }
});

it("asks before it closes, and can be kept open", async () => {
  const change = vi.fn((open: boolean, details: Parameters<NonNullable<BottomSheet.RootProps["onOpenChange"]>>[1]) => {
    if (!open && details.reason === "escape-key") details.cancel();
  });
  render(<Example defaultOpen onOpenChange={change} />);
  await screen.findByRole("dialog");
  await userEvent.keyboard("{Escape}");
  expect(change).toHaveBeenCalledWith(false, expect.objectContaining({ reason: "escape-key" }));
  expect(screen.getByRole("dialog")).toBeInTheDocument();
});

it("changes its height with the keyboard and with a press on the grabber when it has several", async () => {
  const change = vi.fn();
  render(<Example defaultOpen snapPoints={[0.4, "500px", 1]} onSnapPointChange={change} />);
  const grabber = await screen.findByRole("slider", { name: "크기 조절" });
  expect(grabber).toHaveAttribute("aria-valuetext", "1/3");
  await expectAccessible(screen.getByRole("dialog"));
  grabber.focus();
  await userEvent.keyboard("{ArrowUp}");
  expect(change).toHaveBeenLastCalledWith("500px", expect.objectContaining({ reason: "none" }));
  expect(grabber).toHaveAttribute("aria-valuetext", "2/3");
  await userEvent.keyboard("{End}");
  expect(grabber).toHaveAttribute("aria-valuetext", "3/3");
  await userEvent.keyboard("{ArrowUp}");
  expect(change).toHaveBeenCalledTimes(2);
  await userEvent.click(grabber);
  expect(change).toHaveBeenLastCalledWith(0.4, expect.anything());
});

it("lets a controlled height and a cancelled change stand", async () => {
  const { rerender } = render(<Example defaultOpen snapPoints={[0.4, 1]} snapPoint={0.4} />);
  const grabber = await screen.findByRole("slider");
  grabber.focus();
  await userEvent.keyboard("{ArrowUp}");
  expect(grabber).toHaveAttribute("aria-valuetext", "1/2");
  rerender(<Example defaultOpen snapPoints={[0.4, 1]} snapPoint={1} />);
  expect(grabber).toHaveAttribute("aria-valuetext", "2/2");
  rerender(<Example key="other" defaultOpen snapPoints={[0.4, 1]} onSnapPointChange={(_, details) => details.cancel()} />);
  (await screen.findByRole("slider")).focus();
  await userEvent.keyboard("{ArrowUp}");
  expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "1/2");
});

it("passes on its ref, class name and style, and can go without the close button", async () => {
  const ref = { current: null as HTMLDivElement | null };
  render(<Example defaultOpen content={{ ref, className: "mine", style: { marginTop: 3 }, showCloseButton: false }} />);
  expect(ref.current).toBe(await screen.findByRole("dialog"));
  expect(ref.current).toHaveClass("mine", "mulbit-glass--material_thick");
  expect(ref.current).toHaveStyle({ marginTop: "3px" });
  expect(screen.queryByRole("button", { name: "닫기" })).not.toBeInTheDocument();
});

it("leaves the page in use when it is not modal", async () => {
  render(<Example defaultOpen modal={false} />);
  await screen.findByRole("dialog");
  expect(document.querySelector(".mulbit-bottom-sheet__backdrop")).not.toBeInTheDocument();
  expect(document.querySelector(".mulbit-bottom-sheet__viewport--modeless_true")).toBeInTheDocument();
});

it("keeps its height when the grabber is pressed with another button of the mouse", async () => {
  render(<Example defaultOpen snapPoints={[0.4, 1]} />);
  const grabber = await screen.findByRole("slider");
  fireEvent.pointerDown(grabber, { button: 2 });
  fireEvent.pointerUp(grabber, { button: 2 });
  expect(grabber).toHaveAttribute("aria-valuetext", "1/2");
  fireEvent.pointerDown(grabber, { button: 0 });
  fireEvent.pointerUp(grabber, { button: 0 });
  expect(grabber).toHaveAttribute("aria-valuetext", "2/2");
});

it("waits for the click of a finger on the grabber, which would land beside a sheet that has gone down before", async () => {
  render(<Example defaultOpen snapPoints={[0.4, 1]} defaultSnapPoint={1} />);
  const grabber = await screen.findByRole("slider");
  fireEvent.pointerDown(grabber, { button: 0, pointerType: "touch" });
  fireEvent.pointerUp(grabber, { button: 0, pointerType: "touch" });
  expect(grabber).toHaveAttribute("aria-valuetext", "2/2");
  fireEvent.click(grabber);
  expect(grabber).toHaveAttribute("aria-valuetext", "1/2");
});

it("can be opened and closed by a handle", async () => {
  const handle = BottomSheet.createHandle();
  render(<Example handle={handle} />);
  act(() => handle.open(null));
  await screen.findByRole("dialog");
  act(() => handle.close());
  await gone();
});

it("has its content on the glass when it has several heights, where the pane is a layer", async () => {
  render(<Example defaultOpen snapPoints={[0.4, 1]} />);
  const button = await screen.findByRole("button", { name: "적용" });
  expect(button.closest(".mulbit-glass:not(button)")).toBeNull();
  expect(button.closest(".mulbit-on-glass")).not.toBeNull();
});

it("answers the finger that is on the grabber, and no other", async () => {
  render(<Example defaultOpen snapPoints={[0.4, 1]} />);
  const grabber = await screen.findByRole("slider");
  fireEvent.pointerDown(grabber, { button: 0, pointerId: 1, clientY: 100 });
  fireEvent.pointerUp(document.body, { pointerId: 2, clientY: 102 });
  expect(grabber).toHaveAttribute("aria-valuetext", "1/2");
  fireEvent.pointerUp(document.body, { pointerId: 1, clientY: 102 });
  expect(grabber).toHaveAttribute("aria-valuetext", "2/2");
});
