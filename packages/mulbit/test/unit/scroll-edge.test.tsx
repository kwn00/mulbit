import path from "node:path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef, type CSSProperties, type RefObject } from "react";
import { renderToString } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import { readTokens } from "../../scripts/lib/tokens.ts";
import { ScrollEdge } from "../../src/components/scroll-edge/index.ts";
import { TopNavigation } from "../../src/components/top-navigation/index.ts";
import type { GroundView } from "../../src/glass/ground.ts";
import { DIM, FOG } from "../../src/recipes/scroll-edge.ts";
import { expectAccessible } from "./a11y.ts";

/** What the bar is told about the page behind it. */
let tell: ((ground: Partial<GroundView>) => void) | undefined;
vi.mock("../../src/glass/ground.ts", async (original) => ({
  ...(await original<object>()),
  watchGround: (_node: Element, listener: typeof tell) => {
    tell = listener;
    return () => (tell = undefined);
  },
}));
beforeEach(() => (tell = undefined));

/** Who wants to know when an element has another size. */
const looks = vi.hoisted(() => new Set<() => (() => void) | void>());
vi.mock("../../src/glass/together.ts", async (original) => ({
  ...(await original<object>()),
  sizes: {
    observe(_node: Element, look: () => (() => void) | void) {
      looks.add(look);
      return () => void looks.delete(look);
    },
  },
}));

const share = (edge: Element) => (edge as HTMLElement).style.getPropertyValue("--mulbit-scrolled");

/** jsdom lays nothing out, so the scroller gets its sizes by hand. */
function scroll(box: HTMLElement, top: number, height = 1000, inside = 400) {
  Object.defineProperties(box, {
    scrollHeight: { value: height, configurable: true },
    clientHeight: { value: inside, configurable: true },
  });
  box.scrollTop = top;
  fireEvent.scroll(box);
}

it("is there only while something lies beneath the bar", async () => {
  const { unmount } = render(
    <main data-testid="page" style={{ overflowY: "auto" }} tabIndex={0} aria-label="글">
      <div style={{ position: "sticky" }}>
        <ScrollEdge data-testid="edge" />
      </div>
    </main>,
  );
  const page = screen.getByTestId("page");
  const edge = screen.getByTestId("edge");
  expect(edge).toHaveAttribute("aria-hidden", "true");
  expect(share(edge)).toBe("0");
  scroll(page, 12);
  expect(Number(share(edge))).toBeCloseTo(0.5);
  scroll(page, 300);
  expect(share(edge)).toBe("1");
  scroll(page, 0);
  expect(share(edge)).toBe("0");
  await expectAccessible();
  unmount();
  scroll(page, 300);
  expect(share(edge)).toBe("0");
});

it("goes at the end of the page when it is at the bottom, and can be told what scrolls", () => {
  const list = createRef<HTMLDivElement>() as RefObject<HTMLDivElement | null>;
  render(
    <>
      <div ref={list} data-testid="list" />
      <ScrollEdge data-testid="edge" side="bottom" scroller={list} />
    </>,
  );
  const edge = screen.getByTestId("edge");
  scroll(screen.getByTestId("list"), 0);
  expect(share(edge)).toBe("1");
  scroll(screen.getByTestId("list"), 600);
  expect(share(edge)).toBe("0");
});

it.each([
  ["start", "ltr", 280, 700],
  ["end", "ltr", 0, 420],
  ["start", "rtl", 0, 420],
] as const)("goes on under a sidebar at the %s in %s, and only from the bar that stands beside it", (side, dir, left, right) => {
  let space = "280px";
  const boxes: Record<string, [number, number]> = { page: [0, 700], bar: [left, right], other: [140, 560] };
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const [from, to] = boxes[this.id] ?? [0, 0];
    return new DOMRect(from, 0, to - from, 60);
  });
  render(
    <div id="page" data-sidebar={side} style={{ direction: dir }}>
      {["bar", "other"].map((id) => (
        <header key={id} id={id}>
          <ScrollEdge data-testid={id} />
        </header>
      ))}
    </div>,
  );
  const look = () => {
    document.getElementById("page")!.style.setProperty("--mulbit-sidebar-space", space);
    for (const each of looks) each()?.();
  };
  look();
  expect(screen.getByTestId("bar")).toHaveAttribute("data-beside", side);
  expect(screen.getByTestId("other")).not.toHaveAttribute("data-beside");
  // Closed, it leaves the whole page to the bar.
  [space, boxes.bar] = ["0px", [0, 700]];
  look();
  expect(screen.getByTestId("bar")).not.toHaveAttribute("data-beside");
  vi.restoreAllMocks();
});

