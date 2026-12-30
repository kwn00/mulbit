import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { attachPopOut, type PopOutOptions } from "../../src/utils/pop-out.ts";
import { restsAt } from "../../src/glass/at-rest.ts";
import { VEILED } from "../../src/utils/opener.ts";
import { over, useAnchor } from "../../src/utils/use-pop-out.ts";

interface Played {
  node: Element;
  frames: Keyframe[];
  pseudo: string | undefined;
  duration: number;
  cancel: ReturnType<typeof vi.fn>;
  finish: () => void;
}
let played: Played[];
const boxes = new Map<Element, { left: number; top: number; width: number; height: number }>();

/** A popup in its positioner and the button that opened it, at places jsdom would not give them. */
function scene({ button, popup, glass = true }: Record<"button" | "popup", [number, number, number, number]> & { glass?: boolean }) {
  document.body.innerHTML = `<button aria-controls="menu" data-popup-open class="${glass ? "mulbit-glass" : ""}" style="border-top-left-radius: 9999px"></button>
    <div data-side="bottom"><div id="menu" data-open data-starting-style style="border-top-left-radius: 32px; width: ${popup[2]}px; height: ${popup[3]}px; --mulbit-duration-morph: 400ms; --mulbit-duration-exit: .2s"><div></div></div></div>`;
  const opener = document.querySelector("button")!;
  const host = document.querySelector<HTMLElement>("[data-side]")!;
  const pane = document.querySelector<HTMLElement>("#menu")!;
  const place = (node: Element, [left, top, width, height]: [number, number, number, number]) => boxes.set(node, { left, top, width, height });
  place(opener, button);
  place(host, popup);
  place(pane, popup);
  Object.defineProperty(pane, "offsetParent", { value: host });
  return { opener, host, pane, content: pane.firstElementChild! };
}
const settled = () => new Promise((done) => setTimeout(done, 0));
const attach = async (pane: HTMLElement, options?: PopOutOptions) => {
  const off = attachPopOut(pane, options);
  await new Promise((done) => requestAnimationFrame(done));
  pane.removeAttribute("data-starting-style");
  return off;
};
const close = async (pane: HTMLElement) => {
  pane.setAttribute("data-ending-style", "");
  await settled();
};
/** What the box of the pane goes from and to. */
const way = (node: Element) => played.filter((each) => each.node === node && "left" in each.frames[0]!).at(-1)?.frames;
const fades = (node: Element) => played.filter((each) => each.node === node && "opacity" in each.frames[0]!).at(-1);

beforeEach(() => {
  played = [];
  boxes.clear();
  Element.prototype.animate = function (this: Element, frames, options) {
    let finish = () => {};
    const finished = new Promise<void>((done) => (finish = done));
    const cancel = vi.fn();
    played.push({ node: this, frames: frames as Keyframe[], pseudo: (options as KeyframeAnimationOptions).pseudoElement ?? undefined, duration: Number((options as KeyframeAnimationOptions).duration), cancel, finish });
    return { finished, cancel } as unknown as Animation;
  };
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const { left, top, width, height } = boxes.get(this) ?? { left: 0, top: 0, width: 0, height: 0 };
    return new DOMRect(left, top, width, height);
  });
  vi.stubGlobal("DOMRect", function (this: object, left: number, top: number, width: number, height: number) {
    Object.assign(this, { left, top, width, height });
  });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  delete (Element.prototype as Partial<Element>).animate;
  document.body.innerHTML = "";
});

it("grows out of what opened it and goes back into it", async () => {
  const { opener, host, pane } = scene({ button: [100, 20, 44, 44], popup: [100, 20, 250, 180] });
  const off = await attach(pane);
  expect(way(pane)?.[0]).toMatchObject({ left: "0.00px", top: "0.00px", width: "44.00px", height: "44.00px" });
  expect(way(pane)?.[1]).toMatchObject({ width: "250.00px", height: "180.00px" });
  // The positioner keeps the size the popup is placed by.
  expect(host.style.width).toBe("250px");
  expect(pane).toHaveAttribute("data-popping", "blurred");
  // The button has turned into the menu that lies over it.
  expect(fades(opener)?.frames.at(-1)).toEqual({ opacity: "0" });

  played.find((each) => each.node === pane)!.finish();
  await settled();
  expect(pane).not.toHaveAttribute("data-popping");
  expect(host.style.width).toBe("");

  await close(pane);
  expect(way(pane)?.[1]).toMatchObject({ left: "0.00px", width: "44.00px", height: "44.00px" });
  expect(fades(opener)?.frames.at(-1)).toEqual({ opacity: "1" });
  off();
  expect(fades(opener)?.cancel).toHaveBeenCalled();
});

