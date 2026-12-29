import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { NotificationBadge } from "../../src/components/notification-badge/index.ts";
import { TopNavigation, type TopNavigationTabsProps } from "../../src/components/top-navigation/index.ts";
import { enLabels, LabelsProvider } from "../../src/labels.tsx";
import { expectAccessible } from "./a11y.ts";

/** Who wants to know when an element has another size. */
const looks = vi.hoisted(() => new Set<readonly [node: Element, look: () => (() => void) | void]>());
vi.mock("../../src/glass/together.ts", async (original) => ({
  ...(await original<object>()),
  sizes: {
    observe(node: Element, look: () => (() => void) | void) {
      const each = [node, look] as const;
      looks.add(each);
      return () => void looks.delete(each);
    },
  },
}));

it("has a heading between its buttons", async () => {
  const back = vi.fn();
  render(
    <TopNavigation.Root
      title="동네 산책"
      subtitle="사진 24장"
      leading={<TopNavigation.BackButton onClick={back} />}
      trailing={<TopNavigation.IconButton icon={<svg />} aria-label="공유하기" />}
    />,
  );
  expect(screen.getByRole("banner")).toHaveTextContent("동네 산책사진 24장");
  expect(screen.getByRole("heading", { level: 1, name: "동네 산책" })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "뒤로" }));
  expect(back).toHaveBeenCalledOnce();
  expect(screen.getByRole("button", { name: "공유하기" })).toHaveAttribute("type", "button");
  await expectAccessible();
});

it("leaves a picture under it alone while there is nothing on it but buttons", () => {
  const leading = <TopNavigation.BackButton />;
  const { rerender } = render(<TopNavigation.Root leading={leading} />);
  const bar = screen.getByRole("banner");
  expect(bar).toHaveClass("mulbit-top-navigation__root--bare_true");
  for (const heading of [{ title: "호수" }, { subtitle: "사진 24장" }, { children: <p>호수</p> }]) {
    rerender(<TopNavigation.Root leading={leading} {...heading} />);
    expect(bar).not.toHaveClass("mulbit-top-navigation__root--bare_true");
  }
});

it("takes another level, and names its button in the language of the labels", () => {
  render(
    <LabelsProvider labels={enLabels}>
      <TopNavigation.Root title="Walks" headingLevel={2} leading={<TopNavigation.BackButton render={<a href="#up" />} />} />
    </LabelsProvider>,
  );
  expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Walks");
  expect(screen.getByRole("link", { name: "Back" })).not.toHaveAttribute("type");
});

it("makes room for what the keyboard goes to while the page itself scrolls under it", async () => {
  let width = 390;
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(() => width);
  const sticky = { position: "sticky", top: 0 } as const;
  const { unmount } = render(
    <>
      <TopNavigation.Root data-testid="page" title="소식" style={sticky} trailing={<TopNavigation.IconButton icon={<svg />} aria-label="더 보기" />} />
      <TopNavigation.Root data-testid="static" title="소식" style={{ position: "static" }} />
      <div style={{ overflowY: "auto" }}>
        <TopNavigation.Root data-testid="box" title="소식" style={sticky} />
      </div>
      <div style={{ position: "fixed" }}>
        <TopNavigation.Root data-testid="layer" title="소식" style={sticky} />
      </div>
      <button>답글</button>
      <input aria-label="쓰기" />
      <aside style={sticky}>
        <input aria-label="찾기" />
      </aside>
      <div data-base-ui-portal="">
        <button>숨기기</button>
      </div>
      <h2 tabIndex={-1} aria-label="물때" style={{ scrollMarginTop: 96 }} />
      <input type="checkbox" aria-label="동의" />
      <div style={{ position: "sticky", left: 0, top: "auto", bottom: "auto" }}>
        <button>첫 칸</button>
      </div>
    </>,
  );
  const look = () => [...looks].forEach(([node, each]) => node.matches("header") && each()?.());
  const over = () => Array.from(document.querySelectorAll("[data-over-page]"), (bar) => bar.getAttribute("data-testid"));
  const go = (name: string) => act(() => (screen.queryByRole("button", { name }) ?? screen.getByLabelText(name)).focus());
  look();
  expect(over()).toEqual([]);
  go("답글");
  expect(over()).toEqual(["page"]);
  // What sticks, or hangs over the page, does not have to come out from under the bar. A browser would scroll the page for it.
  for (const name of ["더 보기", "찾기", "숨기기"]) {
    go(name);
    expect(over()).toEqual([]);
    go("쓰기");
    expect(over()).toEqual(["page"]);
  }
  // A column that sticks to the side goes along with the page.
  go("첫 칸");
  expect(over()).toEqual(["page"]);
  go("쓰기");
  act(() => screen.getByLabelText("쓰기").blur());
  expect(over()).toEqual([]);
  // A browser may scroll before it tells what gets the focus.
  const next = screen.getByRole("button", { name: "답글" });
  fireEvent.blur(screen.getByLabelText("찾기"), { relatedTarget: next });
  expect(over()).toEqual(["page"]);
  // It was not the keyboard.
  const matches = vi.spyOn(next, "matches").mockReturnValue(false);
  fireEvent.focus(next);
  expect(over()).toEqual([]);
  matches.mockRestore();
  // Once it is there the room has done its work, or it would be added to the margin of a heading that a button leads to.
  const frames = () => act(() => new Promise<void>((done) => setTimeout(done, 60)));
  go("답글");
  expect(over()).toEqual(["page"]);
  await frames();
  expect(over()).toEqual([]);
  // A heading that a link leads to stays clear of the bar by itself, and nobody writes in a box to tick.
  go("쓰기");
  go("물때");
  expect(over()).toEqual([]);
  go("동의");
  expect(over()).toEqual(["page"]);
  await frames();
  expect(over()).toEqual([]);
  // To what one writes in the page scrolls again with every letter.
  go("쓰기");
  await frames();
  expect(over()).toEqual(["page"]);
  // Not shown any more, as on a wide screen.
  width = 0;
  look();
  expect(over()).toEqual([]);
  width = 390;
  look();
  expect(over()).toEqual(["page"]);
  go("답글");
  // The parts of a page that it snaps to would end up in other places.
  document.documentElement.style.setProperty("scroll-snap-type", "y mandatory");
  const snaps = getComputedStyle(document.documentElement).getPropertyValue("scroll-snap-type");
  // It may begin with that at any time.
  go("쓰기");
  if (snaps) expect(over()).toEqual([]);
  document.documentElement.removeAttribute("style");
  go("답글");
  expect(over()).toEqual(["page"]);
  unmount();
  await Promise.resolve();
  expect(looks.size).toBe(0);
  vi.restoreAllMocks();
});

