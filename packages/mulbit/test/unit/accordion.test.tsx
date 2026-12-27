import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import { Accordion, type AccordionRootProps } from "../../src/components/accordion/index.ts";
import { expectAccessible } from "./a11y.ts";

const Questions = (props: AccordionRootProps) => (
  <Accordion.Root {...props}>
    <Accordion.Item value="ship">
      <Accordion.Trigger>배송</Accordion.Trigger>
      <Accordion.Content>다음 날 도착해요.</Accordion.Content>
    </Accordion.Item>
    <Accordion.Item value="pay">
      <Accordion.Trigger description="카드와 계좌 이체">결제</Accordion.Trigger>
      <Accordion.Content>주문할 때 골라요.</Accordion.Content>
    </Accordion.Item>
    <Accordion.Item value="off" disabled>
      <Accordion.Trigger headingLevel={4}>환불</Accordion.Trigger>
      <Accordion.Content>내용</Accordion.Content>
    </Accordion.Item>
  </Accordion.Root>
);
const trigger = (name: string | RegExp) => screen.getByRole("button", { name });

it("has headings with buttons that say whether they are open", async () => {
  render(<Questions defaultValue={["ship"]} />);
  expect(screen.getByRole("heading", { level: 3, name: "배송" })).toContainElement(trigger("배송"));
  expect(screen.getByRole("heading", { level: 4, name: "환불" })).toBeInTheDocument();
  expect(trigger("배송")).toHaveAttribute("aria-expanded", "true");
  expect(trigger("결제 카드와 계좌 이체")).toHaveAttribute("aria-expanded", "false");
  const region = screen.getByRole("region", { name: "배송" });
  expect(region).toHaveTextContent("다음 날 도착해요.");
  expect(trigger("배송")).toHaveAttribute("aria-controls", region.id);
  await expectAccessible();
});

it("keeps one open at a time, and tells which", async () => {
  const change = vi.fn();
  render(<Questions onValueChange={change} />);
  await userEvent.click(trigger("배송"));
  expect(change).toHaveBeenLastCalledWith(["ship"], expect.objectContaining({ reason: "trigger-press" }));
  await userEvent.click(trigger(/결제/));
  expect(change).toHaveBeenLastCalledWith(["pay"], expect.anything());
  expect(screen.queryByText("다음 날 도착해요.")).not.toBeInTheDocument();
  await userEvent.click(trigger(/결제/));
  expect(change).toHaveBeenLastCalledWith([], expect.anything());
  await userEvent.click(trigger("환불"));
  expect(change).toHaveBeenCalledTimes(3);
});

it("can have several open, and is used with the keyboard", async () => {
  render(<Questions multiple />);
  await userEvent.tab();
  expect(trigger("배송")).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await userEvent.tab();
  expect(trigger(/결제/)).toHaveFocus();
  await userEvent.keyboard(" ");
  expect(screen.getByText("다음 날 도착해요.")).toBeInTheDocument();
  expect(screen.getByText("주문할 때 골라요.")).toBeInTheDocument();
});

it("can be controlled, and refused", async () => {
  function Controlled() {
    const [value, setValue] = useState(["ship"]);
    return <Questions value={value} onValueChange={(next) => next.length && setValue(next)} />;
  }
  render(<Controlled />);
  await userEvent.click(trigger("배송"));
  expect(trigger("배송")).toHaveAttribute("aria-expanded", "true");
  await userEvent.click(trigger(/결제/));
  expect(trigger("배송")).toHaveAttribute("aria-expanded", "false");
  expect(trigger(/결제/)).toHaveAttribute("aria-expanded", "true");
});

it("makes each item a pane when it is of glass, and only then", async () => {
  const { container, rerender } = render(<Questions variant="glass" defaultValue={["ship"]} />);
  expect(container.querySelectorAll(".mulbit-glass")).toHaveLength(3);
  await expectAccessible();
  rerender(<Questions variant="separated" />);
  expect(container.querySelectorAll(".mulbit-glass")).toHaveLength(0);
});

it("passes on refs, class names and styles", () => {
  const refs = { root: { current: null }, item: { current: null }, trigger: { current: null }, content: { current: null } } as Record<string, { current: HTMLDivElement | null }>;
  render(
    <Accordion.Root ref={refs.root} className="root" defaultValue={["a"]}>
      <Accordion.Item ref={refs.item} className="item" value="a" style={{ marginTop: 3 }}>
        <Accordion.Trigger ref={refs.trigger} className={(state) => (state.open ? "opened" : "closed")}>
          제목
        </Accordion.Trigger>
        <Accordion.Content ref={refs.content} className="content">
          내용
        </Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>,
  );
  expect(refs.root!.current).toHaveClass("root", "mulbit-accordion__root");
  expect(refs.item!.current).toHaveClass("item");
  expect(refs.item!.current).toHaveStyle({ marginTop: "3px" });
  expect(refs.trigger!.current).toBe(trigger("제목"));
  expect(refs.trigger!.current).toHaveClass("opened", "mulbit-accordion__trigger");
  expect(refs.content!.current).toBe(screen.getByRole("region"));
});
