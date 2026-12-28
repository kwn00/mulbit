import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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

it("lifts the pill into the lens that comes after the list", async () => {
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(80);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(40);
  HTMLElement.prototype.scrollTo = vi.fn();
  render(<Example defaultValue="news" list={{ variant: "pill" }} />);
  fireEvent.pointerDown(open(), { button: 0, buttons: 1, isPrimary: true, pointerId: 1, clientX: 40 });
  const bar = screen.getByRole("tablist").parentElement!;
  await waitFor(() => expect(bar.style.getPropertyValue("--mulbit-drop-lens")).toContain("scale"));
  fireEvent.pointerUp(document, { pointerId: 1 });
  vi.restoreAllMocks();
});

it("moves the pill by hand where all tabs fit, and leaves a row that scrolls to the finger", async () => {
  // jsdom has no layout: every tab is 80px wide, one beside the other.
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(80);
  vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (this: HTMLElement) {
    return this.matches("[role=tab]") ? screen.getAllByRole("tab").indexOf(this) * 80 : 0;
  });
  HTMLElement.prototype.scrollTo = vi.fn();
  const drag = (x: number, to: number) => {
    fireEvent.pointerDown(open(), { button: 0, buttons: 1, isPrimary: true, pointerId: 1, clientX: x });
    fireEvent.pointerMove(document, { buttons: 1, pointerId: 1, clientX: to });
    fireEvent.pointerUp(document, { pointerId: 1 });
  };
  render(<Example defaultValue="news" list={{ variant: "pill" }} />);
  drag(40, 110);
  expect(open()).toHaveAccessibleName(/후기/);
  const list = screen.getByRole("tablist");
  list.style.overflowX = "auto";
  vi.spyOn(list, "scrollWidth", "get").mockReturnValue(500);
  vi.spyOn(list, "clientWidth", "get").mockReturnValue(200);
  drag(120, 30);
  expect(open()).toHaveAccessibleName(/후기/);
  vi.restoreAllMocks();
});

it("tells of a tab that the pill is put down on once, and gives it the focus", async () => {
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(80);
  vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (this: HTMLElement) {
    return this.matches("[role=tab]") ? screen.getAllByRole("tab").indexOf(this) * 80 : 0;
  });
  HTMLElement.prototype.scrollTo = vi.fn();
  const told = vi.fn();
  render(<Example defaultValue="news" onValueChange={told} list={{ variant: "pill" }} />);
  open().focus();
  told.mockClear();
  // Not in `act`: in a page the new value is not drawn yet when the pointer is let go.
  const point = (type: string, x: number) =>
    (type === "pointerdown" ? open() : document).dispatchEvent(Object.assign(new MouseEvent(type, { bubbles: true, button: 0, buttons: 1, clientX: x }), { pointerId: 1, isPrimary: true }));
  point("pointerdown", 40);
  point("pointermove", 110);
  point("pointerup", 110);
  await waitFor(() => expect(screen.getByRole("tab", { name: /후기/ })).toHaveFocus());
  expect(open()).toHaveAccessibleName(/후기/);
  expect(told).toHaveBeenCalledOnce();
  vi.restoreAllMocks();
});

it("fades out only where tabs go on, also after some of them have gone", async () => {
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(80);
  vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (this: HTMLElement) {
    return this.matches("[role=tab]") ? [...this.parentElement!.querySelectorAll("[role=tab]")].indexOf(this) * 80 : 0;
  });
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(200);
  // The mark is still on its way back from the end.
  vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(320);
  HTMLElement.prototype.scrollTo = vi.fn();
  const Many = ({ count }: { count: number }) => (
    <Tabs.Root value="1">
      <Tabs.List aria-label="여행지">
        {Array.from({ length: count }, (_, i) => (
          <Tabs.Trigger key={i} value={String(i)}>
            {i}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
    </Tabs.Root>
  );
  const { rerender } = render(<Many count={2} />);
  const list = screen.getByRole("tablist");
  expect(list).not.toHaveAttribute("data-overflowing");
  rerender(<Many count={4} />);
  await waitFor(() => expect(list).toHaveAttribute("data-overflowing"));
  expect(list.style.getPropertyValue("--mulbit-fade-right")).toBe("24px");
  rerender(<Many count={2} />);
  await waitFor(() => expect(list).not.toHaveAttribute("data-overflowing"));
  expect(list.style.getPropertyValue("--mulbit-fade-right")).toBe("0px");
  vi.restoreAllMocks();
});

it("gives the theme of the list to its glass as well", () => {
  render(<Example defaultValue="news" list={{ variant: "pill", "data-mulbit-theme": "dark" } as TabsListProps} />);
  const themed = document.querySelectorAll("[data-mulbit-theme]");
  expect(themed).toHaveLength(1);
  expect(themed[0]).toContainElement(document.querySelector<HTMLElement>(".mulbit-glass"));
  expect(themed[0]).toContainElement(screen.getByRole("tablist"));
});
