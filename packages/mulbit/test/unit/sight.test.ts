import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { seeAhead, type Sight } from "../../src/glass/sight.ts";

type Call = (records: Array<Pick<IntersectionObserverEntry, "target" | "isIntersecting">>) => void;
/** The browser, which says what it is told to. */
class Observer {
  static all: Observer[] = [];
  readonly targets = new Set<Element>();
  readonly call: Call;
  readonly root: Element | undefined;
  constructor(call: Call, { root }: IntersectionObserverInit) {
    this.call = call;
    this.root = root as Element | undefined;
    Observer.all.push(this);
  }
  observe(node: Element) {
    this.targets.add(node);
  }
  unobserve(node: Element) {
    this.targets.delete(node);
  }
}
/** Says so of an element, at the edges of the window or of a box. */
const say = (target: Element, isIntersecting: boolean, root?: Element) => {
  const observer = Observer.all.find((each) => each.root === root && each.targets.has(target));
  observer?.call([{ target, isIntersecting }]);
  return !!observer;
};

let news: Sight[] = [];
const told = () => news.splice(0).map(({ target, isIntersecting }) => `${target.id} ${isIntersecting}`);
const put = (parent: Element, id: string, css = "") => {
  const node = parent.appendChild(document.createElement("div"));
  node.id = id;
  node.style.cssText = css;
  return node;
};

beforeEach(() => {
  Observer.all = [];
  news = [];
  Object.assign(Observer.prototype, { scrollMargin: "" });
  vi.stubGlobal("IntersectionObserver", Observer);
  document.body.replaceChildren();
});
afterEach(() => vi.unstubAllGlobals());
const ahead = () => seeAhead((some) => news.push(...some), 160);

it("tells what the window tells where nothing cuts off a box that scrolls", () => {
  const box = put(document.body, "box", "overflow-y: auto");
  const pane = put(box, "pane");
  ahead().observe(pane);
  say(pane, false);
  expect(told()).toEqual(["pane false"]);
  expect(Observer.all).toHaveLength(1);
  say(pane, true);
  say(pane, true);
  expect(told()).toEqual(["pane true"]);
});

it("looks ahead in a box that something further up cuts off, as long as the box itself is near", () => {
  for (const [cut, more] of [["overflow: clip", ""], ["contain: paint", ""], ["clip-path: inset(0)", ""], ["", "contain: content"]]) {
    Observer.all = [];
    const box = put(put(document.body, "around", cut), "box", `overflow-y: auto; ${more}`);
    const pane = put(box, "pane");
    const sight = ahead();
    sight.observe(pane);
    say(pane, false);
    expect(told(), cut).toEqual(["pane false"]);
    // Nobody knows yet where the box is.
    say(pane, true, box);
    expect(told(), cut).toEqual([]);
    say(box, true);
    expect(told(), cut).toEqual(["box true", "pane true"]);
    say(pane, true);
    say(pane, false);
    expect(told(), cut).toEqual([]);
    say(pane, false, box);
    expect(told(), cut).toEqual(["pane false"]);
    sight.unobserve(pane);
    expect(Observer.all.flatMap(({ targets }) => [...targets]), cut).toEqual([]);
  }
});

it("looks ahead in every box where the browser does so at the edges of the window alone", () => {
  delete (Observer.prototype as { scrollMargin?: string }).scrollMargin;
  const box = put(document.body, "box", "overflow-x: auto");
  const pane = put(box, "pane");
  ahead().observe(pane);
  say(pane, false);
  say(box, true);
  told();
  expect(say(pane, true, box)).toBe(true);
  expect(told()).toEqual(["pane true"]);
});
