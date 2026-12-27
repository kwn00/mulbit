import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Tabs, type TabsListProps, type TabsRootProps } from "../../src/components/tabs/index.ts";
import { expectAccessible } from "./a11y.ts";

const Example = ({ list, ...root }: TabsRootProps & { list?: TabsListProps }) => (
  <Tabs.Root {...root}>
    <Tabs.List aria-label="가게" {...list}>
      <Tabs.Trigger value="news">소식</Tabs.Trigger>
      <Tabs.Trigger value="reviews" icon={<svg />} badge={<span>3</span>}>
        후기
      </Tabs.Trigger>
      <Tabs.Trigger value="prices" disabled>
        가격
      </Tabs.Trigger>
    </Tabs.List>
    <Tabs.Content value="news">소식 내용</Tabs.Content>
    <Tabs.Content value="reviews">후기 내용</Tabs.Content>
    <Tabs.Content value="prices">가격 내용</Tabs.Content>
  </Tabs.Root>
);
const open = () => screen.getByRole("tab", { selected: true });

it("ties each tab to its content", async () => {
  render(<Example defaultValue="news" />);
  expect(screen.getByRole("tablist", { name: "가게" })).toBeInTheDocument();
  expect(open()).toHaveAccessibleName("소식");
  expect(screen.getByRole("tabpanel", { name: "소식" })).toHaveTextContent("소식 내용");
  expect(screen.queryByText("후기 내용")).not.toBeInTheDocument();
  await expectAccessible();
});

it("opens by press and by arrow keys", async () => {
  const change = vi.fn();
  render(<Example defaultValue="news" onValueChange={change} list={{ variant: "pill" }} />);
  await userEvent.click(screen.getByRole("tab", { name: /후기/ }));
  expect(change).toHaveBeenLastCalledWith("reviews", expect.anything());
  expect(screen.getByRole("tabpanel")).toHaveTextContent("후기 내용");
  await userEvent.keyboard("{ArrowLeft}");
  expect(open()).toHaveAccessibleName("소식");
  await userEvent.click(screen.getByRole("tab", { name: "가격" }));
  expect(open()).toHaveAccessibleName("소식");
});

it("waits for Enter when the arrows are not to open", async () => {
  render(<Example defaultValue="news" list={{ activateOnFocus: false }} />);
  open().focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(screen.getByRole("tab", { name: /후기/ })).toHaveFocus();
  expect(open()).toHaveAccessibleName("소식");
  await userEvent.keyboard("{Enter}");
  expect(screen.getByRole("tabpanel")).toHaveTextContent("후기 내용");
});

it("stays where its value says", async () => {
  const { rerender } = render(<Example value="news" />);
  await userEvent.click(screen.getByRole("tab", { name: /후기/ }));
  expect(open()).toHaveAccessibleName("소식");
  rerender(<Example value="reviews" />);
  expect(screen.getByRole("tabpanel")).toHaveTextContent("후기 내용");
});

it("puts class name and style on the bar and the ref on the list", () => {
  const ref = { current: null as HTMLDivElement | null };
  render(<Example defaultValue="news" list={{ ref, className: "mine", style: { marginTop: 3 } } as TabsListProps} />);
  expect(ref.current).toBe(screen.getByRole("tablist"));
  expect(ref.current!.parentElement).toHaveClass("mine", "mulbit-tabs__bar");
  expect(ref.current!.parentElement).toHaveStyle({ marginTop: "3px" });
});