it("comes out of the whole bar when it covers that, and leaves a card with the button in it alone", async () => {
  // A bar, one that goes on beside the menu, and a card.
  for (const [box, takes] of [[[56, 20, 88, 44], true], [[20, 20, 130, 44], false], [[60, 0, 90, 120], false]] as const) {
    const { opener, pane } = scene({ button: [100, 20, 44, 44], popup: [40, 0, 250, 180], glass: false });
    const bar = document.createElement("div");
    bar.className = "mulbit-glass";
    opener.replaceWith(bar);
    bar.append(opener);
    boxes.set(bar, { left: box[0], top: box[1], width: box[2], height: box[3] });
    const off = await attach(pane);
    expect(fades(takes ? bar : opener)?.frames.at(-1)).toEqual({ opacity: "0" });
    expect(fades(takes ? opener : bar)).toBeUndefined();
    if (takes) expect(way(pane)?.[0]).toMatchObject({ left: "16.00px", width: "88.00px" });
    await close(pane);
    expect(fades(takes ? bar : opener)?.frames.at(-1)).toEqual({ opacity: "1" });
    off();
  }
});

it("tells the pane its button is a part of while the button is out of sight", async () => {
  const { opener, pane } = scene({ button: [100, 20, 44, 44], popup: [100, 20, 250, 180] });
  const said: boolean[] = [];
  document.body.addEventListener(VEILED, (event) => said.push((event as CustomEvent<boolean>).detail), { once: false });
  const off = await attach(pane);
  await vi.waitFor(() => expect(said).toEqual([true]));
  await close(pane);
  await vi.waitFor(() => expect(said).toEqual([true, false]));
  off();
  expect(said.at(-1)).toBe(false);
  expect(opener).toBeInTheDocument();
});

/** jsdom knows no smooth corners. */
function shape(opener: Element, its: string, others: string) {
  const real = window.getComputedStyle.bind(window);
  vi.spyOn(window, "getComputedStyle").mockImplementation((node, pseudo) =>
    new Proxy(real(node, pseudo), {
      get(style, key) {
        if (key === "cornerTopLeftShape") return node === opener ? its : others;
        const value = Reflect.get(style, key, style);
        return typeof value === "function" ? value.bind(style) : value;
      },
    }),
  );
}

it("leaves the shape of its corners alone where they are round, whatever has opened it", async () => {
  // As in Safari, where an avatar can have smooth ones all the same.
  for (const its of ["superellipse(1)", "superellipse(2)"]) {
    const { opener, pane } = scene({ button: [100, 20, 44, 44], popup: [100, 20, 250, 180] });
    pane.style.setProperty("--mulbit-corner-shape", "round");
    shape(opener, its, "superellipse(1)");
    const off = await attach(pane);
    const last = () => played.filter((each) => each.node === pane && "borderRadius" in each.frames[0]!).at(-1)!.frames;
    expect(last().map(({ borderRadius }) => borderRadius).at(-1)).toBe("32.00px");
    await close(pane);
    expect(last().map(({ borderRadius }) => borderRadius).at(-1)).toBe("22.00px");
    expect(played.flatMap(({ frames }) => frames).filter((frame) => "cornerShape" in frame)).toEqual([]);
    off();
    vi.mocked(window.getComputedStyle).mockRestore();
  }
});

it("goes from round corners to smooth ones and back without a jump", async () => {
  const { opener, pane } = scene({ button: [100, 20, 44, 44], popup: [100, 20, 250, 180] });
  shape(opener, "superellipse(1)", "superellipse(1.53)");
  const corners = () => played.filter((each) => each.node === pane && "cornerShape" in each.frames[0]!).at(-1)!.frames;
  await attach(pane);
  expect(corners()[0]).toMatchObject({ borderRadius: "22.00px", cornerShape: "superellipse(1)" });
  // Still a round bubble, and only then what it will be.
  expect(corners()[1]).toMatchObject({ cornerShape: "superellipse(1)" });
  expect(corners().at(-1)).toMatchObject({ borderRadius: "32.00px", cornerShape: "superellipse(1.53)" });
  played.find((each) => each.node === pane)!.finish();
  await settled();
  await close(pane);
  expect(corners()[0]).toMatchObject({ borderRadius: "32.00px", cornerShape: "superellipse(1.53)" });
  expect(corners().at(-1)).toMatchObject({ borderRadius: "22.00px", cornerShape: "superellipse(1)" });
});

it("leaves what it does not cover where it is", async () => {
  const { opener, pane } = scene({ button: [100, 20, 200, 44], popup: [100, 72, 200, 180] });
  await attach(pane);
  expect(way(pane)?.[0]).toMatchObject({ top: "-52.00px", width: "200.00px", height: "44.00px" });
  expect(fades(opener)).toBeUndefined();
});

it("comes out of glass only when it goes far away from it", async () => {
  const plain = scene({ button: [100, 20, 44, 44], popup: [400, 300, 320, 180], glass: false });
  await attach(plain.pane, { far: true });
  expect(played).toEqual([]);
  const glass = scene({ button: [100, 20, 44, 44], popup: [400, 300, 320, 180] });
  await attach(glass.pane, { far: true });
  expect(way(glass.pane)?.[0]).toMatchObject({ left: "-300.00px", top: "-280.00px" });
  expect(fades(glass.opener)?.frames.at(-1)).toEqual({ opacity: "0" });
});

