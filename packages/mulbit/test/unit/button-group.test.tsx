import { Toggle } from "@base-ui/react/toggle";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ButtonGroup, ButtonGroupItem, ButtonGroupSeparator } from "../../src/components/button-group/index.ts";
import { expectAccessible } from "./a11y.ts";

const button = (name: string) => screen.getByRole("button", { name });

it("is a toolbar with one tab stop, whose arrow keys go from button to button", async () => {
  render(
    <>
      <ButtonGroup aria-label="파일">
        <ButtonGroupItem icon={<svg />}>공유</ButtonGroupItem>
        <ButtonGroupItem disabled>복사</ButtonGroupItem>
        <ButtonGroupSeparator />
        <ButtonGroupItem icon={<svg />} aria-label="삭제" />
      </ButtonGroup>
      <button type="button">다음</button>
    </>,
  );
  expect(screen.getByRole("toolbar", { name: "파일" })).toHaveAttribute("aria-orientation", "horizontal");
  expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
  await userEvent.tab();
  expect(button("공유")).toHaveFocus();
  // What cannot be used now can still be found.
  await userEvent.keyboard("{ArrowRight}");
  expect(button("복사")).toHaveFocus();
  expect(button("복사")).toHaveAttribute("aria-disabled", "true");
  await userEvent.keyboard("{ArrowRight}");
  expect(button("삭제")).toHaveFocus();
  await userEvent.keyboard("{ArrowRight}");
  expect(button("공유")).toHaveFocus();
  await userEvent.tab();
  expect(button("다음")).toHaveFocus();
  await expectAccessible();
});

it("goes up and down when it stands", async () => {
  render(
    <ButtonGroup orientation="vertical" aria-label="지도 크기" size="large">
      <ButtonGroupItem icon={<svg />} aria-label="확대" />
      <ButtonGroupItem icon={<svg />} aria-label="축소" />
    </ButtonGroup>,
  );
  await userEvent.tab();
  await userEvent.keyboard("{ArrowDown}");
  expect(button("축소")).toHaveFocus();
  expect(button("축소")).toHaveClass("mulbit-button-group__item--size_large", "mulbit-button-group__item--layout_iconOnly");
});

it("presses what can be pressed, and can hold toggles", async () => {
  const share = vi.fn();
  const copy = vi.fn();
  render(
    <ButtonGroup aria-label="파일">
      <ButtonGroupItem onClick={share}>공유</ButtonGroupItem>
      <ButtonGroupItem onClick={copy} disabled>
        복사
      </ButtonGroupItem>
      <ButtonGroupItem render={<Toggle />}>고정</ButtonGroupItem>
    </ButtonGroup>,
  );
  await userEvent.click(button("공유"));
  await userEvent.click(button("복사"));
  await userEvent.click(button("고정"));
  expect(share).toHaveBeenCalledOnce();
  expect(copy).not.toHaveBeenCalled();
  expect(button("고정")).toHaveAttribute("aria-pressed", "true");
  await expectAccessible();
});

it("passes on refs, class names and styles", () => {
  const root = { current: null as HTMLDivElement | null };
  const item = { current: null as HTMLButtonElement | null };
  render(
    <ButtonGroup ref={root} aria-label="파일" className="mine" style={{ marginTop: 3 }}>
      <ButtonGroupItem ref={item} className="item">
        공유
      </ButtonGroupItem>
    </ButtonGroup>,
  );
  expect(root.current).toBe(screen.getByRole("toolbar"));
  expect(root.current).toHaveClass("mine", "mulbit-glass--material_regular");
  expect(root.current).toHaveStyle({ marginTop: "3px" });
  expect(item.current).toBe(button("공유"));
  expect(item.current).toHaveClass("item");
});

it("has toggles, which look after themselves or are looked after", async () => {
  const onPressedChange = vi.fn();
  render(
    <ButtonGroup aria-label="글자">
      <ButtonGroupItem defaultPressed>굵게</ButtonGroupItem>
      <ButtonGroupItem pressed={false} onPressedChange={onPressedChange}>
        기울임
      </ButtonGroupItem>
      <ButtonGroupItem>지우기</ButtonGroupItem>
    </ButtonGroup>,
  );
  expect(button("굵게")).toHaveAttribute("aria-pressed", "true");
  await userEvent.click(button("굵게"));
  expect(button("굵게")).toHaveAttribute("aria-pressed", "false");
  await userEvent.click(button("기울임"));
  expect(onPressedChange).toHaveBeenCalledWith(true, expect.anything());
  expect(button("기울임")).toHaveAttribute("aria-pressed", "false");
  expect(button("지우기")).not.toHaveAttribute("aria-pressed");
  await userEvent.keyboard("{ArrowRight}");
  expect(button("지우기")).toHaveFocus();
  await expectAccessible();
});
