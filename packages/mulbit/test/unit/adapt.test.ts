import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readTokens } from "../../scripts/lib/tokens.ts";
import type { Ground } from "../../src/glass/sense.ts";

const sense = vi.hoisted(() => ({ ground: undefined as Partial<Ground> | undefined, kept: undefined as Partial<Ground> | undefined, own: new Map<Element, Partial<Ground>>(), looks: 0, look: () => {}, turned: new Set<Element>() }));
const pictures = vi.hoisted(() => ({ loaded: () => {} }));
vi.mock("../../src/glass/paint.ts", async (original) => ({ ...(await original<object>()), whenLoaded: (call: () => void) => (pictures.loaded = call) }));
vi.mock("../../src/glass/sense.ts", async (original) => ({
  ...(await original<object>()),
  senseGround: (node: Element, _own: Element, _hasty: boolean, blind = false) => {
    if (blind) return sense.kept && { brightness: 0.5, sure: 1, text: 0, even: false, pending: false, moving: false, ...sense.kept };
    sense.looks++;
    sense.look();
    const ground = sense.own.get(node) ?? sense.ground;
    return ground && { brightness: 0.5, sure: 1, text: 0, even: false, pending: false, moving: false, ...ground };
  },
  turnedSince: () => (node: Element) => sense.turned.delete(node),
}));
import { attachAdaptation } from "../../src/glass/adapt.ts";
import { watchGround } from "../../src/glass/ground.ts";
import { refreshLenses } from "../../src/glass/attach.ts";
import { cellAt } from "../../src/glass/paint.ts";

const undo: Array<() => void> = [];
function pane({ flip = true, size = 44, className = "mulbit-glass", parent = document.body as Element, ...more } = {}) {
  const node = document.createElement("div");
  node.className = className;
  for (const key in more) node.setAttribute(key, String((more as Record<string, unknown>)[key]));
  vi.spyOn(node, "offsetWidth", "get").mockReturnValue(size);
  vi.spyOn(node, "offsetHeight", "get").mockReturnValue(size);
  parent.append(node);
  undo.push(attachAdaptation(node, { flip }));
  return node;
}
/** Long enough for the next look, and past the rest after a turn. */
const later = (ms = 1000) => vi.advanceTimersByTimeAsync(ms);
const over = async (ground: Partial<Ground>) => {
  sense.ground = ground;
  refreshLenses();
  await later();
};
const theme = (node: Element) => node.getAttribute("data-mulbit-theme");

