import { Toggle } from "@base-ui/react/toggle";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ButtonGroup, ButtonGroupItem, ButtonGroupSeparator, Toolbar, ToolbarButton, ToolbarSpacer } from "../../src/components/button-group/index.ts";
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

it("leaves a link a link, with the arrow keys of the bar", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  render(
    <Toolbar aria-label="도구">
      <ToolbarButton render={<a href="#back" />}>뒤로</ToolbarButton>
      <ButtonGroup aria-label="파일">
        <ButtonGroupItem render={<a href="#share" />}>공유</ButtonGroupItem>
        <ButtonGroupItem render={<a href="#copy" />} disabled>
          복사
        </ButtonGroupItem>
      </ButtonGroup>
    </Toolbar>,
  );
  const [back, share, copy] = screen.getAllByRole("link");
  expect(back).not.toHaveAttribute("type");
  expect(share).toHaveAttribute("href", "#share");
  expect(copy).toHaveAttribute("aria-disabled", "true");
  await userEvent.tab();
  await userEvent.keyboard("{ArrowRight}");
  expect(share).toHaveFocus();
  expect(error).not.toHaveBeenCalled();
  error.mockRestore();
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

it("knows of each button in a toolbar how narrow it may get, whatever its size", () => {
  render(
    <Toolbar aria-label="편집" size="large">
      <ToolbarButton className="mine">취소</ToolbarButton>
      <ToolbarButton size="xsmall" icon={<svg />} aria-label="완료" />
    </Toolbar>,
  );
  expect(button("취소")).toHaveClass("mine", "mulbit-action-button__root--size_large", "mulbit-button-group__button--size_large", "mulbit-button-group__button--layout_withText");
  expect(button("완료")).toHaveClass("mulbit-action-button__root--size_xsmall", "mulbit-button-group__button", "mulbit-button-group__button--layout_iconOnly");
  // There is no such size of a group.
  expect(button("완료").className).not.toMatch(/button-group__button--size/);
});

it("shares a toolbar with other groups and buttons, all of them one tab stop", async () => {
  const done = vi.fn();
  render(
    <>
      <Toolbar aria-label="편집" size="small">
        <ButtonGroup aria-label="되돌리기">
          <ButtonGroupItem icon={<svg />} aria-label="되돌리기" />
          <ButtonGroupItem icon={<svg />} aria-label="다시 하기" />
        </ButtonGroup>
        <ToolbarSpacer />
        <ToolbarButton disabled>선택</ToolbarButton>
        <ToolbarButton variant="brandSolid" icon={<svg />} aria-label="완료" onClick={done} />
      </Toolbar>
      <button type="button">다음</button>
    </>,
  );
  expect(screen.getAllByRole("toolbar")).toHaveLength(1);
  expect(screen.getByRole("group", { name: "되돌리기" })).toHaveClass("mulbit-button-group__root--size_small");
  expect(button("완료")).toHaveClass("mulbit-action-button__root--variant_brandSolid", "mulbit-action-button__root--size_small");
  expect(button("선택")).toBeDisabled();
  await userEvent.tab();
  expect(button("되돌리기")).toHaveFocus();
  await userEvent.keyboard("{ArrowRight}{ArrowRight}");
  expect(button("완료")).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  expect(done).toHaveBeenCalledOnce();
  await userEvent.tab();
  expect(button("다음")).toHaveFocus();
  await expectAccessible();
});

it("is off as a whole when the toolbar is", async () => {
  const hit = vi.fn();
  render(
    <Toolbar aria-label="편집" disabled>
      <ToolbarButton onClick={hit}>완료</ToolbarButton>
    </Toolbar>,
  );
  await userEvent.click(button("완료"));
  expect(hit).not.toHaveBeenCalled();
  expect(button("완료")).toBeDisabled();
});
