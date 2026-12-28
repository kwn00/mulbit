import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Slider } from "../../src/components/slider/index.ts";
import { Switch } from "../../src/components/switch/index.ts";
import { attachLens, refreshLenses } from "../../src/glass/attach.ts";
import { createOwnLens } from "../../src/glass/own.ts";
import { bendsItself, supportsLens } from "../../src/glass/support.ts";

const SAFARI = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1";
const CHROME = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36";
const CHROME_ON_IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/153.0.0.0 Mobile/15E148 Safari/604.1";
const be = (name: string) => vi.spyOn(navigator, "userAgent", "get").mockReturnValue(name);

type Rect = [left: number, top: number, width: number, height: number];
/** jsdom has no layout. */
function lay(node: HTMLElement, [left, top, width, height]: Rect) {
  vi.spyOn(node, "offsetWidth", "get").mockReturnValue(width);
  vi.spyOn(node, "offsetHeight", "get").mockReturnValue(height);
  node.getBoundingClientRect = () => new DOMRect(left, top, width, height);
  return node;
}
const box = (rect: Rect, parent: Element = document.body) => {
  const node = lay(document.createElement("div"), rect);
  parent.append(node);
  return node;
};
const pause = () => new Promise((done) => setTimeout(done, 60));
/** Until the picture has been decoded, which is when it is kept in a filter of its own, and is warm. */
async function drawn() {
  await waitFor(() => expect(document.querySelector("filter > feImage:only-child")).not.toBeNull());
  await pause();
}
const filterOf = (node: HTMLElement) => document.getElementById(/#([^")]+)/.exec(node.style.filter)![1]!)!;
const numbers = (node: Element, ...names: string[]) => names.map((name) => Number(node.getAttribute(name)));

beforeEach(() => {
  be(SAFARI);
  document.body.replaceChildren();
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    createImageData: (width: number, height: number) => ({ data: new Uint8ClampedArray(width * height * 4) }),
    putImageData() {},
  } as unknown as null);
  vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:image/png;base64,AAAA");
  HTMLImageElement.prototype.decode = () => Promise.resolve();
});
afterEach(() => vi.restoreAllMocks());

it("is for WebKit alone, on whatever browser it runs", () => {
  expect(bendsItself()).toBe(true);
  be(CHROME_ON_IPHONE);
  expect(bendsItself()).toBe(true);
  // Chromium that passes for an iPhone, as in its developer tools.
  const made = vi.spyOn(navigator, "vendor", "get").mockReturnValue("Google Inc.");
  be(SAFARI);
  expect(bendsItself()).toBe(false);
  made.mockRestore();
  be(CHROME);
  expect(bendsItself()).toBe(false);
  // This one says that it is WebKit as well.
  vi.restoreAllMocks();
  expect(navigator.userAgent).toMatch(/AppleWebKit.*jsdom/);
  expect(bendsItself()).toBe(false);
  expect(supportsLens()).toBe(false);
});

it("bends what lies under it, and leaves everything as it was", async () => {
  const lens = box([90, 0, 60, 40]);
  const [first, second, far] = [box([0, 0, 100, 40]), box([100, 0, 100, 40]), box([200, 0, 100, 40])];
  first.style.boxShadow = "1px 1px red";
  const shadow = first.style.boxShadow;
  const own = createOwnLens(lens, { bezel: 8, bend: 1.5 }, () => [first, second, far].map((node) => ({ node })));
  own(1);
  expect(first.style.filter).toBe("");
  await drawn();
  own(1);
  expect(first.style.filter).toMatch(/^url\(/);
  expect(second.style.filter).toMatch(/^url\(/);
  expect(far.style.filter).toBe("");
  // Room of 16px on each side: the lens begins 90px from the left of 100, and there are 132 in all.
  const [x, width, y, height] = numbers(filterOf(first).querySelector("feImage")!, "x", "width", "y", "height");
  expect(x).toBeCloseTo((90 + 16) / 132, 4);
  expect(width).toBeCloseTo(60 / 132, 4);
  expect(y).toBeCloseTo(16 / 72, 4);
  expect(height).toBeCloseTo(40 / 72, 4);
  // A filter that keeps its name keeps its picture.
  const name = first.style.filter;
  own(1);
  expect(first.style.filter).not.toBe(name);

  own(0);
  expect([first.style.boxShadow, first.style.filter, first.style.willChange]).toEqual([shadow, "", ""]);
  expect(second.style.cssText).toBe("");
  own.end();
  expect(document.querySelector("[data-mulbit-lenses] feDisplacementMap")).toBeNull();
});

it("bends what the page makes of it, and leaves there what the page has written meanwhile", async () => {
  const lens = box([0, 0, 60, 40]);
  const part = box([0, 0, 100, 40]);
  part.style.filter = "grayscale(1)";
  part.style.willChange = "opacity";
  const own = createOwnLens(lens, {}, () => [{ node: part }]);
  own(1);
  await drawn();
  own(1);
  own(1);
  expect(part.style.filter).toMatch(/^grayscale\(1\) url\([^)]+\)$/);
  part.style.filter = "sepia(1)";
  own(1);
  expect(part.style.filter).toMatch(/^sepia\(1\) url\([^)]+\)$/);
  own(0);
  expect([part.style.filter, part.style.willChange]).toEqual(["sepia(1)", "opacity"]);
  own(1);
  part.style.filter = "blur(1px)";
  own(0);
  expect(part.style.filter).toBe("blur(1px)");
  own.end();
});

