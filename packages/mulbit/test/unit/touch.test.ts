import path from "node:path";
import { fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { readTokens } from "../../scripts/lib/tokens.ts";
import { type Rgb, toneOf, TONES } from "../../src/glass/tones.ts";
import { type Shape, shapeOf, springAt } from "../../src/glass/flex.ts";
import { boxAtRest } from "../../src/glass/at-rest.ts";
import { attachTouch, inside, lightAfter, LIT_ATTRIBUTE } from "../../src/glass/touch.ts";

const undo: Array<() => void> = [];
const read = (node: HTMLElement, name: string) => node.style.getPropertyValue(`--mulbit-glass-${name}`);
const lit = (node: HTMLElement) => node.hasAttribute(LIT_ATTRIBUTE);

interface Place {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** An element that lies somewhere. jsdom has no layout. */
function put({ x, y, width, height }: Place, tag = "button", parent: Element = document.body): HTMLElement {
  const node = document.createElement(tag);
  Object.defineProperty(node, "offsetWidth", { value: width });
  Object.defineProperty(node, "offsetHeight", { value: height });
  node.getBoundingClientRect = () => ({ x, y, width, height, left: x, top: y, right: x + width, bottom: y + height }) as DOMRect;
  parent.append(node);
  return node;
}
function pane(place: Place, options: { gives?: boolean; tag?: string; parent?: Element } = {}): HTMLElement {
  const node = put(place, options.tag, options.parent);
  undo.push(attachTouch(node, { gives: options.gives ?? true }));
  return node;
}

/** Every animation the script has started, with the frames it goes through. */
let moves: Array<{ node: Element; frames: string[]; options: KeyframeAnimationOptions; animation: { onfinish?: () => void; currentTime?: number; cancel(): void } }>;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "requestAnimationFrame", "cancelAnimationFrame", "performance"] });
  moves = [];
  Object.defineProperty(document.documentElement, "clientWidth", { value: 1000, configurable: true });
  Element.prototype.animate = function (frames, options) {
    const animation = { cancel() {} };
    if ("transform" in (frames as object)) moves.push({ node: this, frames: (frames as { transform: string[] }).transform, options: options as KeyframeAnimationOptions, animation });
    return animation as unknown as Animation;
  };
});
afterEach(async () => {
  undo.splice(0).forEach((each) => each());
  await Promise.resolve();
  vi.runAllTimers();
  vi.useRealTimers();
  document.body.innerHTML = "";
  document.documentElement.removeAttribute("style");
  Reflect.deleteProperty(Element.prototype, "animate");
});

it("lights a pane from where it is touched, and lets the light go out once it is let go", () => {
  const button = pane({ x: 100, y: 100, width: 44, height: 44 });
  fireEvent.pointerDown(button, { clientX: 110, clientY: 130 });
  expect(lit(button)).toBe(true);
  expect([read(button, "x"), read(button, "y")]).toEqual(["10px", "30px"]);
  vi.advanceTimersByTime(250);
  expect(Number(read(button, "lit"))).toBeGreaterThan(0.9);
  vi.advanceTimersByTime(1500);
  const held = Number(read(button, "lit"));
  expect(held).toBeGreaterThan(0.6);
  expect(held).toBeLessThan(0.9);
  fireEvent.pointerUp(button);
  vi.advanceTimersByTime(2000);
  expect(lit(button)).toBe(false);
  expect(button.getAttribute("style") ?? "").not.toMatch(/glass-(x|y|lit|glow|fill)/);
});

it("follows the finger, and stays at the edge where the finger has left the pane", () => {
  const button = pane({ x: 100, y: 100, width: 44, height: 44 });
  fireEvent.pointerDown(button, { clientX: 120, clientY: 120 });
  fireEvent.pointerMove(document.body, { clientX: 130, clientY: 110, buttons: 1 });
  vi.advanceTimersByTime(20);
  expect([read(button, "x"), read(button, "y")]).toEqual(["30px", "10px"]);
  fireEvent.pointerMove(document.body, { clientX: 300, clientY: 110, buttons: 1 });
  vi.advanceTimersByTime(20);
  expect(read(button, "x")).toBe("44px");
});

