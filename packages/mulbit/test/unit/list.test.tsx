import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { List, ListHeader, ListItem } from "../../src/components/list/index.ts";
import { Switch } from "../../src/components/switch/index.ts";
import { expectAccessible } from "./a11y.ts";

it("is a list with a name, of rows that are not pressed by themselves", async () => {
  const ref = { current: null as HTMLElement | null };
  render(
    <>
      <ListHeader id="header" headingLevel={2} suffix={<a href="#all">모두 보기</a>}>
        저장 공간
      </ListHeader>
      <List aria-labelledby="header" variant="inset">
        <ListItem ref={ref} className="mine" data-row="1" title="사진" description="1,204장" suffix="32GB" />
        <ListItem title="음악" />
      </List>
    </>,
  );
  expect(screen.getByRole("heading", { level: 2, name: "저장 공간" })).toBeInTheDocument();
  const list = screen.getByRole("list", { name: /저장 공간/ });
  const rows = within(list).getAllByRole("listitem");
  expect(rows).toHaveLength(2);
  expect(ref.current).toBe(rows[0]);
  expect(rows[0]).toHaveClass("mine", "mulbit-list__item--variant_inset");
  expect(rows[0]).toHaveAttribute("data-row", "1");
  expect(within(list).queryByRole("button")).toBeNull();
  await expectAccessible();
});

it("is a button with `onClick`, apart from the control at its end", async () => {
  const open = vi.fn();
  const remove = vi.fn();
  const ref = { current: null as HTMLElement | null };
  render(
    <List>
      <ListItem
        ref={ref}
        className="mine"
        data-testid="open"
        onClick={open}
        title="하늘"
        description="어제"
        suffix={
          <button type="button" onClick={remove}>
            지우기
          </button>
        }
      />
    </List>,
  );
  const row = screen.getByRole("button", { name: "하늘 어제" });
  expect(ref.current).toBe(row);
  expect(screen.getByTestId("open")).toBe(row);
  expect(row).toHaveAttribute("type", "button");
  expect(screen.getByRole("listitem")).toHaveClass("mine");
  await userEvent.tab();
  expect(row).toHaveFocus();
  await userEvent.keyboard(" ");
  expect(open).toHaveBeenCalledOnce();
  await userEvent.click(screen.getByRole("button", { name: "지우기" }));
  expect(remove).toHaveBeenCalledOnce();
  expect(open).toHaveBeenCalledOnce();
  await expectAccessible();
});

it("is a link with `href`, and marks the page one is on", async () => {
  render(
    <List>
      <ListItem href="#a" title="계정" selected />
      <ListItem href="#b" title="알림" target="_blank" rel="noreferrer" />
      <ListItem render={<a href="#c" />} title="화면" />
    </List>,
  );
  const account = screen.getByRole("link", { name: "계정" });
  expect(account).toHaveAttribute("href", "#a");
  expect(account).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("link", { name: "알림" })).toHaveAttribute("target", "_blank");
  expect(screen.getByRole("link", { name: "화면" })).not.toHaveAttribute("aria-current");
  await expectAccessible();
});

it("cannot be pressed when disabled", async () => {
  const press = vi.fn();
  render(
    <List>
      <ListItem onClick={press} title="버튼" disabled />
      <ListItem href="#a" onClick={press} title="링크" disabled />
      <ListItem render={<a href="#b" />} onClick={press} title="다른 링크" disabled />
    </List>,
  );
  expect(screen.getByRole("button", { name: "버튼" })).toBeDisabled();
  const link = screen.getByRole("link", { name: "링크" });
  expect(link).toHaveAttribute("aria-disabled", "true");
  expect(link).not.toHaveAttribute("href");
  for (const name of ["버튼", "링크", "다른 링크"]) await userEvent.click(screen.getByText(name));
  expect(press).not.toHaveBeenCalled();
  await expectAccessible();
});

it("works the switch in it as a label", async () => {
  const change = vi.fn();
  render(
    <List>
      <ListItem render={<label htmlFor="wifi" />} title="Wi-Fi" suffix={<Switch id="wifi" onCheckedChange={(on) => change(on)} />} />
    </List>,
  );
  const control = screen.getByRole("switch", { name: "Wi-Fi" });
  await userEvent.click(screen.getByText("Wi-Fi"));
  expect(change).toHaveBeenLastCalledWith(true);
  expect(control).toBeChecked();
  await expectAccessible();
});

it("is called by the text of its header, and not by what stands at the end of it", () => {
  render(
    <>
      <ListHeader id="recent" suffix={<a href="#all">모두 보기</a>}>
        최근 대화
      </ListHeader>
      <List aria-labelledby="recent" />
    </>,
  );
  expect(screen.getByRole("list", { name: "최근 대화" })).toBeInTheDocument();
});

it("leaves alone what is said of a row by hand", () => {
  render(
    <List>
      <ListItem href="#a" title="둘째 단계" aria-current="step" />
      <ListItem onClick={() => {}} title="잠긴 줄" aria-disabled />
    </List>,
  );
  expect(screen.getByRole("link", { name: "둘째 단계" })).toHaveAttribute("aria-current", "step");
  expect(screen.getByRole("button", { name: "잠긴 줄" })).toHaveAttribute("aria-disabled", "true");
});

it("reaches into the paddings around it, with its header", () => {
  render(
    <>
      <ListHeader data-testid="header" bleed>
        대화
      </ListHeader>
      <List bleed>
        <ListItem title="하늘" />
      </List>
    </>,
  );
  expect(screen.getByRole("list")).toHaveClass("mulbit-list__root--bleed_true", "mulbit-list__root--variant_plain");
  expect(screen.getByRole("list")).not.toHaveAttribute("bleed");
  expect(screen.getByTestId("header")).toHaveClass("mulbit-list__header--bleed_true", "mulbit-list__header--variant_plain");
});