it("lets go of what it bends when less is to be seen through glass, though nothing moves", async () => {
  const around = box([0, 0, 400, 100]);
  const lens = box([0, 0, 60, 40], around);
  const part = box([0, 0, 100, 40], around);
  const own = createOwnLens(lens, {}, () => [{ node: part }]);
  own(1);
  await drawn();
  own(1);
  expect(part.style.filter).not.toBe("");
  around.setAttribute("data-mulbit-refraction", "off");
  refreshLenses();
  await waitFor(() => expect(part.style.cssText).toBe(""));
  own(1);
  expect(part.style.cssText).toBe("");
  own.end();
});

it("takes its colours apart anew when the glass changes its tone while the lens is over it", async () => {
  const lens = box([0, 0, 60, 40]);
  const part = box([0, 0, 100, 40]);
  const own = createOwnLens(lens, { dispersion: 0.08 }, () => [{ node: part }]);
  own(1);
  await drawn();
  own(1);
  const sheets = () => filterOf(part).querySelectorAll('feFlood[flood-color="#fff"]').length;
  // Dark letters on light glass are laid on white to split their colours, and white ones on dark glass on black.
  expect(sheets()).toBe(1);
  lens.style.setProperty("--mulbit-material-tone-regular", 'url("#mulbit-tone-regular-dark")');
  own(1);
  expect(sheets()).toBe(0);
  expect(document.querySelectorAll("[data-mulbit-lenses] feDisplacementMap")).toHaveLength(3);
  own(0);
  expect(part.style.cssText).toBe("");
  own.end();
});

it("bends as far to the side as up and down, though WebKit goes by the sides of the element", async () => {
  const lens = box([20, 0, 60, 40]);
  const wide = box([0, 0, 368, 68]);
  const own = createOwnLens(lens, { bezel: 8, share: 0.2, bend: 1.5 }, () => [{ node: wide }]);
  own(1);
  await drawn();
  own(1);
  const filter = filterOf(wide);
  const scale = Number(filter.querySelector("feDisplacementMap")!.getAttribute("scale"));
  const even = filter.querySelector("feColorMatrix")!.getAttribute("values")!.split(" ").map(Number);
  const reach = 2 * 8 * 1.5;
  expect(scale * even[0]! * 400).toBeCloseTo(reach, 0);
  expect(scale * even[6]! * 100).toBeCloseTo(reach, 0);
  // Half of it is there, and so half of the bend.
  own(0.5);
  expect(Number(filterOf(wide).querySelector("feDisplacementMap")!.getAttribute("scale"))).toBeCloseTo(scale / 2, 4);
  own.end();
});

/**
 * How many times too large WebKit would draw what this filter gives, up to 1 when it is not. From `calculateOutsets` in
 * its SVGFilterRenderer: what is below a step is added to it when the next one is higher up, but by one level only.
 */
