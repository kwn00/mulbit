import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GlassGroup, GlassGroupItem } from "../../src/components/glass-group/index.ts";
import { type Area, type Cluster, createField, type Drop, pathOf, type Sample, sampleField, traceField, writeFieldMap } from "../../src/glass/field.ts";
import { writeMap } from "../../src/glass/optics.ts";
import { VEILED } from "../../src/utils/opener.ts";
import { expectAccessible } from "./a11y.ts";

const pill = (x: number, y: number, width: number, height: number): Drop => ({ x, y, width, height, corners: [999, 999, 999, 999], bezel: 10 });
const alone = (...drops: Drop[]): Cluster[] => drops.map((drop) => ({ drops: [drop], whole: 1 }));
const AREA: Area = { x: -10, y: -10, width: 220, height: 80 };
const at = (clusters: Cluster[], spacing: number, x: number, y: number) => {
  const out: Sample = [0, 0, 0, 1];
  sampleField(createField(clusters, spacing), x, y, out);
  return out;
};
const pieces = (clusters: Cluster[], spacing: number, cell = 2) => traceField(createField(clusters, spacing), AREA, cell).length;
const boxOf = (outline: ReturnType<typeof traceField>) => {
  const xs = outline.flat().map(([x]) => x);
  const ys = outline.flat().map(([, y]) => y);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map((value) => Math.round(value * 10) / 10);
};

describe("the field", () => {
  it("measures to the edge of a drop, below zero inside, and points out of it", () => {
    const drops = alone(pill(0, 0, 100, 40));
    expect(at(drops, 8, 50, 5).slice(0, 3)).toEqual([-5, 0, -1]);
    expect(at(drops, 8, 50, 50).slice(0, 3)).toEqual([10, 0, 1]);
    const [distance, nx, ny] = at(drops, 8, 110, 20);
    expect([distance, nx, ny]).toEqual([10, 1, 0]);
  });

  it.each([
    [2, 1],
    [7.5, 1],
    [8.5, 2],
    [20, 2],
  ])("with a gap of %s px and a spacing of 8 there is glass in %s piece(s)", (gap, count) => {
    expect(pieces(alone(pill(0, 0, 40, 40), pill(40 + gap, 0, 80, 40)), 8)).toBe(count);
    expect(pieces(alone(pill(0, 0, 40, 40), pill(40 + gap, 0, 80, 40)), 8, 4)).toBe(count);
  });

  it("leaves drops alone that are well apart, and never swells where one lies on another", () => {
    const lone = boxOf(traceField(createField(alone(pill(0, 0, 40, 40)), 8), AREA, 2));
    expect(lone).toEqual([10, 10, 50, 50]);
    expect(at(alone(pill(0, 0, 40, 40), pill(52, 0, 40, 40)), 8, 40, 20)[0]).toBeCloseTo(0, 5);
    const doubled = alone(pill(0, 0, 100, 40), pill(0, 0, 100, 40), pill(30, 0, 40, 40));
    expect(boxOf(traceField(createField(doubled, 20), AREA, 2))).toEqual([10, 10, 110, 50]);
  });

  it("makes one piece of a whole cluster, however far its drops lie apart, and lets go of it by and by", () => {
    const drops = [pill(0, 0, 40, 40), pill(150, 0, 40, 40)];
    const outline = traceField(createField([{ drops, whole: 1 }], 8), AREA, 2);
    expect(outline).toHaveLength(1);
    expect(boxOf(outline)).toEqual([10, 10, 200, 50]);
    expect(at([{ drops, whole: 1 }], 8, 95, 1)[0]).toBeCloseTo(-1, 5);
    // There is a waist on the way.
    expect(at([{ drops, whole: 0.8 }], 8, 95, 1)[0]).toBeGreaterThan(0);
    expect(at([{ drops, whole: 0.8 }], 8, 95, 20)[0]).toBeLessThan(0);
    expect(pieces([{ drops, whole: 0 }], 8)).toBe(2);
  });

  it("bends as the lens of a single pane does", () => {
    const [columns, rows] = [200, 80];
    const one = new Uint8ClampedArray(columns * rows * 4);
    const other = new Uint8ClampedArray(columns * rows * 4);
    writeMap(one, columns, rows, 100, 40, [20, 20, 20, 20], 10);
    writeFieldMap(other, columns, rows, { x: 0, y: 0, width: 100, height: 40 }, createField(alone(pill(0, 0, 100, 40)), 8));
    let most = 0;
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const x = Math.max(0, 20 - (column + 0.5) / 2, (column + 0.5) / 2 - 80);
        // Outside of the glass nothing is seen of the map.
        if (Math.hypot(x, (row + 0.5) / 2 - 20) > 19.5) continue;
        for (let i = 0; i < 3; i++) most = Math.max(most, Math.abs(one[(row * columns + column) * 4 + i]! - other[(row * columns + column) * 4 + i]!));
      }
    }
    expect(most).toBeLessThanOrEqual(2);
  });

  it("can draw a drop until it is gone", () => {
    for (let size = 3; size > 0.001; size *= 0.9) {
      for (const cell of [2, 4]) expect(pathOf(traceField(createField(alone(pill(30 - size / 2, 30 - size / 2, size, size)), 8), AREA, cell))).toMatch(/^(M[\d. ]+(Q[\d. ]+)+Z)?$/);
    }
  });

  it("writes the outline as a closed path, in any size", () => {
    const outline = traceField(createField(alone(pill(0, 0, 40, 40)), 8), AREA, 4);
    expect(pathOf(outline)).toMatch(/^M[\d. ]+(Q[\d. ]+)+Z$/);
    expect(pathOf([])).toBe("");
  });
});