interface Around {
  inner: string;
  overflow?: string;
  main?: [number, number];
  bar?: [number, number];
}
it.each<[string, Around, string | null]>([
  ["between two sidebars", { inner: "280px" }, "end start"],
  ["beside the outer one of two, when the other is closed", { inner: "0px", bar: [240, 1000] }, "start"],
  ["in what scrolls by itself beneath both of them", { inner: "280px", overflow: "auto" }, "end start"],
  ["in what scrolls by itself between them", { inner: "280px", overflow: "auto", main: [240, 720] }, null],
])("knows on which sides it goes on, %s", (_name, { inner, overflow = "visible", main = [0, 1000], bar = [240, 720] }, beside) => {
  const boxes: Record<string, [number, number]> = { outer: [0, 1000], inner: [0, 1000], main, bar };
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const [from, to] = boxes[this.id] ?? [0, 0];
    return new DOMRect(from, 0, to - from, 60);
  });
  const space = (width: string) => ({ "--mulbit-sidebar-space": width }) as CSSProperties;
  render(
    <div id="outer" data-sidebar="start" style={space("240px")}>
      <div id="inner" data-sidebar="end" style={space(inner)}>
        <div id="main" style={{ overflowX: overflow } as CSSProperties}>
          <header id="bar">
            <ScrollEdge data-testid="edge" />
          </header>
        </div>
      </div>
    </div>,
  );
  for (const each of looks) each()?.();
  if (beside) expect(screen.getByTestId("edge")).toHaveAttribute("data-beside", beside);
  else expect(screen.getByTestId("edge")).not.toHaveAttribute("data-beside");
  vi.restoreAllMocks();
});

it("dims over dark content, once it is known", async () => {
  render(
    <header>
      <ScrollEdge data-testid="edge" />
    </header>,
  );
  const edge = screen.getByTestId("edge");
  await vi.waitFor(() => expect(tell).toBeDefined());
  act(() => tell?.({ brightness: 0.4, known: true, pending: false }));
  expect(edge).toHaveAttribute("data-over-dark");
  act(() => tell?.({ brightness: 0.5, known: false, pending: true }));
  expect(edge).toHaveAttribute("data-over-dark");
  // It does not go back and forth over a ground in between.
  act(() => tell?.({ brightness: 0.46, known: true, pending: false }));
  expect(edge).toHaveAttribute("data-over-dark");
  act(() => tell?.({ brightness: 0.5, known: false, pending: false }));
  expect(edge).not.toHaveAttribute("data-over-dark");
  expect(edge).not.toHaveAttribute("data-over-bright");
  act(() => tell?.({ brightness: 0.46, known: true, pending: false }));
  expect(edge).toHaveAttribute("data-over-bright");
});

it("is a band of the page for who wants less transparency, and leaves the text on it as it is", async () => {
  render(
    <header data-mulbit-transparency="reduced">
      <ScrollEdge data-testid="edge" />
    </header>,
  );
  const edge = screen.getByTestId("edge");
  await vi.waitFor(() => expect(tell).toBeDefined());
  act(() => tell?.({ brightness: 0.1, known: true, pending: false }));
  expect(edge).toHaveAttribute("data-band-over-dark");
  expect(edge).not.toHaveAttribute("data-over-dark");
  act(() => tell?.({ brightness: 0.9, known: true, pending: false }));
  expect(edge).toHaveAttribute("data-band-over-bright");
  expect(edge).not.toHaveAttribute("data-band-over-dark");
});

it("goes by the body where that scrolls and the page itself does not", () => {
  const styles = (html: string, body: string) => {
    document.documentElement.style.overflowY = html;
    document.body.style.overflowY = body;
  };
  styles("hidden", "auto");
  const { unmount } = render(<ScrollEdge data-testid="edge" />);
  scroll(document.body, 100);
  expect(share(screen.getByTestId("edge"))).toBe("1");
  unmount();
  document.body.scrollTop = 0;
  // Alone, what the body says is meant for the page.
  styles("visible", "auto");
  render(<ScrollEdge data-testid="edge" />);
  scroll(document.body, 100);
  expect(share(screen.getByTestId("edge"))).toBe("0");
  styles("", "");
  document.body.scrollTop = 0;
});

