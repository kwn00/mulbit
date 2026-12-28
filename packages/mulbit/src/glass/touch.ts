/**
 * How glass answers a touch: light spreads from under the finger, also onto glass beside it, and the pane
 * swells, comes along with the finger and springs back.
 *
 * All panes of a page share one set of listeners. What it draws is in `recipes/utils/lit-glass.ts`, which
 * reads the variables below on a pane with `data-lit`. The shape is an animation that adds to the pane's
 * own transform, so it moves no layout and needs no other lens.
 */

import { type Edges, restsAt } from "./at-rest.ts";
import { type Shape, shapeOf, type Spring, springAt } from "./flex.ts";
import { bodyOf } from "./support.ts";

export interface TouchOptions {
  /** Whether it answers a press itself. If not, it only catches the light of glass beside it. @default true */
  gives?: boolean | undefined;
}

/** Set on a pane while there is light on it. */
export const LIT_ATTRIBUTE = "data-lit";
const X = "--mulbit-glass-x";
const Y = "--mulbit-glass-y";
/** How bright it is, from 0 to 1. */
const LIT = "--mulbit-glass-lit";
/** How far it has spread, from 0 to 1. */
const GLOW = "--mulbit-glass-glow";
/** How evenly it fills the pane: all of a button, but only a part of a large surface. */
const FILL = "--mulbit-glass-fill";
const LIFT = "--mulbit-scale-press-lift";
const SINK = "--mulbit-scale-press-sink";

/* Light: levels from 0 to 1, times in ms, distances in px. */

/** It flares up, and settles to this while the finger stays. */
const HELD = 0.78;
const FLARE = 260;
/** Times in which about two thirds of the way are done. */
const RISE = 55;
const SPREAD = 90;
const SETTLE = 220;
const FADE = 170;
/** How far light falls onto other panes, and how much of it gets there at best. */
const REACH = 110;
const PASSED = 0.65;
/** What a pane gets that holds the pressed one but does not answer itself, such as a dialog. */
const AROUND = 0.3;
/** Up to this many square px a pane is lit as a whole. The larger it is beyond that, the more of it stays dark. */
const WHOLE = 3600;

/** Even the shortest tap is seen, in ms. */
const LEAST = 110;

const FRAME = 1000 / 60;

/** Speed and damping of its place and of its size. */
const SPRINGS = {
  press: { place: [20, 0.95], size: [26, 0.8] },
  release: { place: [11.5, 0.53], size: [17, 0.46] },
} as const satisfies Record<string, Record<"place" | "size", Spring>>;

const PRESSABLE = "button,summary,a[href],[role=button],[role=link],[role=tab],[role=switch],[role=checkbox],[role=radio],[role^=menuitem],[role=option]";
const DISABLED = ":disabled,[data-disabled],[aria-disabled=true]";
/** What is dragged, scrolled to the side or written in keeps still under the finger. */
const OCCUPIED = "[data-overflowing],input:not([type=button],[type=submit],[type=reset],[type=checkbox],[type=radio]),textarea,select,[contenteditable=true],[role=slider],[draggable=true],.mulbit-slider__control";

const within = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

const STILL: Shape = [0, 0, 1, 1];

/** How much of the light at a point gets to something this far away. */
export const lightAfter = (distance: number): number => (distance >= REACH ? 0 : PASSED * (1 - distance / REACH) ** 2);

/** What the styles of a pane say about how it answers. They do not tell while it moves, so it is asked at rest. */
interface Nature {
  /** Whether it has a transform of its own, which this one is added to. */
  adds: boolean;
  /** 1 is as usual, 0 not at all. */
  strength: number;
}

/** A pane in motion. It remembers how it moves, so that it can be sent elsewhere at any time without a jolt. */
interface Gel extends Nature {
  from: Shape;
  velocity: Shape;
  to: Shape;
  springs: (typeof SPRINGS)[keyof typeof SPRINGS];
  since: number;
  animation?: Animation;
}
const gels = new WeakMap<HTMLElement, Gel>();