it("sheds light on glass nearby: less the further it is, from the side it comes from, and none on what is far away", () => {
  const button = pane({ x: 100, y: 100, width: 44, height: 44 });
  const near = pane({ x: 156, y: 100, width: 80, height: 44 }, { gives: false, tag: "div" });
  const further = pane({ x: 100, y: 200, width: 44, height: 44 });
  const far = pane({ x: 500, y: 100, width: 44, height: 44 });
  fireEvent.pointerDown(button, { clientX: 140, clientY: 120 });
  vi.advanceTimersByTime(200);
  expect(lit(far)).toBe(false);
  expect(Number(read(near, "lit"))).toBeGreaterThan(Number(read(further, "lit")));
  expect(Number(read(near, "lit"))).toBeLessThan(Number(read(button, "lit")) * 0.7);
  // It enters on the left of the one on the right, and above the one below.
  expect(Number.parseFloat(read(near, "x"))).toBeLessThan(0);
  expect(Number.parseFloat(read(further, "y"))).toBeLessThan(0);
  fireEvent.pointerUp(button);
  vi.advanceTimersByTime(2000);
  expect([near, further].map(lit)).toEqual([false, false]);
});

it("does not light what a dialog has put out of reach", () => {
  const behind = document.body.appendChild(document.createElement("div"));
  behind.setAttribute("inert", "");
  const bar = pane({ x: 150, y: 100, width: 80, height: 44 }, { parent: behind, gives: false });
  const button = pane({ x: 100, y: 100, width: 44, height: 44 });
  fireEvent.pointerDown(button, { clientX: 140, clientY: 120 });
  expect(lit(button)).toBe(true);
  expect(lit(bar)).toBe(false);
});

it("moves the outermost pane that answers, and lights the button in it that is pressed", () => {
  const card = pane({ x: 0, y: 0, width: 300, height: 200 }, { tag: "div" });
  const inner = pane({ x: 20, y: 20, width: 80, height: 36 }, { parent: card });
  fireEvent.pointerDown(inner, { clientX: 30, clientY: 30 });
  vi.advanceTimersByTime(200);
  expect(new Set(moves.map((move) => move.node))).toEqual(new Set([card]));
  expect(Number(read(inner, "lit"))).toBeGreaterThan(0.9);
  expect([read(inner, "x"), read(card, "x")]).toEqual(["10px", "30px"]);
});

it("moves a button on a pane that does not answer itself, which only gets some of the light", () => {
  const dialog = pane({ x: 0, y: 0, width: 300, height: 200 }, { tag: "div", gives: false });
  const inner = pane({ x: 20, y: 20, width: 80, height: 36 }, { parent: dialog });
  fireEvent.pointerDown(dialog, { clientX: 200, clientY: 150 });
  expect(lit(dialog)).toBe(false);
  fireEvent.pointerDown(inner, { clientX: 30, clientY: 30 });
  vi.advanceTimersByTime(200);
  expect(new Set(moves.map((move) => move.node))).toEqual(new Set([inner]));
  expect(Number(read(dialog, "lit"))).toBeLessThan(0.4);
});

it("answers for the element a pane is a layer in", () => {
  const dock = put({ x: 0, y: 0, width: 300, height: 60 }, "div");
  const layer = put({ x: 0, y: 0, width: 300, height: 60 }, "span", dock);
  layer.setAttribute("data-mulbit-layer", "");
  undo.push(attachTouch(layer));
  const item = put({ x: 100, y: 0, width: 60, height: 60 }, "button", dock);
  fireEvent.pointerDown(item, { clientX: 120, clientY: 30 });
  expect(lit(layer)).toBe(true);
  expect(lit(dock)).toBe(false);
  expect(moves[0]!.node).toBe(dock);
});

it.each([
  ["a disabled button", '<button disabled="">x</button>', "button"],
  ["one that says it is", '<button aria-disabled="true"><i>x</i></button>', "i"],
])("does not answer for %s", (_, html, target) => {
  const bar = pane({ x: 0, y: 0, width: 200, height: 44 }, { tag: "div" });
  bar.innerHTML = html;
  fireEvent.pointerDown(bar.querySelector(target)!, { clientX: 10, clientY: 10 });
  expect(lit(bar)).toBe(false);
  expect(moves).toEqual([]);
});

it("does not answer the other buttons of a mouse", () => {
  const button = pane({ x: 0, y: 0, width: 44, height: 44 });
  fireEvent.pointerDown(button, { button: 2 });
  expect(lit(button)).toBe(false);
});

it("lights up from the middle of what a key presses, until the key is let go", () => {
  const bar = pane({ x: 0, y: 0, width: 200, height: 44 }, { tag: "div" });
  const second = put({ x: 100, y: 0, width: 44, height: 44 }, "button", bar);
  second.focus();
  fireEvent.keyDown(second, { key: "a" });
  expect(lit(bar)).toBe(false);
  fireEvent.keyDown(second, { key: " " });
  expect([read(bar, "x"), read(bar, "y")]).toEqual(["122px", "22px"]);
  vi.advanceTimersByTime(300);
  fireEvent.keyUp(second, { key: " " });
  vi.advanceTimersByTime(2000);
  expect(lit(bar)).toBe(false);
});