it("passes on its ref, class name and style", () => {
  const ref = { current: null as HTMLElement | null };
  render(<TopNavigation.Root ref={ref} title="설정" className="mine" style={{ marginTop: 3 }} />);
  expect(ref.current).toBe(screen.getByRole("banner"));
  expect(ref.current).toHaveClass("mine", "mulbit-top-navigation__root--position_sticky");
  expect(ref.current).toHaveStyle({ marginTop: "3px" });
});

it("has links that cannot be followed when disabled", async () => {
  const back = vi.fn();
  render(<TopNavigation.Root title="설정" leading={<TopNavigation.BackButton disabled onClick={back} render={<a href="#up" />} />} />);
  const link = screen.getByRole("link", { name: "뒤로" });
  expect(link).toHaveAttribute("aria-disabled", "true");
  await userEvent.click(link);
  expect(back).not.toHaveBeenCalled();
});

const Site = (props: Partial<TopNavigationTabsProps>) => (
  <TopNavigation.Tabs aria-label="사이트" {...props}>
    <TopNavigation.Tab value="start">시작하기</TopNavigation.Tab>
    <TopNavigation.Tab value="glass" render={<a href="#glass" />} badge={<NotificationBadge count={2} />}>
      유리
    </TopNavigation.Tab>
    <TopNavigation.Tab value="closed" disabled>
      준비 중
    </TopNavigation.Tab>
    <TopNavigation.Tab value="news" icon={<svg data-testid="icon" />}>
      소식
    </TopNavigation.Tab>
  </TopNavigation.Tabs>
);
const current = () => document.querySelector("[aria-current]");

it("has tabs that are links or buttons, one of which is the page that is shown", async () => {
  const change = vi.fn();
  render(
    <TopNavigation.Root trailing={<TopNavigation.IconButton icon={<svg />} aria-label="검색" />}>
      <Site defaultValue="start" onValueChange={change} />
    </TopNavigation.Root>,
  );
  const site = screen.getByRole("navigation", { name: "사이트" });
  expect(within(site).getByRole("button", { name: "시작하기" })).toHaveAttribute("aria-current", "page");
  const link = within(site).getByRole("link", { name: /^유리 / });
  expect(link).not.toHaveAttribute("type");
  await userEvent.click(link);
  expect(change).toHaveBeenCalledExactlyOnceWith("glass", { event: expect.any(MouseEvent) });
  expect(current()).toBe(link);
  // Once more, or on one that cannot be chosen, and nothing is new.
  await userEvent.click(link);
  await userEvent.click(screen.getByRole("button", { name: "준비 중" }));
  expect(change).toHaveBeenCalledOnce();
  expect(screen.getByTestId("icon").parentElement).toHaveAttribute("aria-hidden", "true");
  await expectAccessible();
});

