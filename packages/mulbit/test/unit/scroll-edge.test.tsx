import path from "node:path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef, type CSSProperties, type RefObject, useState } from "react";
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
/** The same for each element that is asked about. */
const asked = new Map<Element, NonNullable<typeof tell>>();
vi.mock("../../src/glass/ground.ts", async (original) => ({
  ...(await original<object>()),
  watchGround: (node: Element, listener: NonNullable<typeof tell>) => {
    tell = listener;
    asked.set(node, listener);
    return () => {
      if (tell === listener) tell = undefined;
      if (asked.get(node) === listener) asked.delete(node);
    };
  },
}));
beforeEach(() => {
  tell = undefined;
  asked.clear();
});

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

it("follows what scrolls when another box takes its place, or when it comes later", () => {
  const list = createRef<HTMLDivElement>() as RefObject<HTMLDivElement | null>;
  let come = (_name: string) => {};
  /** Draws itself anew without the bar beside it. */
  function Screen() {
    const [name, setName] = useState("");
    come = setName;
    return name ? <div key={name} ref={list} data-testid={name} /> : null;
  }
  render(
    <>
      <Screen />
      <ScrollEdge data-testid="edge" side="bottom" scroller={list} />
    </>,
  );
  const edge = screen.getByTestId("edge");
  expect(share(edge)).toBe("0");
  for (const name of ["first", "second"]) {
    act(() => come(name));
    act(() => scroll(screen.getByTestId(name), 200));
    expect(share(edge)).toBe("1");
    act(() => scroll(screen.getByTestId(name), 600));
    expect(share(edge)).toBe("0");
  }
});

it("sees another box at once when the bar is drawn with it", () => {
  const list = createRef<HTMLDivElement>() as RefObject<HTMLDivElement | null>;
  const heights = vi.spyOn(Element.prototype, "scrollHeight", "get").mockImplementation(function (this: Element) {
    return this.id === "long" ? 1000 : 0;
  });
  const Page = ({ id }: { id: string }) => (
    <>
      <div key={id} id={id} ref={list} />
      <ScrollEdge data-testid="edge" side="bottom" scroller={list} />
    </>
  );
  const { rerender } = render(<Page id="short" />);
  expect(share(screen.getByTestId("edge"))).toBe("0");
  rerender(<Page id="long" />);
  expect(share(screen.getByTestId("edge"))).toBe("1");
  heights.mockRestore();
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

it("goes by what is behind the title, and by the whole bar only for the shade of a page that has scrolled", async () => {
  const at = (brightness: number) => ({ brightness, known: true, pending: false });
  const { container, rerender } = render(<TopNavigation.Root title="밤바다 여관" subtitle="방 두 개" />);
  const edge = container.querySelector(".mulbit-scroll-edge__root") as HTMLElement;
  const bar = screen.getByRole("banner");
  const heading = screen.getByRole("heading").parentElement!;
  await vi.waitFor(() => expect(asked.has(heading)).toBe(true));
  // One look will do as long as the title lies over something bright.
  act(() => asked.get(heading)!(at(0.9)));
  expect(edge).toHaveAttribute("data-over-bright");
  expect([...asked.keys()]).toEqual([heading]);
  // Dark in the middle of something bright: at rest the title is all that counts.
  act(() => asked.get(heading)!(at(0.1)));
  act(() => asked.get(bar)!(at(0.8)));
  expect(edge).toHaveAttribute("data-over-dark");
  // A shade from side to side would make the bright page beside it grey.
  const page = document.documentElement;
  page.scrollTop = 100;
  fireEvent.scroll(document);
  act(() => asked.get(heading)!(at(0.1)));
  expect(edge).toHaveAttribute("data-over-bright");
  act(() => asked.get(bar)!(at(0.2)));
  expect(edge).toHaveAttribute("data-over-dark");
  act(() => asked.get(heading)!(at(0.9)));
  expect(edge).toHaveAttribute("data-over-bright");
  expect([...asked.keys()]).toEqual([heading]);
  // Where the box may be much wider, only the words count. Without words it is the bar again.
  for (const next of [<TopNavigation.Root key="wide" title="밤바다 여관"><input aria-label="찾기" /></TopNavigation.Root>, <TopNavigation.Root key="start" title="밤바다 여관" align="start" />]) {
    rerender(next);
    await vi.waitFor(() => expect([...asked.keys()]).toEqual([screen.getByText("밤바다 여관")]));
    expect(screen.getByText("밤바다 여관")).not.toBe(screen.getByRole("heading"));
  }
  rerender(<TopNavigation.Root />);
  await vi.waitFor(() => expect([...asked.keys()]).toEqual([screen.getByRole("banner")]));
  page.scrollTop = 0;
});

it("keeps the edge of a page that has scrolled until it knows what is behind the whole bar", async () => {
  const at = (brightness: number, known = true) => ({ brightness, known, pending: false });
  const { container } = render(<TopNavigation.Root title="밤바다 여관" />);
  const edge = container.querySelector(".mulbit-scroll-edge__root") as HTMLElement;
  const bar = screen.getByRole("banner");
  const heading = screen.getByRole("heading").parentElement!;
  await vi.waitFor(() => expect(asked.has(heading)).toBe(true));
  const page = document.documentElement;
  page.scrollTop = 100;
  fireEvent.scroll(document);
  const is = (ground: string) => ["dark", "bright"].map((each) => expect(edge.hasAttribute(`data-over-${each}`), each).toBe(each === ground));
  for (const [behind, ground] of [[at(0.9), "bright"], [at(0.1), "dark"], [at(0.5, false), "dark"]] as const) {
    act(() => asked.get(heading)!(at(0.9)));
    is("bright");
    // A dark card comes under the title. Told twice before there is an answer for the bar, on a busy machine.
    for (let i = 0; i < 2; i++) {
      act(() => asked.get(heading)!(at(0.1)));
      is("bright");
    }
    act(() => asked.get(bar)!(behind));
    is(ground);
  }
  page.scrollTop = 0;
});

it("keeps what it knows while a title comes into the bar", async () => {
  const dark = { brightness: 0.1, known: true, pending: false };
  const { container, rerender } = render(<TopNavigation.Root />);
  const edge = container.querySelector(".mulbit-scroll-edge__root") as HTMLElement;
  const bar = screen.getByRole("banner");
  await vi.waitFor(() => expect(asked.has(bar)).toBe(true));
  act(() => asked.get(bar)!(dark));
  expect(edge).toHaveAttribute("data-over-dark");
  const lost = vi.fn();
  const changes = new MutationObserver(lost);
  changes.observe(edge, { attributeFilter: ["data-over-dark"], attributeOldValue: true });
  rerender(<TopNavigation.Root title="밤바다 여관" />);
  await vi.waitFor(() => expect(asked.has(screen.getByRole("heading").parentElement!)).toBe(true));
  expect(edge).toHaveAttribute("data-over-dark");
  expect(lost).not.toHaveBeenCalled();
  changes.disconnect();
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