it("leaves the keys of a text field in a pane alone", () => {
  const card = pane({ x: 0, y: 0, width: 200, height: 44 }, { tag: "div" });
  const field = put({ x: 0, y: 0, width: 100, height: 44 }, "input", card);
  fireEvent.keyDown(field, { key: " " });
  expect(lit(card)).toBe(false);
});

const last = (frames: string[]) => /translate\((.+)px, (.+)px\) scale\((.+), (.+)\)/.exec(frames.at(-1)!)!.slice(1).map(Number) as unknown as Shape;

it("swells, comes along with the finger, and springs back beyond its size once", () => {
  const button = pane({ x: 400, y: 100, width: 44, height: 44 });
  fireEvent.pointerDown(button, { clientX: 420, clientY: 120, pointerType: "touch", isPrimary: true });
  expect(last(moves[0]!.frames)).toEqual([0, 0, 1.2, 1.2]);
  expect(moves[0]!.options).toMatchObject({ fill: "forwards", composite: "replace" });
  vi.advanceTimersByTime(300);
  fireEvent.pointerMove(document.body, { clientX: 460, clientY: 120, pointerType: "touch" });
  vi.advanceTimersByTime(400);
  const [x, y, width, height] = last(moves.at(-1)!.frames);
  expect(x).toBeGreaterThan(8);
  expect(x).toBeLessThan(20);
  expect(y).toBe(0);
  expect(width).toBeGreaterThan(1.2);
  expect(height).toBeLessThan(1.2);
  fireEvent.pointerUp(button, { pointerType: "touch" });
  const back = moves.at(-1)!;
  expect(last(back.frames)).toEqual([0, 0, 1, 1]);
  expect(back.options.fill).toBe("none");
  const sizes = back.frames.map((frame) => last([frame])[2]);
  expect(Math.min(...sizes)).toBeLessThan(0.98);
  expect(Math.min(...sizes)).toBeGreaterThan(0.9);
  // The page has its own say again.
  expect(button.style.getPropertyValue("--mulbit-scale-press-lift")).toBe("1");
  back.animation.onfinish!();
  expect(button.style.getPropertyValue("--mulbit-scale-press-lift")).toBe("");
});

it("is back at once when something that has opened hides it, and does not swing under it", () => {
  const button = pane({ x: 100, y: 100, width: 100, height: 44 });
  fireEvent.pointerDown(button, { clientX: 120, clientY: 120 });
  vi.advanceTimersByTime(200);
  expect(moves).toHaveLength(1);
  const cancel = vi.spyOn(moves[0]!.animation, "cancel");
  button.style.opacity = "0";
  fireEvent.pointerUp(button);
  vi.advanceTimersByTime(40);
  expect(moves).toHaveLength(1);
  expect(cancel).toHaveBeenCalled();
  expect(lit(button)).toBe(false);
  expect(button.getAttribute("style")).toBe("opacity: 0;");
});

it("says where a button and what is in it lie at rest, however far the finger has them", () => {
  const button = pane({ x: 100, y: 100, width: 100, height: 40 });
  const label = put({ x: 120, y: 110, width: 40, height: 20 }, "span", button);
  expect(boxAtRest(label)).toMatchObject({ x: 120, width: 40 });
  fireEvent.pointerDown(button, { clientX: 120, clientY: 120, pointerType: "touch", isPrimary: true });
  vi.advanceTimersByTime(300);
  // The page is behind: what it shows is the fourth frame, and not what the clock says.
  const { frames, animation } = moves.at(-1)!;
  animation.currentTime = (3 * 1000) / 60;
  const [x, y, wide, high] = last(frames.slice(0, 4));
  expect(wide).toBeGreaterThan(1.05);
  const swollen = ({ x: left, y: top, width, height }: Place) => {
    const [middle, centre] = [150 + x + (left + width / 2 - 150) * wide, 120 + y + (top + height / 2 - 120) * high];
    return () => ({ x: middle - (width * wide) / 2, y: centre - (height * high) / 2, left: middle - (width * wide) / 2, top: centre - (height * high) / 2, right: middle + (width * wide) / 2, bottom: centre + (height * high) / 2, width: width * wide, height: height * high }) as DOMRect;
  };
  button.getBoundingClientRect = swollen({ x: 100, y: 100, width: 100, height: 40 });
  label.getBoundingClientRect = swollen({ x: 120, y: 110, width: 40, height: 20 });
  for (const [node, box] of [[button, [100, 100, 100, 40]], [label, [120, 110, 40, 20]]] as const) {
    const rest = boxAtRest(node);
    for (const [i, value] of [rest.x, rest.y, rest.width, rest.height].entries()) expect(value).toBeCloseTo(box[i]!, 1);
  }
});