it("leaves the choice of a tab to the page that gives the value", async () => {
  const change = vi.fn();
  const { rerender } = render(<Site value={null} onValueChange={change} />);
  expect(current()).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "소식" }));
  expect(change).toHaveBeenCalledOnce();
  expect(current()).toBeNull();
  rerender(<Site value="news" onValueChange={change} />);
  expect(current()).toHaveTextContent("소식");
  // A link that is opened in another tab of the browser changes nothing here.
  fireEvent.click(screen.getByRole("link", { name: /^유리 / }), { metaKey: true });
  expect(change).toHaveBeenCalledOnce();
});

/** jsdom has no layout: every tab is 80px wide, one beside the other. */
function withTabs() {
  const tabs = () => [...document.querySelectorAll<HTMLElement>("[data-top-tab]")];
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(80);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(40);
  vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (this: HTMLElement) {
    return Math.max(0, tabs().indexOf(this)) * 80;
  });
}

it("lets the drop go to the tab that is chosen, or be carried there", async () => {
  withTabs();
  Element.prototype.scrollTo ??= () => {};
  const change = vi.fn();
  render(<Site defaultValue="start" onValueChange={(value) => change(value)} />);
  const site = screen.getByRole("navigation");
  const list = site.querySelector("[data-marked]")!;
  expect(list).toHaveAttribute("data-mark", "still");
  await userEvent.click(screen.getByRole("button", { name: "소식" }));
  await waitFor(() => expect(list).toHaveAttribute("data-mark", "right"));
  await waitFor(() => expect(site).toHaveAttribute("data-lifted"));
  await waitFor(() => expect(site).not.toHaveAttribute("data-lifted"), { timeout: 2000 });

  fireEvent.pointerDown(current()!, { button: 0, buttons: 1, isPrimary: true, pointerId: 1, clientX: 280 });
  fireEvent.pointerMove(document, { buttons: 1, pointerId: 1, clientX: 125 });
  await waitFor(() => expect(screen.getByRole("link", { name: /^유리 / })).toHaveAttribute("data-under"));
  fireEvent.pointerUp(document, { pointerId: 1 });
  expect(change.mock.calls).toEqual([["news"], ["glass"]]);
  await waitFor(() => expect(site).not.toHaveAttribute("data-lifted"), { timeout: 2000 });
  expect(current()).toHaveTextContent("유리");
  vi.restoreAllMocks();
});

/** A row of 200px with four tabs of 80px in it. */
function withNarrowRow() {
  withTabs();
  const list = () => document.querySelector<HTMLElement>("[data-marked]")!;
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(200);
  vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(320);
  const scrollTo = vi.fn();
  HTMLElement.prototype.scrollTo = scrollTo;
  render(<Site defaultValue="start" />);
  list().style.overflowX = "auto";
  scrollTo.mockClear();
  return { list: list(), scrollTo };
}

it("brings a tab into view that the keyboard goes to", () => {
  const { scrollTo } = withNarrowRow();
  screen.getByRole("button", { name: "시작하기" }).focus();
  expect(scrollTo).not.toHaveBeenCalled();
  screen.getByRole("button", { name: "소식" }).focus();
  expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ left: 180, behavior: "smooth" });
  vi.restoreAllMocks();
});

it("keeps the drop in sight in a row that scrolls, where a mouse carries neither the drop nor the link away", async () => {
  const { list } = withNarrowRow();
  const site = screen.getByRole("navigation");
  const link = screen.getByRole("link", { name: /^유리 / });
  fireEvent.pointerDown(link, { button: 0, buttons: 1, isPrimary: true, pointerId: 1, pointerType: "mouse", clientX: 100 });
  fireEvent.pointerMove(document, { buttons: 1, pointerId: 1, clientX: 180 });
  expect(fireEvent.dragStart(link)).toBe(false);
  expect(list).not.toHaveAttribute("data-held");
  fireEvent.pointerUp(document, { pointerId: 1 });

  // It is chosen while it is out of view, and the row does not follow in jsdom.
  await userEvent.click(screen.getByRole("button", { name: "소식" }));
  const offsets: number[] = [];
  await waitFor(() => {
    const found = /translate\((.+?)px/.exec(site.style.getPropertyValue("--mulbit-drop-fill"));
    if (found) offsets.push(parseFloat(found[1]!));
    expect(site).not.toHaveAttribute("data-lifted");
    expect(offsets.length).toBeGreaterThan(3);
  }, { timeout: 2000, interval: 10 });
  // Its place is 240 to 320px, and what can be seen ends at 200.
  expect(Math.max(...offsets)).toBeLessThanOrEqual(-120);
  vi.restoreAllMocks();
});