function whereIs({ from, to, velocity, springs, since }: Gel, now: number): [shape: Shape, velocity: Shape] {
  const seconds = Math.max(0, now - since) / 1000;
  const each = from.map((start, i) => springAt(start, to[i]!, velocity[i]!, seconds, i < 2 ? springs.place : springs.size));
  return [0, 1].map((part) => each.map((pair) => pair[part]!)) as unknown as [Shape, Shape];
}

const written = ([x, y, width, height]: Shape) => `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${width.toFixed(4)}, ${height.toFixed(4)})`;
const hasArrived = (shape: Shape, velocity: Shape, to: Shape) =>
  shape.every((value, i) => Math.abs(value - to[i]!) < (i < 2 ? 0.1 : 0.001) && Math.abs(velocity[i]!) < (i < 2 ? 4 : 0.04));

/** Sends a pane to a shape. The whole way is worked out ahead, so it runs smoothly while the page is busy. */
function send(node: HTMLElement, to: Shape, how: keyof typeof SPRINGS, nature: Nature): void {
  if (typeof node.animate !== "function") return;
  const now = performance.now();
  const last = gels.get(node);
  const [from, velocity] = last ? whereIs(last, now) : [STILL, [0, 0, 0, 0] as Shape];
  const gel: Gel = { ...nature, from, velocity, to, springs: SPRINGS[how], since: now };
  const frames = [written(from)];
  for (let ms = FRAME; ms < 1000; ms += FRAME) {
    const [shape, speed] = whereIs(gel, now + ms);
    if (hasArrived(shape, speed, to)) break;
    frames.push(written(shape));
  }
  frames.push(written(to));
  gel.animation = node.animate(
    { transform: frames },
    { duration: (frames.length - 1) * FRAME, composite: nature.adds ? "add" : "replace", fill: how === "press" ? "forwards" : "none" },
  );
  last?.animation?.cancel();
  gels.set(node, gel);
  restsAt(node, () => restOf(node).box);
  if (how === "press") return;
  gel.animation.onfinish = () => {
    if (gels.get(node) === gel) rest(node);
  };
}

/** Puts a pane back at once. */
function rest(node: HTMLElement): void {
  gels.get(node)?.animation?.cancel();
  gels.delete(node);
  restsAt(node);
  node.style.removeProperty(LIFT);
  node.style.removeProperty(SINK);
}

interface Glow {
  lit: number;
  spread: number;
  to: number;
  /** The time it takes to get there. */
  pace: number;
}
const glows = new Map<HTMLElement, Glow>();
let before = 0;
let running = false;

/** One loop for all the light there is. It runs only while some of it changes. */
function glow(now: number): void {
  const passed = Math.max(0, now - before);
  before = now;
  running = false;
  for (const [node, light] of glows) {
    light.lit += (light.to - light.lit) * (1 - Math.exp(-passed / light.pace));
    light.spread += (1 - light.spread) * (1 - Math.exp(-passed / SPREAD));
    const still = Math.abs(light.to - light.lit) < 0.012;
    if (still && light.to === 0) {
      glows.delete(node);
      node.removeAttribute(LIT_ATTRIBUTE);
      for (const name of [X, Y, LIT, GLOW, FILL]) node.style.removeProperty(name);
      continue;
    }
    if (still) light.lit = light.to;
    else running = true;
    node.style.setProperty(LIT, light.lit.toFixed(3));
    node.style.setProperty(GLOW, light.spread.toFixed(3));
  }
  if (running) requestAnimationFrame(glow);
}

function shine(node: HTMLElement, to: number, pace: number): void {
  const light = glows.get(node);
  if (light) Object.assign(light, { to, pace });
  else {
    glows.set(node, { lit: 0, spread: 0, to, pace });
    node.style.setProperty(LIT, "0");
    node.style.setProperty(GLOW, "0");
    node.setAttribute(LIT_ATTRIBUTE, "");
  }
  if (running) return;
  running = true;
  before = performance.now();
  requestAnimationFrame(glow);
}

