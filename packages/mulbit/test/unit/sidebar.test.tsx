import path from "node:path";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { readTokens } from "../../scripts/lib/tokens.ts";
import { Sidebar, type SidebarRootProps } from "../../src/components/sidebar/index.ts";
import { type Rgb, TONES, toneOf } from "../../src/glass/tones.ts";
import { expectAccessible } from "./a11y.ts";

const plain = window.matchMedia;
afterEach(() => void (window.matchMedia = plain));
const makeNarrow = () => {
  window.matchMedia = ((media: string) => ({ media, matches: media.includes("max-width"), addEventListener() {}, removeEventListener() {} })) as unknown as typeof plain;
};

const App = (props: SidebarRootProps) => (
  <Sidebar.Root {...props}>
    <Sidebar.Content aria-label="음악">
      <Sidebar.Header title="물결 음악">
        <Sidebar.Trigger data-testid="inside" />
      </Sidebar.Header>
      <Sidebar.Body>
        <Sidebar.Group>
          <Sidebar.Item value="home">홈</Sidebar.Item>
          <Sidebar.Item value="live" render={<a href="#live" />} suffix={3}>
            라디오
          </Sidebar.Item>
        </Sidebar.Group>
        <Sidebar.Group label="보관함" collapsible>
          <Sidebar.Item value="albums">앨범</Sidebar.Item>
        </Sidebar.Group>
      </Sidebar.Body>
      <Sidebar.Footer>
        <Sidebar.Item value="me">김하늘</Sidebar.Item>
      </Sidebar.Footer>
    </Sidebar.Content>
    <main>
      <Sidebar.Trigger hideWhenOpen data-testid="outside" />
      <h1>홈</h1>
    </main>
  </Sidebar.Root>
);

it("is a navigation with lists of items, one of which is the page that is shown", async () => {
  const changed = vi.fn();
  render(<App defaultValue="home" onValueChange={changed} />);
  const nav = screen.getByRole("navigation", { name: "음악" });
  expect(within(nav).getAllByRole("list")).toHaveLength(2);
  expect(within(nav).getByRole("list", { name: "보관함" })).toHaveTextContent("앨범");
  expect(screen.getByRole("button", { name: "홈" })).toHaveAttribute("aria-current", "page");
  await userEvent.click(screen.getByRole("link", { name: /라디오/ }));
  expect(changed).toHaveBeenCalledExactlyOnceWith("live", { event: expect.any(Event) });
  expect(screen.getByRole("link", { name: /라디오/ })).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("button", { name: "홈" })).not.toHaveAttribute("aria-current");
  await expectAccessible();
});

it("can be a rail of icons, which have their names from `aria-label`", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const Rail = ({ name }: { name?: string }) => (
    <Sidebar.Root defaultValue="home">
      <Sidebar.Content aria-label="음악">
        <Sidebar.Group>
          <Sidebar.Item value="home" icon={<svg />} aria-label={name} />
          <Sidebar.Item value="talk" icon={<svg />} suffix={3}>
            대화
          </Sidebar.Item>
        </Sidebar.Group>
      </Sidebar.Content>
    </Sidebar.Root>
  );
  const { rerender } = render(<Rail name="홈" />);
  const item = screen.getByRole("button", { name: "홈" });
  // Nothing beside the icon would push it out of the middle.
  expect(item.children).toHaveLength(1);
  // A row with a label begins at its start in a rail as well, and keeps its count at the end.
  expect(item).toHaveAttribute("data-icon-only");
  expect(screen.getByRole("button", { name: /대화/ })).not.toHaveAttribute("data-icon-only");
  await expectAccessible();
  expect(warn).not.toHaveBeenCalled();
  rerender(<Rail />);
  expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("aria-label"));
  warn.mockRestore();
});

it("folds a group away", async () => {
  render(<App />);
  const label = screen.getByRole("button", { name: "보관함" });
  expect(label).toHaveAttribute("aria-expanded", "true");
  await userEvent.click(label);
  expect(label).toHaveAttribute("aria-expanded", "false");
  await waitFor(() => expect(screen.queryByRole("button", { name: "앨범" })).not.toBeInTheDocument());
});