it("passes on its ref, class name and style", () => {
  const ref = createRef<HTMLDivElement>();
  render(<ScrollEdge ref={ref} variant="hard" className="mine" style={{ insetInline: 8 }} />);
  expect(ref.current).toHaveClass("mine", "mulbit-scroll-edge__root--variant_hard", "mulbit-scroll-edge__root--side_top");
  expect(ref.current).toHaveStyle({ insetInline: "8px" });
});

it("is drawn on the server, and shows nothing until the page has been scrolled", () => {
  const html = renderToString(<ScrollEdge />);
  expect(html).toContain("mulbit-scroll-edge__root");
  expect(html).not.toContain("--mulbit-scrolled");
});

it("lies under a top bar unless it is told not to", () => {
  const edge = (container: HTMLElement) => container.querySelector(".mulbit-scroll-edge__root");
  const { container, rerender } = render(<TopNavigation.Root title="설정" />);
  expect(edge(container)).toHaveClass("mulbit-scroll-edge__root--variant_soft");
  rerender(<TopNavigation.Root title="설정" scrollEdge="hard" />);
  expect(edge(container)).toHaveClass("mulbit-scroll-edge__root--variant_hard");
  rerender(<TopNavigation.Root title="설정" scrollEdge={false} />);
  expect(edge(container)).toBeNull();
});

const tokens = new Map(
  readTokens(path.join(import.meta.dirname, "../../tokens"))
    .flatMap((file) => file.tokens)
    .map((token) => [token.id, token]),
);
const hex = (id: string, theme: "light" | "dark") =>
  /^#(..)(..)(..)(..)?$/.exec(tokens.get(id)!.resolved[theme]!)!.slice(1).map((part = "ff") => Number.parseInt(part, 16) / 255);
const luminance = (rgb: number[]) =>
  rgb.reduce((sum, channel, i) => sum + (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4) * [0.2126, 0.7152, 0.0722][i]!, 0);
const ratio = (a: number[], b: number[]) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (high + 0.05) / (low + 0.05);
};
/** How much lies over the page in the middle of a bar that is 60px high, under its title. */
const underTitle = (steps: typeof FOG | typeof DIM) => {
  const at = 36 + 30;
  const next = steps.findIndex(([place]) => place > at);
  const [before, after] = [steps[next - 1] ?? steps.at(-1)!, steps[next] ?? steps.at(-1)!];
  return (before[1] + ((after[1] - before[1]) * (at - before[0])) / (after[0] - before[0] || 1)) / 100;
};
const mix = (top: number[], share: number, below: number) => top.slice(0, 3).map((channel) => channel * share + below * (1 - share));

it("light: a title over any picture can be read before the page has scrolled, in black or in white", () => {
  expect(ratio([1, 1, 1], [0.49, 0.49, 0.49])).toBeGreaterThanOrEqual(4);
  expect(ratio(hex("color.fg.neutral", "light").slice(0, 3), [0.45, 0.45, 0.45])).toBeGreaterThanOrEqual(3.5);
});

it("dark: a title over a bright picture can be read before the page has scrolled", () => {
  const least = Number(tokens.get("material.dissolve.over-bright")!.resolved.dark);
  for (const ground of [0.45, 0.7, 1]) expect(ratio([1, 1, 1], mix(hex("color.bg.layer-default", "dark"), underTitle(FOG) * least, ground))).toBeGreaterThanOrEqual(4.5);
});

it.each(["light", "dark"] as const)("%s: a title without glass can be read on it", (theme) => {
  const page = hex("color.bg.layer-default", theme);
  // Under a light bar what is darker than this is dimmed and carries a white title.
  const grounds = theme === "light" ? [0.45, 0.5, 1] : [0, 0.5, 1];
  for (const ground of grounds) expect(ratio(hex("color.fg.neutral", theme).slice(0, 3), mix(page, underTitle(FOG), ground))).toBeGreaterThanOrEqual(4.5);
  const [, , , dim] = hex("material.dissolve.dim", "light");
  for (const ground of [0, 0.29, 0.49]) expect(ratio([1, 1, 1], mix([0, 0, 0], dim! * underTitle(DIM), ground))).toBeGreaterThanOrEqual(4.5);
});