interface Pane {
  node: HTMLElement;
  /** What is pressed and moves. A hidden pane is only a layer, so there it is the element it lies in. */
  body: HTMLElement;
  gives: boolean;
}

/** Where an element is while it is not pressed, even if it is still springing back just now. */
function restOf(node: HTMLElement): { box: Edges; unit: number } {
  const rect = node.getBoundingClientRect();
  const gel = gels.get(node);
  // What is measured is the picture of the last frame. On a busy page the clock is ahead of it.
  const passed = gel?.animation?.currentTime;
  const [x, y, wide, high] = gel ? whereIs(gel, typeof passed === "number" ? gel.since + passed : performance.now())[0] : STILL;
  const [width, height] = [rect.width / wide, rect.height / high];
  // Px on the screen for a px of its own: something around it may be scaled.
  const unit = width / node.offsetWidth || 1;
  const left = rect.left - x * unit + (rect.width - width) / 2;
  const top = rect.top - y * unit + (rect.height - height) / 2;
  return { box: { left, top, right: left + width, bottom: top + height }, unit };
}

interface Point {
  x: number;
  y: number;
}
const nearest = ({ x, y }: Point, { left, top, right, bottom }: Edges): Point => ({ x: within(x, left, right), y: within(y, top, bottom) });
const between = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** Whether something between the touched part and the pane is dragged or scrolled itself, or written in. */
function isOccupied(target: Element, body: HTMLElement): boolean {
  for (let node: Element | null = target; node && node !== body; node = node.parentElement) {
    // What takes drags for itself tells the browser not to scroll by them.
    if (node.matches(OCCUPIED) || !/^(auto|manipulation)?$/.test(getComputedStyle(node).touchAction ?? "")) return true;
  }
  return false;
}

function natureOf(node: HTMLElement): Nature {
  const gel = gels.get(node);
  if (gel) return { adds: gel.adds, strength: gel.strength };
  const style = getComputedStyle(node);
  // The token is 1 for readers who want less motion, and else 1.04.
  const lift = Number.parseFloat(style.getPropertyValue(LIFT));
  return { adds: !!style.transform && style.transform !== "none", strength: Number.isFinite(lift) ? Math.max(0, (lift - 1) / 0.04) : 1 };
}

interface Press {
  pane: Pane;
  /** The pointer has gone on. */
  follow(to: Point): void;
  end(): void;
}
/** Which press a pane has its light and its shape from. */
const holders = new WeakMap<HTMLElement, Press>();