function Dial({ spacing, onAdd }: { spacing?: number; onAdd?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <GlassGroup spacing={spacing} role="group" aria-label="만들기" data-testid="group" style={{ width: "60px", height: "200px" }}>
      {open && (
        <GlassGroupItem id="photo" render={<button type="button" onClick={onAdd} />} style={{ left: "0px", top: "80px", width: "40px", height: "40px" }}>
          사진
        </GlassGroupItem>
      )}
      <GlassGroupItem render={<button type="button" aria-expanded={open} onClick={() => setOpen(!open)} />} style={{ left: "0px", top: "130px", width: "40px", height: "40px" }}>
        새로 만들기
      </GlassGroupItem>
    </GlassGroup>
  );
}

describe("a group without a layout", () => {
  it("is plain panes of glass from the server", () => {
    const html = renderToString(<Dial />);
    expect(html).toContain("mulbit-glass--material_regular");
    expect(html).not.toContain("data-flowing");
    const holder = document.createElement("div");
    holder.innerHTML = html;
    expect(holder.querySelector("[aria-hidden]")).toBeEmptyDOMElement();
    expect(holder.querySelectorAll("button.mulbit-glass")).toHaveLength(1);
  });

  it("passes everything on, and its items are what they are drawn as", async () => {
    const group = { current: null as HTMLDivElement | null };
    const item = { current: null as HTMLDivElement | null };
    const press = vi.fn();
    render(
      <GlassGroup ref={group} className="mine" id="bar" material="thick" elevation="bar">
        <GlassGroupItem ref={item} className="own" shape="rounded" render={<button type="button" onClick={press} />}>
          저장
        </GlassGroupItem>
      </GlassGroup>,
    );
    expect(group.current).toHaveClass("mulbit-glass-group__root", "mine");
    expect(group.current).toHaveAttribute("id", "bar");
    expect(group.current).not.toHaveAttribute("material");
    const button = screen.getByRole("button", { name: "저장" });
    expect(item.current).toBe(button);
    expect(button).toHaveClass("mulbit-glass", "mulbit-glass--material_thick", "mulbit-glass--elevation_bar", "mulbit-glass-group__item--shape_rounded", "own");
    await userEvent.click(button);
    expect(press).toHaveBeenCalledOnce();
    await expectAccessible();
  });

  it("tells the developer about an item without a group", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<GlassGroupItem>홀로</GlassGroupItem>);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("GlassGroupItem"));
    expect(screen.getByText("홀로")).toHaveClass("mulbit-glass");
  });
});