it("answers a mouse less than a finger", () => {
  const button = pane({ x: 400, y: 100, width: 44, height: 44 });
  fireEvent.pointerDown(button, { clientX: 420, clientY: 120, pointerType: "mouse" });
  expect(last(moves[0]!.frames)[2]).toBeCloseTo(1.06);
});

it("shows even the shortest tap", () => {
  const button = pane({ x: 400, y: 100, width: 44, height: 44 });
  fireEvent.pointerDown(button);
  fireEvent.pointerUp(button);
  expect(moves).toHaveLength(1);
  vi.advanceTimersByTime(150);
  expect(moves).toHaveLength(2);
  // Another press before that is not undone by the end of the first.
  fireEvent.pointerDown(button);
  fireEvent.pointerUp(button);
  fireEvent.pointerDown(button);
  vi.advanceTimersByTime(500);
  expect(last(moves.at(-1)!.frames)[2]).toBeGreaterThan(1);
  expect(Number(read(button, "lit"))).toBeGreaterThan(0.5);
});

it("lights up but does not move for readers who want less motion", () => {
  // What the token turns into then.
  document.documentElement.style.setProperty("--mulbit-scale-press-lift", "1");
  const button = pane({ x: 400, y: 100, width: 44, height: 44 });
  button.style.setProperty("--mulbit-scale-press-lift", "1");
  fireEvent.pointerDown(button, { pointerType: "touch", isPrimary: true });
  expect(lit(button)).toBe(true);
  expect(moves).toEqual([]);
});

it("adds to a transform the pane has of its own", () => {
  const button = pane({ x: 400, y: 100, width: 44, height: 44 });
  button.style.transform = "rotate(4deg)";
  fireEvent.pointerDown(button);
  expect(moves[0]!.options.composite).toBe("add");
});

it("does not come along while something in it is dragged", () => {
  const card = pane({ x: 300, y: 0, width: 200, height: 100 }, { tag: "div" });
  const track = put({ x: 300, y: 0, width: 100, height: 44 }, "div", card);
  track.style.touchAction = "pan-y";
  fireEvent.pointerDown(track, { clientX: 310, clientY: 10 });
  fireEvent.pointerMove(document.body, { clientX: 380, clientY: 10, buttons: 1 });
  vi.advanceTimersByTime(50);
  expect(moves).toHaveLength(1);
  expect(last(moves[0]!.frames)[0]).toBe(0);
});

it("does not come along with a finger that scrolls what is in it to the side", () => {
  const bar = pane({ x: 300, y: 0, width: 200, height: 44 }, { tag: "div" });
  const row = put({ x: 300, y: 0, width: 200, height: 44 }, "div", bar);
  const drawn = () => {
    moves.length = 0;
    fireEvent.pointerDown(row, { pointerType: "touch", isPrimary: true, clientX: 320, clientY: 20 });
    fireEvent.pointerMove(row, { pointerType: "touch", isPrimary: true, clientX: 380, clientY: 20 });
    vi.advanceTimersByTime(20);
    const count = moves.length;
    fireEvent.pointerUp(row);
    vi.advanceTimersByTime(1000);
    return count;
  };
  // The press itself is one.
  expect(drawn()).toBe(2);
  row.setAttribute("data-overflowing", "");
  expect(drawn()).toBe(1);
});

it("goes on when the pane turns into another material while it is pressed", async () => {
  const button = pane({ x: 400, y: 100, width: 44, height: 44 });
  fireEvent.pointerDown(button);
  vi.advanceTimersByTime(200);
  undo.pop()!();
  undo.push(attachTouch(button));
  await Promise.resolve();
  expect(moves).toHaveLength(1);
  undo.pop()!();
  await Promise.resolve();
  expect(last(moves.at(-1)!.frames)).toEqual([0, 0, 1, 1]);
});