function enlarged(filter: Element, width: number, height: number, ratio: number) {
  const named = new Map<string, Element>();
  const inputs = new Map<Element, Element[]>();
  for (const step of filter.children) {
    inputs.set(step, ["in", "in2"].flatMap((name) => named.get(step.getAttribute(name) ?? "") ?? []));
    named.set(step.getAttribute("result") ?? "", step);
  }
  const stack: Array<[aside: number, level: number]> = [];
  const add = () => {
    const level = stack.at(-1)![1];
    let most = 0;
    while (stack.at(-1)![1] === level) most = Math.max(most, stack.pop()![0]);
    stack.at(-1)![0] += most;
  };
  const visit = (step: Element, level: number) => {
    if (stack.length && level < stack.at(-1)![1]) add();
    stack.push([step.nodeName === "feDisplacementMap" ? numbers(step, "scale")[0]! / 2 : 0, level]);
    for (const input of inputs.get(step)!) visit(input, level + 1);
  };
  visit(filter.lastElementChild!, 0);
  while (stack.length > 1) add();
  // In shares of the two sides, on both ends of each.
  return ((1 + 2 * stack[0]![0]) * Math.sqrt(width * height) * ratio) / 4096;
}

it.each([
  ["the drop of the front page", 260, 260, { bezel: 260, share: 0.33, bend: 2, dispersion: 0.045 }, true, false],
  ["a pane of glass over a copy", 900, 700, { bezel: 300, share: 0.4, bend: 3, dispersion: 0.1 }, true, false],
  ["a wide row on light glass", 1200, 44, { bezel: 7.5, share: 0.18, bend: 1.5, dispersion: 0.6 }, false, false],
  ["a wide row on dark glass", 1200, 44, { bezel: 7.5, share: 0.18, bend: 1.5, dispersion: 0.6 }, false, true],
  ["the rail of a slider", 700, 8, { bezel: 9, share: 0.3, bend: 0.9 }, false, false],
])("does not have WebKit set aside so much that all comes out too large: %s", async (_, width, height, options, alone, dark) => {
  for (const ratio of [1, 2, 3]) {
    vi.spyOn(window, "devicePixelRatio", "get").mockReturnValue(ratio);
    const part = box([0, 0, width, height]);
    const lens = alone ? part : box([0, 0, 90, 56]);
    if (dark) lens.style.setProperty("--mulbit-material-tone-regular", 'url("#mulbit-tone-regular-dark")');
    const own = createOwnLens(lens, { ...options, copy: alone ? part : null }, () => [{ node: part, alone }]);
    own(1);
    await drawn();
    own(1);
    const filter = filterOf(part);
    // The limit, less what a page of 125% needs.
    expect(enlarged(filter, width + 32, height + 32, ratio * 1.25)).toBeLessThan(1);
    expect(numbers(filter.querySelector("feDisplacementMap")!, "scale")[0]).toBeGreaterThan(0);
    own.end();
  }
});

it("bends nothing that is too large for WebKit as it is", async () => {
  vi.spyOn(window, "devicePixelRatio", "get").mockReturnValue(3);
  const pane = box([0, 0, 1900, 1200]);
  const own = createOwnLens(pane, { copy: pane }, () => [{ node: pane, alone: true }]);
  own(1);
  await drawn();
  own(1);
  expect(pane.style.cssText).toBe("");
  own.end();
});

it("has no more room than what cuts it off, and leaves alone what is cut itself", async () => {
  const row = box([0, 0, 150, 44]);
  row.style.overflow = "auto";
  const lens = box([80, 2, 60, 40]);
  const [whole, cut] = [box([2, 2, 100, 40], row), box([102, 2, 100, 40], row)];
  const own = createOwnLens(lens, {}, () => [{ node: whole }, { node: cut }]);
  own(1);
  await drawn();
  own(1);
  expect(cut.style.filter).toBe("");
  // 2px to the left, above and below, and 16 to the right.
  const [x, y] = numbers(filterOf(whole).querySelector("feImage")!, "x", "y");
  expect(x).toBeCloseTo((78 + 2) / 118, 4);
  expect(y).toBeCloseTo(2 / 44, 4);
  own.end();
});