it("closes and opens, and the focus goes to the button that takes over", async () => {
  const changed = vi.fn();
  render(<App onOpenChange={changed} data-testid="root" />);
  expect(screen.getByTestId("root")).toHaveAttribute("data-open");
  expect(screen.queryByTestId("outside")).not.toBeInTheDocument();
  await userEvent.click(screen.getByTestId("inside"));
  expect(changed).toHaveBeenLastCalledWith(false, { event: expect.any(Event) });
  expect(screen.getByTestId("root")).not.toHaveAttribute("data-open");
  const outside = screen.getByTestId("outside");
  expect(outside).toHaveAttribute("aria-expanded", "false");
  expect(outside).toHaveAccessibleName("사이드바");
  expect(outside).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  expect(screen.getByTestId("inside")).toHaveFocus();
  expect(screen.getByTestId("inside")).toHaveAttribute("aria-expanded", "true");
});

it("does not lose the focus when the page opens and closes it, as with a shortcut", () => {
  const { rerender } = render(<App open />);
  act(() => screen.getByRole("button", { name: "앨범" }).focus());
  rerender(<App open={false} />);
  expect(screen.getByTestId("outside")).toHaveFocus();
  rerender(<App open />);
  expect(screen.getByTestId("inside")).toHaveFocus();
  // Whoever is on the page stays there.
  const heading = screen.getByRole("heading", { name: "홈" });
  heading.tabIndex = -1;
  act(() => heading.focus());
  rerender(<App open={false} />);
  expect(heading).toHaveFocus();
  rerender(<App open />);
  expect(heading).toHaveFocus();
});

it("leaves its state to whoever holds it", async () => {
  const opened = vi.fn();
  const chosen = vi.fn();
  render(<App open onOpenChange={opened} value={null} onValueChange={chosen} />);
  await userEvent.click(screen.getByTestId("inside"));
  expect(opened).toHaveBeenCalledOnce();
  expect(screen.getByTestId("inside")).toHaveAttribute("aria-expanded", "true");
  await userEvent.click(screen.getByRole("button", { name: "홈" }));
  expect(chosen).toHaveBeenCalledOnce();
  expect(screen.getByRole("button", { name: "홈" })).not.toHaveAttribute("aria-current");
});

it("lies over a narrow page, closed at first, and goes when something has been chosen", async () => {
  makeNarrow();
  const chosen = vi.fn();
  render(<App onValueChange={chosen} />);
  expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  const trigger = screen.getByTestId("outside");
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  await userEvent.click(trigger);
  const dialog = await screen.findByRole("dialog", { name: "음악" });
  expect(within(dialog).getByRole("navigation", { name: "음악" })).toBeInTheDocument();
  await userEvent.click(within(dialog).getByRole("button", { name: "홈" }));
  expect(chosen).toHaveBeenCalledOnce();
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  await userEvent.click(trigger);
  await screen.findByRole("dialog");
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
});

it("goes from a narrow page when that becomes another one, as on the way back, and not before", async () => {
  makeNarrow();
  const { rerender } = render(<App value="home" />);
  const isOpen = () => screen.queryByRole("dialog") !== null;
  const open = () => userEvent.click(screen.getByTestId("outside"));
  await open();
  rerender(<App value="home" className="same" />);
  expect(isOpen()).toBe(true);
  rerender(<App value="live" />);
  await waitFor(() => expect(isOpen()).toBe(false));
  // Chosen elsewhere while it is closed, it has nothing to close the next time.
  rerender(<App value={null} />);
  await open();
  expect(isOpen()).toBe(true);
});

it("opens over a narrow page with a press that changes the page as well, and stays when the first page comes later", async () => {
  makeNarrow();
  const Page = () => {
    const [value, setValue] = useState("home");
    return (
      <Sidebar.Root value={value}>
        <Sidebar.Content aria-label="음악">{value}</Sidebar.Content>
        <Sidebar.Trigger onClick={() => setValue("live")} />
      </Sidebar.Root>
    );
  };
  const { unmount } = render(<Page />);
  fireEvent.click(screen.getByRole("button"));
  expect(screen.getByRole("dialog")).toHaveTextContent("live");
  unmount();
  const { rerender } = render(<App value={null} />);
  fireEvent.click(screen.getByTestId("outside"));
  rerender(<App value="home" />);
  expect(screen.getByRole("dialog")).toHaveAttribute("data-open");
  rerender(<App value="live" />);
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
});