/** From the moment something is pressed until it is let go. */
function press(panes: Iterable<Pane>, pane: Pane, path: ReadonlySet<EventTarget>, start: Point, finger: boolean, follows: boolean): Press {
  const { body } = pane;
  const since = performance.now();
  let at = start;
  let level = 1;

  // Everything is read first and written afterwards.
  const size = { width: body.offsetWidth, height: body.offsetHeight };
  const { box, unit } = restOf(body);
  const room = { left: box.left / unit, right: (body.ownerDocument.documentElement.clientWidth - box.right) / unit };
  const nature = natureOf(body);
  const { strength } = nature;

  /** Where the light leaves the pressed pane for something beside it, and how much gets there. */
  const cast = (other: Edges): [from: Point, share: number] => {
    const own = nearest(at, box);
    const there = nearest(own, other);
    const from = nearest(there, box);
    // Through the glass it comes further than through the air.
    return [from, lightAfter(between(from, there) + 0.35 * between(own, from))];
  };
  const lit = Array.from(panes, (each) => {
    const pressed = path.has(each.body) && (each.gives || body.contains(each.body));
    const around = !pressed && each.body.contains(body);
    // What a dialog has put out of reach stays dark. A pane that is hidden itself is there to be looked at.
    if (!pressed && !around && each.body.parentElement?.closest("[inert],[aria-hidden=true]")) return;
    const rest = restOf(each.node);
    if (rest.box.right <= rest.box.left || (!pressed && !around && cast(rest.box)[1] === 0)) return;
    return { node: each.node, ...rest, share: pressed ? 1 : around ? AROUND : undefined };
  }).filter((each) => each !== undefined);

  const light = (pace: number) => {
    for (const each of lit) {
      if (holders.get(each.node) !== self) continue;
      const [from, share] = each.share === undefined ? cast(each.box) : [nearest(at, box), each.share];
      each.node.style.setProperty(X, `${Math.round((from.x - each.box.left) / each.unit)}px`);
      each.node.style.setProperty(Y, `${Math.round((from.y - each.box.top) / each.unit)}px`);
      shine(each.node, level * share, pace);
    }
  };
  const give = () => {
    if (strength === 0 || holders.get(body) !== self) return;
    const shape = shapeOf({ ...size, x: (at.x - start.x) / unit, y: (at.y - start.y) / unit, finger, strength });
    send(body, inside(shape, size.width, room), "press", nature);
  };
  const settle = setTimeout(() => {
    level = HELD;
    light(SETTLE);
  }, FLARE);
  let waiting = false;
  let over = false;

  const self: Press = {
    pane,
    follow(to) {
      at = to;
      if (waiting) return;
      waiting = true;
      // Several events in a frame count as one.
      requestAnimationFrame(() => {
        waiting = false;
        if (over) return;
        light(level === 1 ? RISE : SETTLE);
        // A mark that is dragged along in the pane has the finger to itself.
        if (follows && !body.hasAttribute("data-held")) give();
      });
    },
    end() {
      over = true;
      clearTimeout(settle);
      const release = () => {
        // A menu that has come out of it lies in its place. Nobody would see it swing, and it would have the menu placed anew each time.
        const unseen = gels.has(body) && Number.parseFloat(getComputedStyle(body).opacity) < 0.4;
        for (const { node } of lit) if (holders.get(node) === self) shine(node, 0, unseen && body.contains(node) ? 1 : FADE);
        if (holders.get(body) !== self || !gels.has(body)) return;
        if (unseen) rest(body);
        else send(body, STILL, "release", nature);
      };
      const left = LEAST - (performance.now() - since);
      if (left > 0) setTimeout(release, left);
      else release();
    },
  };

  holders.set(body, self);
  for (const each of lit) {
    holders.set(each.node, self);
    const area = ((each.box.right - each.box.left) * (each.box.bottom - each.box.top)) / each.unit ** 2;
    // From beside it stays on the side it comes from.
    each.node.style.setProperty(FILL, (Math.min(1, WHOLE / area) ** 1.5 * (each.share === undefined ? 0.3 : 1)).toFixed(3));
    if (each.share !== 1 || strength === 0 || typeof each.node.animate !== "function") continue;
    // A glint runs once round the rim.
    each.node.animate(
      { "--mulbit-glass-turn": ["0deg", "360deg"] } as PropertyIndexedKeyframes,
      { pseudoElement: "::before", duration: 1000, easing: "cubic-bezier(0.2, 0.6, 0.3, 1)" },
    );
  }
  if (strength > 0) {
    // The recipes have a small lift and sink of their own, for glass without this script.
    body.style.setProperty(LIFT, "1");
    body.style.setProperty(SINK, "1");
  }
  light(RISE);
  give();
  return self;
}

/** Keeps a pane on the screen. Beyond its side the page would begin to scroll sideways. */
export function inside([x, y, wide, high]: Shape, width: number, room: { left: number; right: number }): Shape {
  const [left, right] = [Math.max(0, room.left), Math.max(0, room.right)];
  const most = Math.max(1, 1 + (2 * Math.min(left, right)) / Math.max(1, width));
  const swollen = Math.min(wide, most);
  const grown = Math.max(0, ((swollen - 1) * width) / 2);
  return [within(x, grown - left, right - grown), y, swollen, high];
}

type Listen = <K extends keyof DocumentEventMap>(target: EventTarget, name: K, on: (event: DocumentEventMap[K]) => void) => void;

/** Ahead of the page, which may keep an event to itself, and never in the way of scrolling. */
const OPTIONS = { capture: true, passive: true };
const listener = (undo: Array<() => void>): Listen => (target, name, on) => {
  target.addEventListener(name, on as EventListener, OPTIONS);
  undo.push(() => target.removeEventListener(name, on as EventListener, OPTIONS));
};