it("bends nothing for whoever wants to see less through glass", async () => {
  const around = box([0, 0, 400, 100]);
  around.setAttribute("data-mulbit-refraction", "off");
  const lens = box([0, 0, 60, 40], around);
  const part = box([0, 0, 100, 40], around);
  const own = createOwnLens(lens, {}, () => [{ node: part }]);
  own(1);
  await drawn();
  own(1);
  expect(part.style.cssText).toBe("");
  own.end();
});

/** Every element is as large as the lens needs it, in the same place. */
function withSizes() {
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(60);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(30);
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 60, 30));
}

it("bends the track of a switch while it is held", async () => {
  withSizes();
  render(<Switch aria-label="알림" />);
  const control = screen.getByRole("switch");
  const track = control.children[0] as HTMLElement;
  fireEvent.pointerDown(control, { button: 0, buttons: 1, isPrimary: true, pointerId: 1, clientX: 10 });
  await waitFor(() => expect(track.style.filter).toMatch(/^url\(/), { timeout: 3000 });
  fireEvent.pointerUp(document, { pointerId: 1 });
  await waitFor(() => expect(track.style.cssText).toBe(""), { timeout: 3000 });
});

it("bends the rail of a slider, which a `::before` draws", async () => {
  withSizes();
  render(<Slider aria-label="소리" defaultValue={40} />);
  const thumb = document.querySelector("[data-drop]")!;
  const track = thumb.parentElement!;
  fireEvent.pointerDown(thumb, { button: 0, buttons: 1, isPrimary: true, pointerId: 1, clientX: 10 });
  await waitFor(() => expect(track.style.getPropertyValue("--mulbit-slider-rail-0")).toMatch(/^url\(/), { timeout: 3000 });
  expect(track.style.filter).toBe("");
  fireEvent.pointerUp(document, { pointerId: 1 });
  await waitFor(() => expect(track.style.cssText).not.toContain("--mulbit-slider-"), { timeout: 3000 });
});

it("bends the rail for two thumbs at once, and leaves nothing there", async () => {
  withSizes();
  render(<Slider aria-label="값" defaultValue={[20, 60]} />);
  const [first, second] = [...document.querySelectorAll("[data-drop]")];
  const track = first!.parentElement!;
  const bend = (index: number) => track.style.getPropertyValue(`--mulbit-slider-rail-${index}`);
  fireEvent.pointerDown(first!, { button: 0, buttons: 1, isPrimary: true, pointerId: 1, clientX: 10 });
  await waitFor(() => expect(bend(0)).toMatch(/^url\(/), { timeout: 3000 });
  fireEvent.pointerUp(document, { pointerId: 1 });
  fireEvent.pointerDown(second!, { button: 0, buttons: 1, isPrimary: true, pointerId: 1, clientX: 10 });
  await waitFor(() => expect(bend(1)).toMatch(/^url\(/), { timeout: 3000 });
  fireEvent.pointerUp(document, { pointerId: 1 });
  await waitFor(() => expect(track.style.cssText).not.toContain("--mulbit-slider-"), { timeout: 3000 });
});

it("shows and bends the copy that a pane has been given, and nowhere else", async () => {
  const pane = box([0, 0, 100, 100]);
  const copy = box([0, 0, 100, 100], pane);
  copy.hidden = true;
  const off = attachLens(pane, { copy });
  await waitFor(() => expect(copy.style.filter).toMatch(/^url\(/), { timeout: 3000 });
  expect(copy.hidden).toBe(false);
  off();
  expect(copy.hidden).toBe(true);
  expect(copy.style.cssText).toBe("");
  be(CHROME);
  const again = attachLens(pane, { copy });
  await pause();
  expect(copy.hidden).toBe(true);
  again();
});

it("draws the copy anew for other corners of the same size", async () => {
  const pane = box([0, 0, 100, 100]);
  const copy = box([0, 0, 100, 100], pane);
  const off = attachLens(pane, { copy });
  await waitFor(() => expect(copy.style.filter).toMatch(/^url\(/), { timeout: 3000 });
  const maps = vi.mocked(HTMLCanvasElement.prototype.toDataURL);
  const before = maps.mock.calls.length;
  // Whoever moves it does not have it drawn again.
  pane.style.left = "10px";
  await drawn();
  expect(maps.mock.calls.length).toBe(before);
  pane.style.borderRadius = "50px";
  await waitFor(() => expect(maps.mock.calls.length).toBeGreaterThan(before));
  off();
});