it("has the name of a group in an element of its own, which can end in an ellipsis beside the arrow", () => {
  render(<App />);
  const fold = screen.getByRole("button", { name: "보관함" });
  expect(fold.childNodes).toHaveLength(2);
  expect(fold.firstElementChild).toHaveTextContent("보관함");
});

it("keeps the focus when the window gets too narrow for it, as when the page is zoomed", async () => {
  const listeners = new Set<() => void>();
  let narrow = false;
  window.matchMedia = ((media: string) => ({
    media,
    get matches() {
      return narrow && media.includes("max-width");
    },
    addEventListener: (_: string, listener: () => void) => void (media.includes("max-width") && listeners.add(listener)),
    removeEventListener: (_: string, listener: () => void) => void listeners.delete(listener),
  })) as unknown as typeof plain;
  render(<App />);
  screen.getByRole("button", { name: "앨범" }).focus();
  const turn = (to: boolean) => act(() => ((narrow = to), listeners.forEach((listener) => listener())));
  turn(true);
  expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  expect(screen.getByTestId("outside")).toHaveFocus();
  // The focus of somebody who is on the page stays where it is.
  screen.getByRole("heading", { name: "홈" }).tabIndex = -1;
  screen.getByRole("heading", { name: "홈" }).focus();
  turn(false);
  expect(screen.getByRole("heading", { name: "홈" })).toHaveFocus();
});

it("stays beside the page in a frame, however narrow the window is", () => {
  makeNarrow();
  render(<App position="absolute" />);
  expect(screen.getByRole("navigation", { name: "음악" })).toHaveAttribute("data-open");
});

it("stands beside the page on the server", () => {
  const html = renderToString(<App defaultValue="home" />);
  expect(html).toContain("<nav");
  expect(html).toContain('aria-current="page"');
});

it("leaves it to CSS on the server which of the triggers is wanted, and takes that page over as it is", () => {
  const box = document.body.appendChild(document.createElement("div"));
  box.innerHTML = renderToString(<App />);
  // On a narrow page this one is all there is.
  expect(within(box).getByTestId("outside")).toHaveAttribute("data-sidebar-trigger", "spare");
  const wrong = vi.spyOn(console, "error").mockImplementation(() => {});
  render(<App />, { container: box, hydrate: true });
  expect(wrong).not.toHaveBeenCalled();
  expect(screen.queryByTestId("outside")).toBeNull();
  wrong.mockRestore();
  box.remove();
});

it("shows a picture once, however many copies lie beside it", async () => {
  const ref = createRef<HTMLDivElement>();
  render(
    <Sidebar.Root>
      <Sidebar.Bleed ref={ref} className="mine">
        <img src="/lake.webp" alt="호수" />
      </Sidebar.Bleed>
    </Sidebar.Root>,
  );
  expect(ref.current).toHaveClass("mine");
  expect(screen.getAllByRole("img")).toHaveLength(1);
  expect(ref.current!.querySelectorAll("img").length).toBeGreaterThan(1);
  await expectAccessible();
});

it("passes on refs, class names and styles", () => {
  const root = createRef<HTMLDivElement>();
  const content = createRef<HTMLElement>();
  render(
    <Sidebar.Root ref={root} className="one" variant="docked">
      <Sidebar.Content ref={content} className="two" style={{ width: 200 }} aria-label="메뉴" />
    </Sidebar.Root>,
  );
  expect(root.current).toHaveClass("one", "mulbit-sidebar__root--variant_docked");
  expect(content.current).toBe(screen.getByRole("navigation"));
  expect(content.current).toHaveClass("two", "mulbit-ambience__host");
  expect(content.current).toHaveStyle({ width: "200px" });
});

const tokens = new Map(
  readTokens(path.join(import.meta.dirname, "../../tokens"))
    .flatMap((file) => file.tokens)
    .map((token) => [token.id, token]),
);
const colour = (id: string, theme: "light" | "dark") => {
  const [, r, g, b, a = "ff"] = /^#(..)(..)(..)(..)?$/.exec(tokens.get(id)!.resolved[theme]!)!;
  return { rgb: [r, g, b].map((part) => Number.parseInt(part!, 16) / 255) as unknown as Rgb, alpha: Number.parseInt(a, 16) / 255 };
};
const luminance = (rgb: Rgb) =>
  rgb.reduce((sum, channel, i) => sum + (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4) * [0.2126, 0.7152, 0.0722][i]!, 0);

