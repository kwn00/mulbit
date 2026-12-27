import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import { ToggleButton } from "../../src/components/toggle-button/index.ts";
import { expectAccessible } from "./a11y.ts";

it("turns on and off by pointer and by key, and says so", async () => {
  const change = vi.fn();
  render(<ToggleButton onPressedChange={change}>알림</ToggleButton>);
  const button = screen.getByRole("button", { name: "알림", pressed: false });
  expect(button).toHaveAttribute("type", "button");
  await userEvent.click(button);
  expect(button).toHaveAttribute("aria-pressed", "true");
  expect(change).toHaveBeenLastCalledWith(true, expect.anything());
  await userEvent.keyboard(" ");
  expect(button).toHaveAttribute("aria-pressed", "false");
  await expectAccessible();
});

it("does what it is told when it is controlled, and becomes other glass while it is on", async () => {
  function Example() {
    const [on, setOn] = useState(false);
    return (
      <>
        <ToggleButton variant="glass" pressed={on}>
          고정
        </ToggleButton>
        <button type="button" onClick={() => setOn(true)}>
          켜기
        </button>
      </>
    );
  }
  render(<Example />);
  const button = screen.getByRole("button", { name: "고정" });
  await userEvent.click(button);
  expect(button).toHaveAttribute("aria-pressed", "false");
  expect(button).toHaveClass("mulbit-glass--material_thin");
  await userEvent.click(screen.getByRole("button", { name: "켜기" }));
  expect(button).toHaveAttribute("aria-pressed", "true");
  expect(button).toHaveClass("mulbit-glass--material_brand");
});

it("stays off when the change is cancelled", async () => {
  render(<ToggleButton onPressedChange={(_, details) => details.cancel()}>알림</ToggleButton>);
  await userEvent.click(screen.getByRole("button"));
  expect(screen.getByRole("button", { pressed: false })).toBeInTheDocument();
});

it("holds both icons, hidden from screen readers", async () => {
  render(<ToggleButton icon={<svg data-testid="off" />} pressedIcon={<svg data-testid="on" />} aria-label="좋아요" />);
  expect(screen.getByRole("button", { name: "좋아요" })).toHaveClass("mulbit-toggle-button__root--layout_iconOnly");
  for (const id of ["off", "on"]) expect(screen.getByTestId(id).closest("[aria-hidden]")).not.toBeNull();
  await expectAccessible();
});

it("cannot be pressed when disabled, and passes on its ref, class name and style", async () => {
  const ref = { current: null as HTMLButtonElement | null };
  render(
    <ToggleButton ref={ref} disabled className={(state) => (state.pressed ? "on" : "off")} style={{ marginTop: 3 }}>
      알림
    </ToggleButton>,
  );
  expect(ref.current).toBeDisabled();
  expect(ref.current).toHaveClass("off", "mulbit-toggle-button__root");
  expect(ref.current).toHaveStyle({ marginTop: "3px" });
  await userEvent.click(ref.current!);
  expect(ref.current).toHaveAttribute("aria-pressed", "false");
});