const DARK = { brightness: 0.05 };
const LIGHT = { brightness: 0.95 };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "requestAnimationFrame", "cancelAnimationFrame", "performance"] });
  vi.stubGlobal("CSS", { supports: () => true });
  vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
  document.elementsFromPoint = () => [];
  document.body.replaceChildren();
  document.documentElement.removeAttribute("style");
  sense.ground = undefined;
  sense.looks = 0;
  sense.look = () => {};
  sense.turned.clear();
});
afterEach(() => {
  undo.splice(0).forEach((each) => each());
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("a small pane", () => {
  it("is dark over dark content and as the page over light content", async () => {
    sense.ground = DARK;
    const node = pane();
    await later();
    expect(theme(node)).toBe("dark");
    await over(LIGHT);
    expect(theme(node)).toBeNull();
  });

  it("is light over light content in a dark page", async () => {
    document.documentElement.style.setProperty("--mulbit-material-tone-regular", 'url("#mulbit-tone-regular-dark")');
    sense.ground = LIGHT;
    const node = pane();
    await later();
    expect(theme(node)).toBe("light");
    await over(DARK);
    expect(theme(node)).toBeNull();
  });

  it("stays as it is between the two", async () => {
    sense.ground = { brightness: 0.37 };
    const node = pane();
    await later();
    expect(theme(node)).toBeNull();
    await over(DARK);
    await over({ brightness: 0.37 });
    expect(theme(node)).toBe("dark");
    await over({ brightness: 0.5 });
    expect(theme(node)).toBeNull();
  });

  it("is as the page when it cannot tell, and waits for what is being loaded", async () => {
    sense.ground = DARK;
    const node = pane();
    await later();
    await over({ brightness: 0.9, sure: 0.3, pending: true });
    expect(theme(node)).toBe("dark");
    await over({ brightness: 0.05, sure: 0.3 });
    expect(theme(node)).toBeNull();
  });

  it("keeps the theme the page has given it", async () => {
    sense.ground = DARK;
    const own = pane({ "data-mulbit-theme": "light" } as object);
    const bar = document.createElement("header");
    bar.className = "mulbit-top-navigation__root";
    bar.setAttribute("data-mulbit-theme", "light");
    document.body.append(bar);
    const inBar = pane({ parent: bar });
    const scope = document.createElement("div");
    scope.setAttribute("data-mulbit-theme", "light");
    document.body.append(scope);
    const inScope = pane({ parent: scope });
    await later();
    expect(theme(own)).toBe("light");
    expect(theme(inBar)).toBeNull();
    // A part of the page with a theme of its own is a page like any other.
    expect(theme(inScope)).toBe("dark");
  });

  it("goes by its ground on a card or in a row with a theme, and keeps that of a component it is a part of or a bar it lies in", async () => {
    sense.ground = LIGHT;
    document.documentElement.style.setProperty("--mulbit-material-tone-regular", "dark");
    const paneIn = (around: string, own = "mulbit-action-button__root") => {
      const node = document.body.appendChild(document.createElement("div"));
      node.className = around;
      node.setAttribute("data-mulbit-theme", "dark");
      return pane({ parent: node, className: `mulbit-glass ${own}` });
    };
    const free = ["mulbit-card__root", "mulbit-stack mulbit-stack--direction_row", "mulbit-tabs__root"].map((each) => paneIn(each));
    const kept = ["mulbit-top-navigation__root", "mulbit-bottom-navigation__root", "mulbit-button-group__bar", "mulbit-glass-group__root"].map((each) => paneIn(each));
    kept.push(paneIn("mulbit-tabs__root", "mulbit-tabs__pane"), paneIn("mulbit-chip__group", "mulbit-chip__root"));
    await later();
    expect(free.map(theme)).toEqual(free.map(() => "light"));
    expect(kept.map(theme)).toEqual(kept.map(() => null));
  });

  it("is not taken for a layer because it is hidden from screen readers", async () => {
    sense.ground = DARK;
    const card = document.body.appendChild(document.createElement("div"));
    const node = pane({ parent: card, "aria-hidden": "true" } as object);
    await later();
    expect([theme(node), theme(card)]).toEqual(["dark", null]);
  });

  it("leaves a theme alone that the page puts there later", async () => {
    sense.ground = DARK;
    const node = pane();
    await later();
    node.setAttribute("data-mulbit-theme", "light");
    await over(DARK);
    expect(theme(node)).toBe("light");
    undo.splice(0).forEach((each) => each());
    expect(theme(node)).toBe("light");
  });

  it("goes there step by step, with what is written on it, and turns back from where it is", async () => {
    sense.ground = LIGHT;
    const node = pane();
    const label = node.appendChild(document.createElement("span"));
    label.textContent = "둘러보기";
    const mark = node.appendChild(document.createElement("i"));
    const style = document.head.appendChild(document.createElement("style"));
    style.textContent = `.mulbit-glass { background-color: rgb(250, 250, 250); color: rgb(0, 0, 0) }
      .mulbit-glass[data-mulbit-theme=dark] { background-color: rgb(20, 20, 20); color: rgb(255, 255, 255) }
      i { box-shadow: inset 0 0 0 1px black }
      [data-mulbit-theme=dark] i { box-shadow: inset 0 0 0 1px white }`;
    const moves: Array<{ node: Element; frames: PropertyIndexedKeyframes; timing: KeyframeAnimationOptions; cancelled: boolean }> = [];
    const animate = function (this: Element, frames: PropertyIndexedKeyframes, timing: KeyframeAnimationOptions) {
      const move = { node: this, frames, timing, cancelled: false };
      moves.push(move);
      return { cancel: () => (move.cancelled = true), playState: "running", effect: { getComputedTiming: () => ({ progress: 0.25 }) } };
    };
    Element.prototype.animate = animate as unknown as Element["animate"];
    await later();
    expect(moves).toHaveLength(0);
    await over(DARK);
    expect(moves.find((move) => move.node === node)!.frames.backgroundColor).toEqual(["rgb(250, 250, 250)", "rgb(20, 20, 20)"]);
    expect(moves.find((move) => move.node === label)!.frames.color).toEqual(["rgb(0, 0, 0)", "rgb(255, 255, 255)"]);
    // The edge of a mark is of the colour of the letters, and does not run ahead of them.
    expect(moves.find((move) => move.node === mark)!.frames.boxShadow).toEqual(["rgb(0, 0, 0) 0px 0px 0px 1px inset", "rgb(255, 255, 255) 0px 0px 0px 1px inset"]);
    const whole = moves[0]!.timing.duration as number;
    const before = moves.splice(0);
    await over(LIGHT);
    expect(before.every((move) => move.cancelled)).toBe(true);
    // A quarter of the way there is not the whole way back.
    expect(moves[0]!.timing.duration as number).toBeLessThan(whole / 2);
    delete (Element.prototype as Partial<Element>).animate;
    style.remove();
  });

  it("goes through the tones between the two, and leaves the rest of its filter alone", async () => {
    sense.ground = LIGHT;
    const node = pane();
    const read = window.getComputedStyle.bind(window);
    const filter = () => `blur(1px) url("#mulbit-lens-1") url("#mulbit-tone-thin-${theme(node) ?? "light"}")`;
    vi.spyOn(window, "getComputedStyle").mockImplementation((...given) => {
      const style = read(...given);
      return new Proxy(style, { get: (_, name) => (name === "backdropFilter" ? filter() : name === "getPropertyValue" ? (key: string) => style.getPropertyValue(key) : Reflect.get(style, name)) });
    });
    const animate = vi.fn(() => ({ cancel() {}, playState: "running", effect: null }));
    node.animate = animate as never;
    await later();
    await over(DARK);
    const moves = animate.mock.calls.map(([frames]: unknown[]) => frames as Record<string, string[]>);
    expect(moves.some((frames) => "backdropFilter" in frames)).toBe(false);
    const tones = moves.find((frames) => "--mulbit-glass-tone-step" in frames)!["--mulbit-glass-tone-step"]!;
    expect(tones).toHaveLength(25);
    for (const tone of tones) expect(document.getElementById(tone.slice(6, -2))).not.toBeNull();
  });

  it("does not let the transitions of a button run when it is put on the page over something dark", async () => {
    sense.ground = DARK;
    const node = pane();
    const cancel = vi.fn();
    const move = (transitionProperty: string) => ({ transitionProperty, cancel: () => cancel(transitionProperty), effect: { target: node } });
    Object.assign(document, { getAnimations: () => (theme(node) ? [move("color"), move("scale")] : []) });
    await later(17);
    expect(theme(node)).toBe("dark");
    expect(cancel.mock.calls).toEqual([["color"]]);
    delete (document as Partial<Document>).getAnimations;
  });

  it("does not turn back at once", async () => {
    sense.ground = DARK;
    const node = pane();
    node.animate = vi.fn(() => ({ cancel() {}, playState: "running", effect: null })) as never;
    await later();
    sense.ground = LIGHT;
    refreshLenses();
    await later(150);
    expect(theme(node)).toBeNull();
    sense.ground = DARK;
    refreshLenses();
    await later(150);
    expect(theme(node)).toBeNull();
    await later(600);
    expect(theme(node)).toBe("dark");
  });
});

describe("the page", () => {
  it("does not see a pane go on its way to a theme it no longer has", async () => {
    sense.ground = DARK;
    const node = pane();
    const cancel = vi.fn();
    node.animate = vi.fn(() => ({ cancel, playState: "running", effect: null })) as never;
    await later();
    // Nobody knows what it lies on now, so it goes the way of the page, before and after.
    await over({ sure: 0.1 });
    expect(node.animate).toHaveBeenCalled();
    expect(cancel).not.toHaveBeenCalled();
    document.documentElement.style.setProperty("--mulbit-material-tone-regular", "dark");
    document.documentElement.setAttribute("data-mulbit-theme", "dark");
    await later(17);
    expect(theme(node)).toBeNull();
    expect(cancel).toHaveBeenCalled();
    document.documentElement.removeAttribute("data-mulbit-theme");
    await later();
  });
});

describe("many panes", () => {
  it("begin to turn a few at a time, and all of them before long", async () => {
    sense.ground = LIGHT;
    const nodes = Array.from({ length: 12 }, () => pane());
    for (const node of nodes) node.animate = vi.fn(() => ({ cancel() {}, playState: "running", effect: null })) as never;
    await later();
    const dark = () => nodes.filter((node) => theme(node) === "dark").length;
    const seen = [0];
    sense.ground = DARK;
    refreshLenses();
    for (let i = 0; i < 20; i++) {
      await later(16);
      seen.push(dark());
    }
    expect(seen.at(-1)).toBe(12);
    seen.slice(1).forEach((count, i) => expect(count - seen[i]!).toBeLessThanOrEqual(5));
  });

  it("forget one that is gone before its turn, and follow the ground if it changes meanwhile", async () => {
    sense.ground = LIGHT;
    const nodes = Array.from({ length: 12 }, () => pane());
    for (const node of nodes) node.animate = vi.fn(() => ({ cancel() {}, playState: "running", effect: null })) as never;
    await later();
    sense.ground = DARK;
    refreshLenses();
    while (!nodes.some((node) => theme(node) === "dark")) await later(4);
    const waits = nodes.find((node) => theme(node) === null)!;
    undo.splice(nodes.indexOf(waits), 1)[0]!();
    await later(400);
    expect(theme(waits)).toBeNull();
    expect(nodes.filter((node) => theme(node) === "dark")).toHaveLength(11);
  });

  it("are all as they should be before the first of them is seen", async () => {
    sense.ground = DARK;
    const nodes = Array.from({ length: 12 }, () => pane());
    for (const node of nodes) node.animate = vi.fn() as never;
    await later(17);
    expect(nodes.every((node) => theme(node) === "dark")).toBe(true);
  });

  it("change as one sees it when they have been on the screen before the script was there", async () => {
    sense.ground = DARK;
    const node = document.body.appendChild(document.createElement("div"));
    node.className = "mulbit-glass";
    const animate = vi.fn(() => ({ cancel() {}, playState: "running", effect: null }));
    node.animate = animate as never;
    undo.push(attachAdaptation(node, { flip: true, seen: true }));
    await later(100);
    expect(theme(node)).toBe("dark");
    const takes = () => (animate.mock.lastCall as unknown as [unknown, KeyframeAnimationOptions])[1].duration as number;
    const first = takes();
    await over(LIGHT);
    // What was wrong from the start is made good more quickly than what changes under it.
    expect(first).toBeLessThan(takes() / 2);
  });
});

describe("a pane further down the page", () => {
  it("is as it should be when it comes on the screen, though the script came late", async () => {
    sense.ground = DARK;
    const node = document.body.appendChild(document.createElement("div"));
    node.className = "mulbit-glass";
    node.getBoundingClientRect = () => new DOMRect(0, 3000, 100, 44);
    node.animate = vi.fn() as never;
    undo.push(attachAdaptation(node, { flip: true, seen: true }));
    await later(100);
    expect(theme(node)).toBe("dark");
    expect(node.animate).not.toHaveBeenCalled();
  });
});

describe("other panes", () => {
  it("do not turn when they are thick or large", async () => {
    sense.ground = { ...DARK, text: 0.3 };
    const thick = pane({ flip: false });
    const large = pane({ size: 300 });
    await later();
    expect([theme(thick), theme(large)]).toEqual([null, null]);
    expect(thick).toHaveAttribute("data-over", "text");
  });

  it("do not turn in other glass or where nothing is seen through them", async () => {
    sense.ground = DARK;
    const inGlass = pane({ parent: document.body.appendChild(Object.assign(document.createElement("div"), { className: "mulbit-glass" })) });
    const plain = [["transparency", "reduced"], ["transparency", "none"], ["contrast", "more"]].map(([setting, value]) => {
      const around = document.body.appendChild(document.createElement("div"));
      around.setAttribute(`data-mulbit-${setting}`, value!);
      return pane({ parent: around });
    });
    await later();
    expect([inGlass, ...plain].map(theme)).toEqual([null, null, null, null]);
  });

  it("turn with what lies beside them when they are only a layer", async () => {
    sense.ground = DARK;
    const dock = document.body.appendChild(document.createElement("div"));
    const layer = pane({ parent: dock, "data-mulbit-layer": "" } as object);
    await later();
    expect(theme(layer)).toBeNull();
    expect(theme(dock)).toBe("dark");
    undo.splice(0).forEach((each) => each());
    expect(theme(dock)).toBeNull();
  });
});

describe("the shadow", () => {
  it("has as many layers everywhere, so that one can run into the other", () => {
    const layers = (value: string) => value.split(/,(?![^(]*\))/).length;
    const tokens = readTokens(path.join(import.meta.dirname, "../../tokens")).flatMap((file) => file.tokens);
    for (const { id, resolved } of tokens.filter((token) => /^shadow\.(none|glass-)/.test(token.id))) {
      expect([id, layers(resolved.light!), layers(resolved.dark!)]).toEqual([id, 2, 2]);
    }
  });

  it("knows text and an even light ground", async () => {
    sense.ground = { ...LIGHT, even: true };
    const node = pane();
    await later();
    expect(node).toHaveAttribute("data-over", "plain");
    await over({ ...LIGHT, text: 0.12 });
    expect(node).toHaveAttribute("data-over", "text");
    expect(node.style.getPropertyValue("--mulbit-glass-text")).toBe("0.25");
    // Lines of body text never cover all of it: there is space between them.
    await over({ ...LIGHT, text: 0.72 });
    expect(node.style.getPropertyValue("--mulbit-glass-text")).toBe("1");
    await over({ ...LIGHT, text: 0.5 });
    expect(node.style.getPropertyValue("--mulbit-glass-text")).toBe("0.75");
    // A line that comes in is no reason to change it.
    await over({ ...LIGHT, text: 0.6 });
    expect(node.style.getPropertyValue("--mulbit-glass-text")).toBe("0.75");
    await over(LIGHT);
    expect(node).not.toHaveAttribute("data-over");
    expect(node.style.getPropertyValue("--mulbit-glass-text")).toBe("");
  });
});

it("says how much of a colour it lies over, so that the light around it does not make that glow", async () => {
  sense.ground = { ...LIGHT, even: true, vivid: 0.22 };
  const node = pane({ size: 400 });
  await later();
  const says = async (vivid: number) => {
    await over({ ...LIGHT, vivid });
    return node.getAttribute("data-coloured");
  };
  expect(node).toHaveAttribute("data-coloured", "strong");
  // One that is just as strong as a step does not come and go.
  expect(await says(0.125)).toBe("strong");
  expect(await says(0.115)).toBe("some");
  expect(await says(0.125)).toBe("some");
  expect(await says(0.07)).toBe("little");
  expect(await says(0.055)).toBe("little");
  expect(await says(0.01)).toBe(null);
  expect(await says(0.055)).toBe(null);
  // A pale page: its colours are 17 and 18 of 255 apart.
  expect(await says(0.067)).toBe("little");
});

describe("a calm ground", () => {
  it("is bright all over under light glass and dark all over under dark glass", async () => {
    sense.ground = { ...LIGHT, least: 0.9, most: 1 };
    const dock = document.body.appendChild(document.createElement("div"));
    const layer = pane({ parent: dock, "data-mulbit-layer": "" } as object);
    await later();
    expect(dock).toHaveAttribute("data-calm");
    expect(layer).toHaveAttribute("data-calm");
    // A dark spot is enough to end it, and so is something that cannot be read.
    await over({ ...LIGHT, least: 0.5, most: 1 });
    expect(dock).not.toHaveAttribute("data-calm");
    await over({ ...LIGHT, least: 0.9, most: 1, sure: 0.9 });
    expect(dock).not.toHaveAttribute("data-calm");
    await over({ ...DARK, least: 0, most: 0.05 });
    await later(600);
    expect(theme(dock)).toBe("dark");
    await later(1000);
    expect(dock).toHaveAttribute("data-calm");
    undo.splice(0).forEach((each) => each());
    expect(dock).not.toHaveAttribute("data-calm");
  });

  it("ends at once, and is calm again only after a while, so that a list that passes by does not change the colours on the pane again and again", async () => {
    const [plain, picture] = [{ ...LIGHT, least: 0.9, most: 1 }, { ...LIGHT, least: 0.2, most: 1 }];
    sense.ground = plain;
    const node = pane();
    await later(100);
    expect(node).toHaveAttribute("data-calm");
    const changes: boolean[] = [];
    const watcher = new MutationObserver(() => changes.push(node.hasAttribute("data-calm")));
    watcher.observe(node, { attributeFilter: ["data-calm"] });
    for (let i = 0; i < 12; i++) {
      sense.ground = i % 2 ? plain : picture;
      document.dispatchEvent(new Event("scroll"));
      await later(300);
    }
    expect(changes).toEqual([false]);
    // The page rests, and nobody looks any more.
    await later(1000);
    expect(changes).toEqual([false]);
    await later(500);
    expect(changes).toEqual([false, true]);
    // It has come to rest over a picture for longer than that, and is sent on: the time is counted from there.
    const go = async (ground: typeof plain, ms: number) => {
      sense.ground = ground;
      document.dispatchEvent(new Event("scroll"));
      await later(ms);
    };
    await go(picture, 5000);
    await go(plain, 1000);
    await go(picture, 5000);
    expect(changes).toEqual([false, true, false]);
    await go(plain, 1000);
    expect(changes).toEqual([false, true, false]);
    await later(1000);
    expect(changes).toEqual([false, true, false, true]);
    watcher.disconnect();
  });

  it("lasts while the page fades from one theme into the other", async () => {
    sense.ground = { ...LIGHT, least: 0.9, most: 1 };
    const node = pane();
    await later(3000);
    expect(node).toHaveAttribute("data-calm");
    document.documentElement.style.setProperty("--mulbit-material-tone-regular", "dark");
    document.documentElement.setAttribute("data-mulbit-theme", "dark");
    for (const at of [0.8, 0.5, 0.2, 0.02]) {
      sense.ground = { ...(at < 0.4 ? DARK : LIGHT), least: at, most: at };
      refreshLenses();
      await later(80);
    }
    // At once with the new theme, and not a second and a half after it.
    await later(500);
    expect(node).toHaveAttribute("data-calm");
    document.documentElement.removeAttribute("data-mulbit-theme");
    document.documentElement.removeAttribute("style");
  });

  it("is no matter of the theme of the page for a pane with one of its own, and never comes to a large light one over black", async () => {
    sense.ground = { ...DARK, least: 0, most: 0 };
    const chosen = pane({ "data-mulbit-theme": "dark" } as object);
    const large = pane({ size: 300 });
    await later();
    expect(chosen).toHaveAttribute("data-calm");
    expect(large).not.toHaveAttribute("data-calm");
  });
});

describe("watching", () => {
  it("looks at every pane in the next frame when the page has another theme", async () => {
    sense.ground = LIGHT;
    pane();
    pane();
    await later();
    document.dispatchEvent(new Event("scroll"));
    await later(20);
    const before = sense.looks;
    document.documentElement.setAttribute("data-mulbit-theme", "dark");
    await later(17);
    expect(sense.looks).toBe(before + 2);
    document.documentElement.removeAttribute("data-mulbit-theme");
    await later();
  });

  it("looks when the page scrolls, not more than ten times a second, and not without a reason", async () => {
    sense.ground = LIGHT;
    pane();
    await later();
    const before = sense.looks;
    await later(5000);
    expect(sense.looks).toBe(before);
    for (let i = 0; i < 60; i++) {
      document.dispatchEvent(new Event("scroll"));
      await later(16);
    }
    await later(200);
    expect(sense.looks - before).toBeGreaterThan(5);
    expect(sense.looks - before).toBeLessThan(13);
  });

  it("looks again at once where a picture was still being loaded, and only there", async () => {
    sense.ground = LIGHT;
    pane();
    await later();
    const node = pane();
    sense.own.set(node, { ...DARK, pending: true });
    await later();
    expect(theme(node)).toBeNull();
    const before = sense.looks;
    sense.own.set(node, DARK);
    pictures.loaded();
    await later(17);
    expect(sense.looks).toBe(before + 1);
    expect(theme(node)).toBe("dark");
  });

  it("looks when something in the page changes, but not when glass does", async () => {
    sense.ground = LIGHT;
    const node = pane();
    await later();
    let before = sense.looks;
    node.style.setProperty("--mulbit-glass-lit", ".5");
    node.setAttribute("data-lit", "");
    await later();
    expect(sense.looks).toBe(before);
    before = sense.looks;
    document.body.append(document.createElement("p"));
    await later();
    expect(sense.looks).toBe(before + 1);
  });

  /** Looks in the time it takes to do something many times, one frame after the other. */
  const during = async (frames: number, act: (i: number) => void) => {
    const before = sense.looks;
    for (let i = 0; i < frames; i++) {
      act(i);
      await later(16);
    }
    return sense.looks - before;
  };

  it("looks only now and then while something moves that has nothing to do with it", async () => {
    sense.ground = LIGHT;
    pane();
    const dot = document.body.appendChild(document.createElement("i"));
    await later(5000);
    // Once when it begins, and every two seconds.
    expect(await during(250, (i) => (dot.style.transform = `translateX(${i}px)`))).toBeLessThan(5);
    expect(await during(250, (i) => dot.setAttribute("aria-valuenow", String(i)))).toBeLessThan(5);
    expect(await during(500, (i) => dot.setAttribute("aria-valuenow", String(i)))).toBeLessThan(3);
    // What would push the page away is looked at as often as ever.
    expect(await during(250, (i) => (dot.style.height = `${i}px`))).toBeGreaterThan(8);
    document.head.append(document.createElement("title"));
    await later(5000);
    expect(await during(60, (i) => (document.title = String(i)))).toBe(0);
  });

  it("looks soon at what it is in or lies on, whatever has changed there a moment ago", async () => {
    sense.ground = LIGHT;
    const card = document.body.appendChild(document.createElement("div"));
    pane({ parent: card });
    await later(5000);
    const changes: Array<() => void> = [
      () => (card.style.transform = "translateY(40px)"),
      () => (card.style.color = "rgb(0, 0, 0)"),
      () => card.setAttribute("data-mood", "night"),
      () => card.setAttribute("aria-expanded", "true"),
      () => card.style.setProperty("--shift", "10px"),
      () => card.dispatchEvent(Object.assign(new Event("transitionend", { bubbles: true }), { propertyName: "transform" })),
      () => document.body.appendChild(document.createElement("input")).dispatchEvent(new Event("change", { bubbles: true })),
    ];
    for (const change of changes) {
      const before = sense.looks;
      change();
      await later(400);
      expect(sense.looks, String(change)).toBe(before + 1);
    }
  });

  it("knows how high something was when it changed together with something else", async () => {
    sense.ground = LIGHT;
    pane();
    const [panel, button] = Array.from({ length: 2 }, () => document.body.appendChild(document.createElement("i")));
    const fold = async (height: string) => {
      const before = sense.looks;
      panel!.style.height = height;
      await later(600);
      return sense.looks - before;
    };
    await fold("200px");
    await fold("0px");
    button!.textContent = "펼치기";
    await fold("200px");
    // It pushes away what is after it, and that may have been behind the pane.
    expect(await fold("0px")).toBeGreaterThan(0);
  });

  const end = (node: Element, propertyName: string) => node.dispatchEvent(Object.assign(new Event("transitionend", { bubbles: true }), { propertyName }));

  it("looks at once after what is new, while something else goes on moving", async () => {
    sense.ground = LIGHT;
    const node = pane();
    const [dot, button, photo] = Array.from({ length: 3 }, () => document.body.appendChild(document.createElement("i")));
    let frames = 0;
    const move = () => (dot!.style.transform = `translateX(${frames++}px)`);
    await during(200, move);
    // A rule with `~` or `:has()` can change any ground after these, and a pointer over a photo is over its card as well.
    for (const change of [() => button!.setAttribute("aria-pressed", "true"), () => end(photo!, "transform")]) {
      change();
      expect(await during(20, move), String(change)).toBeGreaterThan(0);
    }
    // And as often as a pointer comes and goes, if what is behind a pane goes along.
    for (let i = 0; i < 6; i++) {
      sense.turned.add(node);
      end(photo!, "transform");
      expect(await during(20, move)).toBeGreaterThan(0);
      await during(20, move);
    }
  });

  it("asks for the card of what has ended in a frame, and not where the page may write between one end and the next", async () => {
    pane();
    const card = document.body.appendChild(document.createElement("section"));
    const rows = Array.from({ length: 5 }, () => card.appendChild(document.createElement("i")));
    await later();
    const read = vi.spyOn(Element.prototype, "getBoundingClientRect");
    rows.forEach((row) => end(row, "opacity"));
    expect(read).not.toHaveBeenCalled();
    await later(100);
    expect(read).toHaveBeenCalled();
  });

  it("sees what changes behind it however many others are changed in every frame", async () => {
    sense.ground = LIGHT;
    const node = pane();
    for (const count of [100, 400]) {
      for (const change of [(each: HTMLElement, i: number) => (each.style.transform = `translateX(${i}px)`), (each: HTMLElement, i: number) => each.setAttribute("data-value", String(i))]) {
        const cells = Array.from({ length: count }, () => document.body.appendChild(document.createElement("i")));
        const step = (i: number) => cells.forEach((each) => change(each, i));
        // Nobody can tell what so many attributes do, and most do nothing.
        const looks = await during(125, step);
        if (change.toString().includes("data-value")) expect(looks).toBeLessThan(5);
        sense.ground = DARK;
        await during(290, step);
        expect(theme(node), `${count} ${change}`).toBe("dark");
        sense.ground = LIGHT;
        cells.forEach((each) => each.remove());
        await later(1500);
        expect(theme(node)).toBeNull();
      }
    }
  }, 20_000);

  /** What is called takes time: the clock goes on by so many ms. */
  const spend = () => {
    const now = performance.now;
    let spent = 0;
    vi.spyOn(performance, "now").mockImplementation(() => now.call(performance) + spent);
    return (ms: number) => void (spent += ms);
  };

  it("looks at one in every frame, however long it takes to find out what has changed", async () => {
    sense.ground = LIGHT;
    const nodes = Array.from({ length: 4 }, () => pane());
    const dot = document.body.appendChild(document.createElement("i"));
    await later();
    const wait = spend();
    // Where the dot is has to be asked, and that takes longer than all there is for a frame.
    dot.getBoundingClientRect = () => (wait(9), new DOMRect());
    await during(30, (i) => (dot.style.transform = `translateX(${i}px)`));
    sense.ground = DARK;
    document.dispatchEvent(new Event("scroll"));
    await during(40, (i) => (dot.style.transform = `translateX(${i}px)`));
    expect(nodes.map(theme)).toEqual(nodes.map(() => "dark"));
  });

  it("rests between two rounds while the page scrolls, the longer the more there is to look at", async () => {
    sense.ground = LIGHT;
    for (let i = 0; i < 12; i++) pane();
    await later();
    const wait = spend();
    sense.look = () => wait(3);
    // Each look is all there is time for in a frame. Without a rest there would be one in all of them.
    const looks = await during(120, () => document.dispatchEvent(new Event("scroll")));
    expect(looks).toBeGreaterThan(24);
    expect(looks).toBeLessThan(72);
  });

  it("rests as long after a round in which something has gone on moving behind the panes", async () => {
    sense.ground = LIGHT;
    const card = document.body.appendChild(document.createElement("div"));
    for (let i = 0; i < 12; i++) pane({ parent: card });
    await later(5000);
    const wait = spend();
    sense.look = () => wait(6);
    // A round takes twelve frames, and the rest after it is longer than that. Only the look every two seconds may come sooner.
    const frames: number[] = [];
    await during(150, (i) => {
      frames.push(sense.looks);
      card.style.transform = `translateX(${i}px)`;
    });
    const looks = frames.map((count, i) => (frames[i + 1] ?? sense.looks) - count);
    const rests = looks.join("").split(/[^0]+/).slice(1, -1).map(({ length }) => length);
    expect(rests.length).toBeGreaterThan(2);
    expect(rests.sort((one, other) => one - other)[Math.floor(rests.length / 2)]).toBeGreaterThan(12);
  });

  it("asks only the pane under a pointer that goes over one button after the other, and those behind which something has changed", async () => {
    sense.ground = LIGHT;
    const nodes = Array.from({ length: 10 }, () => pane());
    let over: Element | undefined;
    for (const node of nodes) vi.spyOn(node, "matches").mockImplementation(() => node === over);
    await later(5000);
    const pass = async (turned?: Element) => {
      for (const node of nodes.slice(0, 5)) {
        const last = over;
        over = node;
        if (turned) sense.turned.add(turned);
        for (const each of [last, over]) if (each) end(each, "background-color");
        await later(200);
      }
    };
    await pass();
    const before = sense.looks;
    await pass();
    await pass();
    // Ten times two of them, each of which is asked once or twice, and never all ten.
    expect(sense.looks - before).toBeLessThan(45);
    sense.own.set(nodes[9]!, DARK);
    await pass(nodes[9]!);
    expect(theme(nodes[9]!)).toBe("dark");
    sense.own.clear();
  });

  it("does not look at all of them for ever while an attribute goes from one element to the next", async () => {
    sense.ground = LIGHT;
    const node = pane();
    const lines = Array.from({ length: 40 }, () => document.body.appendChild(document.createElement("li")));
    await later(5000);
    let at = 0;
    const sing = async (times: number) => {
      const before = sense.looks;
      for (let i = 0; i < times; i++) {
        lines[at++ % 40]!.removeAttribute("aria-current");
        lines[at % 40]!.setAttribute("aria-current", "true");
        await later(1000);
      }
      return sense.looks - before;
    };
    expect(await sing(4)).toBeLessThan(5);
    expect(await sing(32)).toBeLessThan(6);
    // A rule of the page may still go by it.
    sense.ground = DARK;
    sense.turned.add(node);
    await sing(1);
    expect(theme(node)).toBe("dark");
  });

  it("looks again once a view transition is over, during which nobody can reach the page", async () => {
    sense.ground = LIGHT;
    const node = pane();
    await later();
    let isRunning = true;
    const matches = document.documentElement.matches.bind(document.documentElement);
    const view = vi.spyOn(document.documentElement, "matches").mockImplementation((selector: string) => (selector === ":active-view-transition" ? isRunning : matches(selector)));
    sense.ground = undefined;
    document.body.append(document.createElement("p"));
    await later(400);
    isRunning = false;
    sense.ground = DARK;
    await later(200);
    expect(theme(node)).toBe("dark");
    const before = sense.looks;
    await later(3000);
    expect(sense.looks).toBe(before);
    view.mockRestore();
  });

  it("goes by what was there while a view transition brings another theme, and says when nobody knows", async () => {
    sense.ground = DARK;
    const node = pane();
    const told: Array<boolean | undefined> = [];
    const bar = document.body.appendChild(document.createElement("div"));
    undo.push(watchGround(bar, ({ blind, dark }) => told.push(blind ? undefined : dark)));
    await later();
    expect(theme(node)).toBe("dark");
    const matches = document.documentElement.matches.bind(document.documentElement);
    const view = vi.spyOn(document.documentElement, "matches").mockImplementation((selector: string) => selector === ":active-view-transition" || matches(selector));
    sense.ground = undefined;
    document.documentElement.setAttribute("data-mulbit-theme", "dark");
    await later(17);
    expect(told.at(-1)).toBeUndefined();
    // Glass keeps what it is meanwhile: the theme of the page is right for it as a rule.
    expect(theme(node)).toBe("dark");
    sense.kept = LIGHT;
    await later(200);
    expect(told.at(-1)).toBe(false);
    expect(theme(node)).toBeNull();
    sense.kept = undefined;
    document.documentElement.removeAttribute("data-mulbit-theme");
    await later();
    view.mockRestore();
  });

  it("looks once when a component says something about itself or is under the pointer, and not when glass says something", async () => {
    sense.ground = LIGHT;
    const node = pane();
    const control = document.body.appendChild(document.createElement("span"));
    control.className = "mulbit-switch__control";
    const label = node.appendChild(document.createElement("span"));
    await later(5000);
    let before = sense.looks;
    node.setAttribute("data-lit", "");
    label.setAttribute("data-highlighted", "");
    document.documentElement.setAttribute("data-mulbit-window", "inactive");
    await later(5000);
    expect(sense.looks).toBe(before);
    // The page may have a rule for `:has([data-checked])`.
    control.setAttribute("data-checked", "");
    control.setAttribute("aria-checked", "true");
    await later(5000);
    expect(sense.looks).toBe(before + 1);
    // The pointer that a button answers may be over a card as well, which has another colour then.
    const isOver = vi.spyOn(node, "matches").mockReturnValue(false);
    for (const [part, property, over, looks] of [[control, "color", false, 1], [control, "height", false, 1], [label, "color", false, 0], [label, "color", true, 1], [label, "color", false, 1], [label, "color", false, 0]] as const) {
      isOver.mockReturnValue(over);
      before = sense.looks;
      end(part, property);
      await later(9000);
      expect(sense.looks, `${part.className} ${property} ${over}`).toBe(before + looks);
    }
    document.documentElement.removeAttribute("data-mulbit-window");
  });

  it("looks every second where something moves behind a pane, and only there", async () => {
    sense.ground = LIGHT;
    const others = [pane(), pane()];
    sense.own.set(others[0]!, { ...LIGHT, moving: true });
    await later(3000);
    const before = sense.looks;
    await later(5000);
    expect(sense.looks - before).toBeGreaterThan(3);
    expect(sense.looks - before).toBeLessThan(6);
  });

  it("looks when the page gives a pane another place", async () => {
    sense.ground = LIGHT;
    const node = pane();
    node.style.cssText = "position: fixed; top: 10px";
    await later();
    sense.ground = DARK;
    node.style.top = "400px";
    await later(200);
    expect(theme(node)).toBe("dark");
    sense.ground = LIGHT;
    await later();
    node.className += " at-the-top";
    await later(200);
    expect(theme(node)).toBeNull();
  });

  it("looks at once at a new one, however long the others take", async () => {
    let wait = 0;
    sense.ground = LIGHT;
    for (let i = 0; i < 6; i++) pane();
    await later();
    const now = performance.now;
    performance.now = () => now.call(performance) + (wait += 5);
    document.dispatchEvent(new Event("scroll"));
    await later(17);
    sense.ground = DARK;
    const node = pane();
    await later(17);
    performance.now = now;
    expect(theme(node)).toBe("dark");
  });

  it("looks at what comes onto the screen while the page scrolls, before it is seen", async () => {
    sense.ground = LIGHT;
    pane();
    await later();
    sense.ground = undefined;
    const below = pane();
    await later(300);
    document.dispatchEvent(new Event("scroll"));
    await later(20);
    // The others have been looked at just now and wait. This one was off the screen until then.
    sense.own.set(below, DARK);
    document.dispatchEvent(new Event("scroll"));
    await later(17);
    expect(theme(below)).toBe("dark");
  });

  /** A title on a bar, without glass of its own. */
  const words = (tell: () => void) => {
    const bar = document.body.appendChild(document.createElement("header"));
    const line = bar.appendChild(document.createElement("span"));
    line.textContent = "방";
    undo.push(watchGround(line, tell, bar, false, true));
    return line;
  };

  it("reads a picture between its cells for words, and the nearest one for glass", async () => {
    sense.ground = LIGHT;
    const lights = new Set<number>();
    // Just beside the middle of a picture that is white and black.
    sense.look = () => lights.add(cellAt({ width: 2, height: 1, columns: 2, rows: 1, cells: new Uint8ClampedArray([255, 255, 0, 0, 255, 0]) }, 0.49, 0)[0]);
    pane();
    await later();
    expect([...lights]).toEqual([1]);
    lights.clear();
    words(() => {});
    pane();
    await later();
    expect([...lights].sort()).toEqual([expect.closeTo(0.52), 1]);
  });

  it("looks when words that are watched for become others, of which no observer tells", async () => {
    sense.ground = LIGHT;
    const node = pane();
    const tell = vi.fn();
    const line = words(tell);
    await later();
    for (const change of [() => (line.firstChild!.nodeValue = "바다가 보이는 방"), () => (line.textContent = "마당")]) {
      tell.mockClear();
      change();
      await later(400);
      expect(tell).toHaveBeenCalled();
    }
    // Glass that draws something in itself is no news.
    const before = sense.looks;
    node.append("담기");
    await later();
    expect(sense.looks).toBe(before);
  });

  it("stops when it is told to", async () => {
    sense.ground = DARK;
    const node = document.body.appendChild(document.createElement("div"));
    const tell = vi.fn();
    const stop = watchGround(node, tell);
    await later();
    expect(tell).toHaveBeenCalledWith(expect.objectContaining({ dark: true, known: true }));
    stop();
    tell.mockClear();
    document.dispatchEvent(new Event("scroll"));
    await later();
    expect(tell).not.toHaveBeenCalled();
    // Also by one that is told in the same look.
    let end: (() => void) | undefined;
    undo.push(watchGround(document.body.appendChild(document.createElement("div")), () => end?.()));
    end = watchGround(node, tell);
    await later();
    expect(tell).not.toHaveBeenCalled();
  });
});

describe("panes that are one thing", () => {
  const band = () => {
    const around = document.createElement("div");
    around.setAttribute("data-mulbit-together", "");
    document.body.append(around);
    return around;
  };

  it("turn together, by what is behind most of their glass", async () => {
    const parent = band();
    const [bar, button, alone] = [pane({ parent, size: 100 }), pane({ parent, size: 40 }), pane({ size: 40 })];
    sense.own.set(bar, LIGHT);
    sense.own.set(button, DARK);
    sense.own.set(alone, DARK);
    await over(LIGHT);
    expect([theme(bar), theme(button), theme(alone)]).toEqual([null, null, "dark"]);
    // The large one alone decides, and takes the small one along.
    sense.own.set(bar, DARK);
    refreshLenses();
    await later();
    expect([theme(bar), theme(button)]).toEqual(["dark", "dark"]);
    sense.own.set(bar, LIGHT);
    refreshLenses();
    await later(2000);
    expect([theme(bar), theme(button)]).toEqual([null, null]);
    sense.own.clear();
  });

  it("do not wait for one that is gone", async () => {
    const parent = band();
    const small = pane({ parent, size: 40 });
    pane({ parent, size: 100 });
    sense.own.set(small, DARK);
    await over(LIGHT);
    expect(theme(small)).toBeNull();
    undo.pop()!();
    refreshLenses();
    await later();
    sense.own.set(small, { brightness: 0.04 });
    refreshLenses();
    await later();
    expect(theme(small)).toBe("dark");
    sense.own.clear();
  });
});