describe("a group on a screen", () => {
  let calm = false;
  beforeEach(() => {
    calm = false;
    vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance", "setTimeout", "clearTimeout"] });
    const px = (value: string) => Number.parseFloat(value) || 0;
    // Each item lies where its style says, in a group at the corner of the page.
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const [x, y] = this.style.transform.match(/-?\d+/g)?.map(Number) ?? [0, 0];
      return new DOMRect(px(this.style.left) + x!, px(this.style.top) + y!, px(this.style.width), px(this.style.height));
    });
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (this: HTMLElement) {
      return px(this.style.width);
    });
    vi.spyOn(HTMLElement.prototype, "getClientRects").mockImplementation(() => [{}] as unknown as DOMRectList);
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: calm && query.includes("reduced-motion"), media: query, addEventListener() {}, removeEventListener() {} }));
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        private readonly tell: (records: unknown[]) => void;
        constructor(tell: (records: unknown[]) => void) {
          this.tell = tell;
        }
        observe() {
          this.tell([{ isIntersecting: true }]);
        }
        unobserve() {}
        disconnect() {}
      },
    );
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
  const group = () => screen.getByTestId("group");
  const panes = () => document.querySelectorAll(".mulbit-glass-group__pane");
  const outline = () => document.querySelector<HTMLElement>(".mulbit-glass-group__sheet")!.style.getPropertyValue("--mulbit-glass-group-outline");
  const count = () => outline().split("M").length - 1;
  const ghosts = () => document.querySelectorAll(".mulbit-glass-group__ghosts > *");
  const later = async (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
  const click = async (name: string) => {
    await act(async () => void fireEvent.click(screen.getByRole("button", { name })));
  };

  it("has one pane for all of its items, which nobody hears of", async () => {
    render(
      <StrictMode>
        <Dial />
      </StrictMode>,
    );
    await later(0);
    expect(group()).toHaveAttribute("data-flowing");
    expect(panes()).toHaveLength(1);
    expect(panes()[0]!.closest("[aria-hidden]")).not.toBeNull();
    expect(count()).toBe(1);
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("lets an item grow out of the one beside it, and leaves nothing on it afterwards", async () => {
    render(<Dial />);
    await later(0);
    await click("새로 만들기");
    const photo = screen.getByRole("button", { name: "사진" });
    // It starts in the other one: all the glass is still one drop.
    expect(photo).toHaveAttribute("data-moving");
    expect(photo.style.translate).toMatch(/^0(\.00)?px \d/);
    expect(photo.style.filter).toContain("blur");
    expect(count()).toBe(1);
    await later(150);
    const [, y] = photo.style.translate.split(" ").map(Number.parseFloat);
    expect(y).toBeGreaterThan(0);
    expect(y).toBeLessThan(50);
    await later(1500);
    expect(photo).not.toHaveAttribute("data-moving");
    expect(photo.style.translate + photo.style.scale + photo.style.filter + photo.style.opacity).toBe("");
    expect(count()).toBe(2);
    expect(panes()).toHaveLength(1);
  });

  it("melts an item that goes back into its neighbour, as a copy that cannot be reached", async () => {
    render(<Dial />);
    await later(0);
    await click("새로 만들기");
    await later(1500);
    await click("새로 만들기");
    expect(screen.queryByRole("button", { name: "사진" })).not.toBeInTheDocument();
    expect(ghosts()).toHaveLength(1);
    expect(ghosts()[0]).not.toHaveAttribute("id");
    expect(ghosts()[0]!.closest("[inert]")).not.toBeNull();
    await later(1500);
    expect(ghosts()).toHaveLength(0);
    expect(count()).toBe(1);
  });

  it("turns round half way when an item comes back before it has gone", async () => {
    render(<Dial />);
    await later(0);
    await click("새로 만들기");
    await later(1500);
    await click("새로 만들기");
    await later(120);
    const away = Number.parseFloat((ghosts()[0] as HTMLElement).style.translate.split(" ")[1]!);
    await click("새로 만들기");
    expect(ghosts()).toHaveLength(0);
    expect(Number.parseFloat(screen.getByRole("button", { name: "사진" }).style.translate.split(" ")[1]!)).toBeCloseTo(away, 0);
    await later(1500);
    expect(count()).toBe(2);
  });

  it("keeps the glass where one item takes the place of another, and lets what is in it change softly", async () => {
    const place = { left: "0px", top: "0px", width: "40px", height: "40px" };
    const bar = (name: string) => (
      <GlassGroup data-testid="group" style={{ width: "300px", height: "40px" }}>
        <GlassGroupItem key={name} style={place}>
          {name}
        </GlassGroupItem>
        <GlassGroupItem style={{ ...place, left: "50px" }} />
      </GlassGroup>
    );
    const { rerender } = render(bar("찜"));
    await later(0);
    const rest = outline();
    rerender(bar("지우기"));
    await later(60);
    const next = group().querySelector<HTMLElement>(":scope > .mulbit-glass-group__item")!;
    expect(next).toHaveTextContent("지우기");
    expect(Number(next.style.opacity)).toBeLessThan(0.6);
    expect(ghosts()).toHaveLength(1);
    expect(ghosts()[0]).toHaveTextContent("찜");
    // It does not go off into the other one.
    expect((ghosts()[0] as HTMLElement).style.translate).toMatch(/^0(\.0+)?px( 0(\.0+)?px)?$/);
    await later(1500);
    expect(ghosts()).toHaveLength(0);
    expect(next.style.opacity).toBe("");
    expect(outline()).toBe(rest);
  });

  it("does not move for readers who want no motion", async () => {
    calm = true;
    render(<Dial />);
    await later(0);
    await click("새로 만들기");
    const photo = screen.getByRole("button", { name: "사진" });
    expect(photo).not.toHaveAttribute("data-moving");
    expect(photo.style.translate).toBe("");
    await later(300);
    expect(count()).toBe(2);
    await click("새로 만들기");
    await later(300);
    expect(ghosts()).toHaveLength(0);
    expect(count()).toBe(1);
  });

  it("joins what is close, and what belongs together", async () => {
    const item = (left: number) => ({ left: `${left}px`, top: "0px", width: "40px", height: "40px" });
    const bar = (spacing: number, union?: string) => (
      <GlassGroup spacing={spacing} data-testid="group" style={{ width: "300px", height: "40px" }}>
        <GlassGroupItem style={item(0)} union={union} />
        <GlassGroupItem style={item(52)} union={union} />
      </GlassGroup>
    );
    const { rerender } = render(bar(8));
    await later(0);
    expect(count()).toBe(2);
    rerender(bar(16));
    await later(300);
    expect(count()).toBe(1);
    rerender(bar(8));
    await later(300);
    expect(count()).toBe(2);
    rerender(bar(8, "bar"));
    await later(1500);
    expect(count()).toBe(1);
    rerender(bar(8));
    await later(1500);
    expect(count()).toBe(2);
  });

  it("stays under an item that is dragged", async () => {
    const drops = (x: number) => (
      <GlassGroup data-testid="group" style={{ width: "300px", height: "40px" }}>
        <GlassGroupItem data-testid="drag" style={{ left: "0px", top: "0px", width: "40px", height: "40px", transform: `translate(${x}px, 0px)` }} />
        <GlassGroupItem style={{ left: "100px", top: "0px", width: "40px", height: "40px" }} />
      </GlassGroup>
    );
    const { rerender } = render(drops(0));
    await later(0);
    for (const x of [5, 15, 25, 35, 45, 57]) {
      rerender(drops(x));
      await later(16);
    }
    expect(screen.getByTestId("drag").style.translate).toBe("");
    expect(count()).toBe(1);
  });

  it("lets an item out of a union that has just begun to go into a larger one", async () => {
    const drops = (unions: Record<string, string | undefined>) => (
      <GlassGroup data-testid="group" style={{ width: "400px", height: "40px" }}>
        {Object.entries(unions).map(([left, union]) => (
          <GlassGroupItem key={left} union={union} style={{ left, top: "0px", width: "40px", height: "40px" }} />
        ))}
      </GlassGroup>
    );
    const { rerender } = render(drops({ "0px": undefined, "100px": "a", "300px": "a" }));
    await later(0);
    expect(count()).toBe(2);
    rerender(drops({ "0px": "a", "100px": "a", "300px": "a" }));
    await later(80);
    rerender(drops({ "0px": "a", "100px": "a", "300px": undefined }));
    await later(2500);
    expect(count()).toBe(2);
  });

  it("lets go of the glass of an item while what it has opened lies in its place", async () => {
    render(<Dial />);
    await click("새로 만들기");
    await later(1500);
    const pieces = count();
    const say = (detail: boolean) => act(() => void screen.getByRole("button", { name: "사진" }).dispatchEvent(new CustomEvent(VEILED, { bubbles: true, detail })));
    say(true);
    expect(count()).toBe(pieces - 1);
    say(false);
    expect(count()).toBe(pieces);
  });

  it("scrolls along with what is in it, and with the group itself", async () => {
    const box = { left: "100px", top: "0px", width: "40px", height: "40px" };
    render(
      <GlassGroup data-testid="group" style={{ width: "300px", height: "40px" }}>
        <div data-testid="row">
          <GlassGroupItem data-testid="item" style={box} />
        </div>
      </GlassGroup>,
    );
    await later(0);
    const sheet = () => Number.parseFloat(document.querySelector<HTMLElement>(".mulbit-glass-group__sheet")!.style.left);
    const before = sheet();
    // What is in it scrolls: the item is somewhere else, and its glass is there at once.
    screen.getByTestId("item").style.left = "40px";
    fireEvent.scroll(screen.getByTestId("row"));
    await later(16);
    expect(sheet()).toBe(before - 60);
    expect(screen.getByTestId("item").style.translate).toBe("");
    // The group scrolls: the glass goes with it by itself, and stays where it is in the group when it is measured again.
    group().scrollLeft = 30;
    screen.getByTestId("item").style.left = "10px";
    fireEvent.scroll(group());
    fireEvent.scroll(screen.getByTestId("row"));
    await later(300);
    expect(sheet()).toBe(before - 60);
  });

  it("swells under a press, and only the glass that is pressed", async () => {
    render(<Dial />);
    await later(0);
    const button = screen.getByRole("button", { name: "새로 만들기" });
    const before = outline();
    fireEvent.pointerDown(button, { button: 0, isPrimary: true, pointerId: 1, pointerType: "touch", clientX: 20, clientY: 150 });
    await later(120);
    expect(Number.parseFloat(button.style.scale)).toBeGreaterThan(1);
    expect(outline()).not.toBe(before);
    expect(document.querySelector(".mulbit-glass-group__light")).toHaveAttribute("data-lit");
    fireEvent.pointerUp(document, { pointerId: 1 });
    await later(2500);
    expect(button.style.scale).toBe("");
    expect(outline()).toBe(before);
    expect(document.querySelector(".mulbit-glass-group__light")).not.toHaveAttribute("data-lit");
  });

  it("lets go when the release is never heard of, and takes the next press", async () => {
    render(<Dial />);
    await later(0);
    const button = screen.getByRole("button", { name: "새로 만들기" });
    const swollen = () => Number.parseFloat(button.style.scale) > 1.01;
    const down = (pointerId: number) => fireEvent.pointerDown(button, { button: 0, isPrimary: true, pointerId, pointerType: "mouse", clientX: 20, clientY: 150 });
    // The key that has opened another window is let go in that one.
    fireEvent.keyDown(button, { key: "Enter" });
    await later(150);
    expect(swollen()).toBe(true);
    fireEvent.blur(window);
    await later(2500);
    expect(button.style.scale).toBe("");
    // A mouse that was let go where the page could not see it.
    down(1);
    await later(150);
    expect(swollen()).toBe(true);
    fireEvent.pointerMove(document, { pointerId: 1, pointerType: "mouse", buttons: 0 });
    await later(2500);
    expect(button.style.scale).toBe("");
    // And one that is pressed anew before that was known.
    down(1);
    await later(150);
    down(1);
    await later(150);
    fireEvent.pointerUp(document, { pointerId: 1 });
    await later(2500);
    expect(button.style.scale).toBe("");
  });

  it("keeps the light of a second tap when the first one ends late", async () => {
    render(<Dial />);
    await later(0);
    const button = screen.getByRole("button", { name: "새로 만들기" });
    const down = () => fireEvent.pointerDown(button, { button: 0, isPrimary: true, pointerId: 1, pointerType: "touch", clientX: 20, clientY: 150 });
    down();
    await later(20);
    fireEvent.pointerUp(document, { pointerId: 1 });
    await later(20);
    down();
    await later(1500);
    expect(document.querySelector(".mulbit-glass-group__light")).toHaveAttribute("data-lit");
    fireEvent.pointerUp(document, { pointerId: 1 });
    await later(2500);
    expect(document.querySelector(".mulbit-glass-group__light")).not.toHaveAttribute("data-lit");
  });

  it("gives an item back what the page has written on it", async () => {
    const bar = (more: boolean) => (
      <GlassGroup data-testid="group" style={{ width: "300px", height: "40px" }}>
        <GlassGroupItem style={{ left: "0px", top: "0px", width: "40px", height: "40px" }} />
        {more && <GlassGroupItem data-testid="more" style={{ left: "50px", top: "0px", width: "40px", height: "40px", opacity: 0.5 }} />}
      </GlassGroup>
    );
    const { rerender } = render(bar(false));
    await later(0);
    rerender(bar(true));
    await later(100);
    expect(Number(screen.getByTestId("more").style.opacity)).toBeLessThan(0.5);
    await later(1500);
    expect(screen.getByTestId("more").style.opacity).toBe("0.5");
  });

  it("hands the focus of an item that goes to the nearest one that is left, unless the page has put it somewhere", async () => {
    const place = (left: number) => ({ left: `${left}px`, top: "0px", width: "40px", height: "40px" });
    function Bar({ also }: { also?: () => void }) {
      const [items, setItems] = useState(["가", "나", "다", "라"]);
      return (
        <GlassGroup>
          {items.map((name) => (
            <GlassGroupItem
              key={name}
              style={place(["가", "나", "다", "라"].indexOf(name) * 50)}
              render={<button type="button" disabled={name === "나"} onClick={() => (setItems(items.filter((each) => each !== name)), also?.())} />}
            >
              {name}
            </GlassGroupItem>
          ))}
          <GlassGroupItem style={place(155)}>읽기만 하는 것</GlassGroupItem>
        </GlassGroup>
      );
    }
    const first = render(<Bar />);
    const press = async (name: string) => {
      const button = screen.getByRole("button", { name });
      act(() => button.focus());
      await act(async () => void fireEvent.click(button));
    };
    await press("다");
    expect(screen.queryByRole("button", { name: "다" })).toBeNull();
    // The one that cannot be used and the one without a button are as near.
    expect(screen.getByRole("button", { name: "라" })).toHaveFocus();
    first.unmount();

    render(<Bar also={() => screen.getByRole("button", { name: "가" }).focus()} />);
    await press("라");
    expect(screen.getByRole("button", { name: "가" })).toHaveFocus();
  });

  it("goes without a trace", async () => {
    const { unmount } = render(<Dial />);
    await later(0);
    unmount();
    await later(100);
    expect(document.body.querySelectorAll("[class*=glass-group]")).toHaveLength(0);
  });
});