/** The panes of a document and its one set of listeners. */
function createStage(page: Document) {
  const panes = new Map<HTMLElement, Pane>();
  const always: Array<() => void> = [];
  const held: Array<() => void> = [];
  let pressed: Press | undefined;

  const letGo = () => {
    held.splice(0).forEach((undo) => undo());
    pressed?.end();
    pressed = undefined;
  };
  const begin = (event: Event, at: (target: Element) => Point | undefined, finger: boolean): boolean => {
    const path = event.composedPath();
    const target = path[0] as Element;
    if (target.nodeType !== 1 || target.closest(DISABLED)) return false;
    let pane: Pane | undefined;
    // The outermost one that answers: what lies in it moves with it.
    for (const each of panes.values()) if (each.gives && path.includes(each.body) && (!pane || each.body.contains(pane.body))) pane = each;
    const point = pane && at(target);
    if (!pane || !point) return false;
    pressed = press(panes.values(), pane, new Set(path), point, finger, event.type === "pointerdown" && !isOccupied(target, pane.body));
    const view = page.defaultView;
    if (view) listener(held)(view, "blur", (blur) => blur.target === view && letGo());
    return true;
  };

  const start = () => {
    const listen = listener(always);
    const during = listener(held);
    listen(page, "pointerdown", (event) => {
      const { pointerId, pointerType, button, clientX, clientY } = event;
      if (button > 0 || (pointerType === "touch" && !event.isPrimary)) return;
      letGo();
      if (!begin(event, () => ({ x: clientX, y: clientY }), pointerType !== "mouse")) return;
      during(page, "pointermove", (move) => {
        if (move.pointerId !== pointerId) return;
        // It was let go where the page could not see it, or while another button is still down.
        if (move.pointerType === "mouse" && !(move.buttons & 1)) letGo();
        else pressed?.follow({ x: move.clientX, y: move.clientY });
      });
      during(page, "pointerup", (up) => up.pointerId === pointerId && letGo());
      during(page, "pointercancel", (cancel) => cancel.pointerId === pointerId && letGo());
      // A mouse that has opened a menu is not heard of until that is closed.
      during(page, "contextmenu", () => pointerType === "mouse" && letGo());
    });
    // A key has no place, so the light comes from the middle of what it presses.
    listen(page, "keydown", (event) => {
      if (event.repeat || (event.key !== "Enter" && event.key !== " ")) return;
      letGo();
      const middle = (target: Element): Point | undefined => {
        if (!target.matches(PRESSABLE)) return;
        const { left, top, width, height } = target.getBoundingClientRect();
        return { x: left + width / 2, y: top + height / 2 };
      };
      if (begin(event, middle, false)) during(page, "keyup", letGo);
    });
  };

  return {
    add(pane: Pane): void {
      panes.set(pane.node, pane);
      if (always.length === 0) start();
    },
    remove(pane: Pane): void {
      if (panes.get(pane.node) !== pane) return;
      panes.delete(pane.node);
      // A pane that turns into another material comes straight back, and stays pressed.
      queueMicrotask(() => {
        if (pressed?.pane.node === pane.node && !panes.has(pane.node)) letGo();
        if (panes.size === 0) always.splice(0).forEach((undo) => undo());
      });
    },
  };
}

const stages = new WeakMap<Document, ReturnType<typeof createStage>>();

/**
 * Lets a pane answer a touch: light under the finger, and a shape that gives way. With `gives: false` it only
 * catches light from glass beside it. A pane that is a layer behind its content answers for the element it lies
 * in. Returns a function that ends it.
 */
export function attachTouch(node: HTMLElement, { gives = true }: TouchOptions = {}): () => void {
  const page = node.ownerDocument;
  const pane: Pane = { node, body: bodyOf(node), gives };
  let stage = stages.get(page);
  if (!stage) stages.set(page, (stage = createStage(page)));
  stage.add(pane);
  return () => stage.remove(pane);
}