it.each(["light", "dark"] as const)("%s: the chosen row can be read on its pill", (theme) => {
  const pill = colour("color.bg.on-glass-selected", theme);
  const least = (ink: string, pages: Rgb[]) =>
    Math.min(
      ...pages.map((page) => {
        const row = toneOf(TONES.thick[theme], page).map((channel, i) => pill.rgb[i]! * pill.alpha + channel * (1 - pill.alpha)) as unknown as Rgb;
        const [high, low] = [luminance(row), luminance(colour(ink, theme).rgb)].sort((a, b) => b - a) as [number, number];
        return (high + 0.05) / (low + 0.05);
      }),
    );
  const any = [0, 0.5, 1].flatMap((r) => [0, 0.5, 1].flatMap((g) => [0, 0.5, 1].map((b): Rgb => [r, g, b])));
  const pages = ["layer-default", "layer-basement", "layer-floating"].map((name) => colour(`color.bg.${name}`, theme).rgb);
  expect(least("color.fg.on-glass", any)).toBeGreaterThanOrEqual(4.5);
  expect(least("color.fg.brand-contrast", any)).toBeGreaterThanOrEqual(3);
  expect(least("color.fg.brand-contrast", pages)).toBeGreaterThanOrEqual(4.5);
});

/** jsdom has no layout: every row is 200px wide and 40px high, one under the other, and those of a folded group are not there. */
function withRows() {
  const rows = () => [...document.querySelectorAll<HTMLElement>("[data-sidebar-item]")];
  const folded = (node: Element) => node.closest("[hidden]") !== null;
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (this: HTMLElement) {
    return folded(this) ? 0 : 200;
  });
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(40);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(400);
  vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(function (this: HTMLElement) {
    return Math.max(0, rows().indexOf(this)) * 40;
  });
}
const pressAt = (node: Element, y: number) => fireEvent.pointerDown(node, { button: 0, buttons: 1, isPrimary: true, pointerId: 1, clientY: y });
const moveTo = (y: number) => fireEvent.pointerMove(document, { buttons: 1, pointerId: 1, clientY: y });
const letGo = () => fireEvent.pointerUp(document, { pointerId: 1 });
const row = (name: string) => within(screen.getByRole("navigation")).getByText(name).closest("[data-sidebar-item]")!;
const bodyOf = (node: Element) => node.closest<HTMLElement>("[data-mark]")!;

it("lets the mark go down and up to the item that is chosen", async () => {
  withRows();
  render(<App defaultValue="home" />);
  const body = bodyOf(row("홈"));
  expect(body).toHaveAttribute("data-mark", "still");
  await userEvent.click(row("앨범"));
  await waitFor(() => expect(body).toHaveAttribute("data-mark", "down"));
  await waitFor(() => expect(body).toHaveAttribute("data-lifted"));
  expect(body.style.getPropertyValue("--mulbit-drop-fill")).toMatch(/^translateY\(-/);
  await waitFor(() => expect(body).not.toHaveAttribute("data-lifted"), { timeout: 2000 });
  expect(body).toHaveAttribute("data-mark", "still");
  await userEvent.click(row("홈"));
  await waitFor(() => expect(body).toHaveAttribute("data-mark", "up"));
  await waitFor(() => expect(body).not.toHaveAttribute("data-lifted"), { timeout: 2000 });
  vi.restoreAllMocks();
});

it("lets a finger carry the mark to another item, and scroll from all the others", async () => {
  withRows();
  const changed = vi.fn();
  render(<App defaultValue="home" onValueChange={(value) => changed(value)} />);
  const body = bodyOf(row("홈"));
  pressAt(row("앨범"), 100);
  moveTo(20);
  expect(body).not.toHaveAttribute("data-held");
  letGo();
  expect(changed).not.toHaveBeenCalled();
  pressAt(row("홈"), 20);
  expect(body).toHaveAttribute("data-held");
  moveTo(95);
  await waitFor(() => expect(row("앨범")).toHaveAttribute("data-under"));
  expect(changed).not.toHaveBeenCalled();
  letGo();
  expect(changed.mock.calls).toEqual([["albums"]]);
  await waitFor(() => expect(body).not.toHaveAttribute("data-lifted"), { timeout: 2000 });
  expect(row("앨범")).toHaveAttribute("aria-current", "page");
  vi.restoreAllMocks();
});