it("does not move for those who want less motion", async () => {
  const { opener, pane } = scene({ button: [100, 20, 44, 44], popup: [100, 20, 250, 180] });
  pane.style.setProperty("--mulbit-duration-morph", "0ms");
  await attach(pane);
  expect(way(pane)).toBeUndefined();
  expect(fades(opener)?.frames.at(-1)).toEqual({ opacity: "0" });
});

it("gives back the button when the popup goes on to another one", async () => {
  const { opener, pane } = scene({ button: [100, 20, 44, 44], popup: [100, 20, 250, 180] });
  await attach(pane);
  const first = fades(opener)!;
  const other = document.createElement("button");
  other.setAttribute("aria-controls", "menu");
  other.setAttribute("data-popup-open", "");
  document.body.append(other);
  boxes.set(other, { left: 120, top: 20, width: 44, height: 44 });
  opener.removeAttribute("aria-controls");
  opener.removeAttribute("data-popup-open");
  for (let i = 0; i < 3; i++) await new Promise((done) => requestAnimationFrame(done));
  expect(first.cancel).toHaveBeenCalled();
  expect(fades(other)?.frames.at(-1)).toEqual({ opacity: 0 });
});

it("lies edge on edge over its button on every side", () => {
  const anchor = { width: 80, height: 44 };
  expect(["top", "bottom"].map((side) => over({ side, anchor }))).toEqual([-44, -44]);
  expect(["left", "right", "inline-start"].map((side) => over({ side, anchor }))).toEqual([-80, -80, -80]);
});

it("places a popup by its button at rest, and not as it is under the finger", async () => {
  const { opener, pane } = scene({ button: [92, 16, 60, 52], popup: [100, 20, 250, 180] });
  restsAt(opener, () => ({ left: 100, top: 20, right: 144, bottom: 64 }));
  const { result } = renderHook(useAnchor);
  act(() => result.current.anchorRef(pane));
  expect(result.current.anchor?.contextElement).toBe(opener);
  expect(result.current.anchor?.getBoundingClientRect()).toMatchObject({ left: 100, top: 20, width: 44, height: 44 });
  await attach(pane);
  // It still grows out of what is seen, and takes the place of all of it.
  expect(way(pane)?.[0]).toMatchObject({ left: "-8.00px", top: "-4.00px", width: "60.00px", height: "52.00px" });
  expect(fades(opener)?.frames.at(-1)).toEqual({ opacity: "0" });
  restsAt(opener);
  // Another button takes it over.
  const other = document.createElement("button");
  document.body.append(other);
  await act(async () => {
    opener.removeAttribute("aria-controls");
    other.setAttribute("aria-controls", "menu");
    await settled();
  });
  expect(result.current.anchor?.contextElement).toBe(other);
});

it("keeps a popup where it is while its button is almost still", () => {
  const { opener, pane } = scene({ button: [100, 20, 44, 44], popup: [100, 20, 250, 180] });
  let [left, width] = [134.9375, 105.125];
  restsAt(opener, () => ({ left, top: 20, right: left + width, bottom: 72 }));
  const { result } = renderHook(useAnchor);
  act(() => result.current.anchorRef(pane));
  const box = () => result.current.anchor!.getBoundingClientRect();
  expect(box()).toMatchObject({ left: 134.9375, width: 105.125 });
  // As it is worked out in the frames of a swing. A menu that fits on neither side would change sides with it.
  for (left of [134.93751, 134.93749, 135.2]) expect(box()).toMatchObject({ left: 134.9375, width: 105.125 });
  // Still out by some px in its size, but not in its middle.
  [left, width] = [133.4374, 108.125];
  expect(box()).toMatchObject({ left: 133.4375, width: 108.125 });
  // What moves the button itself takes the popup along, however slowly.
  for (left of [133.8, 134.1]) box();
  expect(box().left).toBeCloseTo(134.1, 1);
  restsAt(opener);
});

it("has its content where it will be when that gets the focus, for as long as it is not seen", async () => {
  // A wide field with a narrower pane under it.
  const { pane, content } = scene({ button: [100, 20, 900, 52], popup: [100, 80, 300, 360] });
  await attach(pane);
  const moves = played.filter((each) => each.node === content && "transform" in each.frames[0]!);
  expect(moves).toHaveLength(2);
  const [grows, waits] = moves as [Played, Played];
  expect(grows.frames[0]!.transform).toMatch(/scale\(3\.0000\)$/);
  // The last one wins. It starts in the box of the field, 60px above where the pane comes to rest.
  expect(waits.frames.map(({ transform }) => transform)).toEqual(Array(2).fill("translate(0.00px, 60.00px)"));
  const fade = fades(content)!;
  expect(fade.frames[1]).toMatchObject({ opacity: "0" });
  expect(waits.duration).toBeCloseTo(fade.duration * Number(fade.frames[1]!.offset));
  await close(pane);
  expect(played.filter((each) => each.node === content && "transform" in each.frames[0]!)).toHaveLength(3);
});