it("listens once for all panes, and not at all without one", async () => {
  const add = vi.spyOn(document, "addEventListener");
  const remove = vi.spyOn(document, "removeEventListener");
  const off = [1, 2, 3].map((x) => attachTouch(put({ x: x * 50, y: 0, width: 44, height: 44 })));
  expect(add.mock.calls.map(([name]) => name)).toEqual(["pointerdown", "keydown"]);
  off.forEach((each) => each());
  await Promise.resolve();
  expect(remove.mock.calls.map(([name]) => name)).toEqual(["pointerdown", "keydown"]);
  add.mockRestore();
  remove.mockRestore();
});

const give = { width: 44, height: 44, finger: true, strength: 1 };

it("gives way with a resistance that grows", () => {
  const pull = (x: number) => shapeOf({ ...give, x, y: 0 })[0];
  expect(pull(20)).toBeGreaterThan(4);
  expect(pull(40) - pull(20)).toBeLessThan(pull(20));
  expect(pull(80) - pull(60)).toBeLessThan(pull(40) - pull(20));
  expect(pull(5000)).toBeLessThan(27);
  expect(pull(-40)).toBeCloseTo(-pull(40));
});

it("gets longer along the way it is drawn and thinner across", () => {
  const [, , rest] = shapeOf({ ...give, x: 0, y: 0 });
  const [, , width, height] = shapeOf({ ...give, x: 60, y: 0 });
  expect(width).toBeGreaterThan(rest);
  expect(height).toBeLessThan(rest);
  const [, , narrow, tall] = shapeOf({ ...give, x: 0, y: -60 });
  expect([narrow, tall]).toEqual([height, width]);
});

it("swells a large pane by as many px as a small one, and so by less of itself", () => {
  const swell = (width: number) => shapeOf({ ...give, width, x: 0, y: 0 })[2];
  expect(swell(44)).toBeCloseTo(1.2);
  expect((swell(160) - 1) * 160).toBeCloseTo((swell(320) - 1) * 320);
});

it("stays on the screen", () => {
  // 8px from the right side.
  expect(inside([20, 0, 1.1, 1.1], 100, { left: 500, right: 8 })[0]).toBeCloseTo(3);
  // From side to side there is no room to swell.
  expect(inside([20, 3, 1.1, 1.05], 1000, { left: 0, right: 0 })).toEqual([0, 3, 1, 1.05]);
});

it("springs from any speed without a jolt and comes to rest", () => {
  const spring = [17, 0.46] as const;
  expect(springAt(1.2, 1, 3, 0, spring)[0]).toBeCloseTo(1.2);
  expect(springAt(1.2, 1, 3, 0, spring)[1]).toBeCloseTo(3);
  const [value, velocity] = springAt(1.2, 1, 3, 0.08, spring);
  expect(springAt(value, 1, velocity, 0.05, spring)[0]).toBeCloseTo(springAt(1.2, 1, 3, 0.13, spring)[0]);
  expect(springAt(1.2, 1, 3, 2, spring)[0]).toBeCloseTo(1);
});

it("loses light with the distance", () => {
  expect(lightAfter(0)).toBeGreaterThan(lightAfter(30));
  expect(lightAfter(30)).toBeGreaterThan(lightAfter(80));
  expect(lightAfter(110)).toBe(0);
});

const PAGE = [0, 0.25, 0.5, 0.75, 1].flatMap((r) => [0, 0.25, 0.5, 0.75, 1].flatMap((g) => [0, 0.25, 0.5, 0.75, 1].map((b): Rgb => [r, g, b])));
const luminance = (colour: Rgb) =>
  colour.reduce((sum, share, i) => sum + (share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4) * [0.2126, 0.7152, 0.0722][i]!, 0);

it.each([
  ["thin", 3],
  ["regular", 3],
  ["thick", 4.5],
] as const)("keeps white letters on dark %s glass at %s:1 even right under the finger, whatever is behind it", (material, least) => {
  const press = readTokens(path.join(import.meta.dirname, "../../tokens")).flatMap((file) => file.tokens).find((token) => token.id === "material.glow.press")!;
  const alpha = Number.parseInt(press.resolved.dark!.slice(7), 16) / 255;
  // A small pane, where most of the light is in what lies behind it, and a large one (`litFromWithin` in the recipe).
  for (const fill of [1, 0]) {
    const white = alpha * (1 - fill * 0.6);
    for (const page of PAGE) {
      const bright = page.map((share) => Math.min(1, share * (1 + fill * 0.9))) as unknown as Rgb;
      const under = toneOf(TONES[material].dark, bright).map((share) => white + share * (1 - white)) as unknown as Rgb;
      expect(1.05 / (luminance(under) + 0.05)).toBeGreaterThanOrEqual(least);
    }
  }
});
