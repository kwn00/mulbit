import { type Edges, restsAt } from "../../glass/at-rest.ts";
import { cornersOf, curvesOf, isPlain, type LensOptions, onRefresh, rimOf } from "../../glass/attach.ts";
import { type Area, around, type Cluster, createField, type Drop } from "../../glass/field.ts";
import type { Corners } from "../../glass/optics.ts";
import { supportsLens } from "../../glass/support.ts";
import { shapeOf, springAt } from "../../glass/flex.ts";
import { VEILED } from "../../utils/opener.ts";
import { Sheet, type SheetClasses } from "./sheet.ts";

/** Set on the group while one pane of glass has taken the place of those of its items. */
export const FLOWING_ATTRIBUTE = "data-flowing";
/** Set on an item while its glass is on the move. */
export const MOVING_ATTRIBUTE = "data-moving";

type Spring = readonly [speed: number, damping: number];
/** Drops part and meet without going too far, and give a little in size. */
const PLACE: Spring = [14, 0.98];
const SIZE: Spring = [14, 0.82];
/** The same as on a pane of its own (`glass/touch.ts`): pressed, and let go. */
const PRESS = { place: [20, 0.95], size: [26, 0.8] } as const;
const RELEASE = { place: [11.5, 0.53], size: [17, 0.46] } as const;

/** How much a drop swells half way out of another one, as a share of its shorter side. */
const SWELL = 0.07;
/** What comes or goes is this blurred while it is still in the other drop, in px. */
const BLUR = 9;
/** An item comes out of another one, or goes into it, when there is no larger gap than this many times the spacing on the way. */
const REACH = 3;
/** Milliseconds without a change after which the glass is drawn in full. */
const SETTLE = 140;
/** Items that move by themselves, or are dragged, tell of a new place in almost every frame. The glass then stays under them. */
const STREAM = 80;
/** A shorter way than this, in px, is not worth a motion. */
const STEP = 3;
/** Room around the glass for a drop that swells. */
const ROOM = 36;
const MARGIN = 3;
/** Something that fades in or out for a reader who wants no motion, in ms. */
const FADE = 160;
/** Even the shortest tap is seen, in ms. */
const LEAST = 110;
/** How fast light comes and goes, in ms, and how bright it stays while something is held. */
const RISE = 55;
const DIM = 210;
const HELD = 0.8;

/** Ahead of the page, which may keep an event to itself, and never in the way of scrolling. */
const QUIET = { capture: true, passive: true } as const;

const DISABLED = ":disabled,[data-disabled],[aria-disabled=true]";
const PRESSABLE = "button,summary,a[href],label,[role=button],[role=link],[role=tab],[role=switch],[role=checkbox],[role=radio],[role^=menuitem],[role=option]";

export interface FlowOptions {
  spacing: number;
  /** What the lens is like, or null for glass that is only frosted. */
  lens: LensOptions | null;
  /** Whether it may turn dark over what is dark and light over what is light. Undefined for glass that does not look at it. */
  flip: boolean | undefined;
  classes: SheetClasses & { light: string; ghosts: string };
}

export interface FlowItem {
  union: string | undefined;
}

/** What the items of a group tell it, also before the group itself is there. */
export interface Registry {
  readonly items: Map<HTMLElement, FlowItem>;
  /** Something about an item may have changed. */
  changed: () => void;
}

/** Centre, size and corners of a drop. A corner is a share of half the shorter side, so that a circle stays one. */
type Shape = [x: number, y: number, width: number, height: number, tl: number, tr: number, br: number, bl: number];

interface Part {
  /** The item itself, or a copy of one that is gone. */
  node: HTMLElement;
  union: string | undefined;
  rest: Shape;
  now: Shape;
  speed: Shape;
  /** How its corners are curved. */
  curve: number;
  /** How much there is to see of what is in it: 0 while it is still in the other drop. */
  clear: number;
  clearing: number;
  leaving: boolean;
  /** What it has opened lies in its place, so there is no glass here meanwhile. */
  veiled: boolean;
  /** Where one that is leaving goes. Without one it shrinks where it is. */
  host: Part | undefined;
  /** Milliseconds of the last change of place, and how many there were in quick succession. */
  changed: number;
  stream: number;
  /** What the page itself has written in the properties the group uses, while it is on the move. */
  own: readonly string[] | undefined;
}

/** What the group writes on an item: where it is, and how clearly it is seen. */
const WRITTEN = ["translate", "scale", "filter", "opacity"] as const;

interface Union {
  key: string;
  parts: Part[];
  whole: number;
  speed: number;
  to: 0 | 1;
}

/** Glass that is held: it swells and comes along with the finger. */
interface Held {
  parts: Part[];
  /** How far it has moved, and how wide and high it is as a share of itself. */
  now: [number, number, number, number];
  speed: [number, number, number, number];
  to: readonly [number, number, number, number];
  let: boolean;
}

/** The empty space between two boxes. */
const between = (a: Shape, b: Shape) =>
  Math.hypot(Math.max(0, Math.abs(a[0] - b[0]) - (a[2] + b[2]) / 2), Math.max(0, Math.abs(a[1] - b[1]) - (a[3] + b[3]) / 2));

const nearest = (to: Part, among: readonly Part[], key: "rest" | "now"): Part | undefined => {
  let best: Part | undefined;
  let least = Infinity;
  for (const part of among) {
    const gap = between(to.rest, part[key]) + Math.hypot(to.rest[0] - part[key][0], to.rest[1] - part[key][1]) / 1000;
    if (gap < least) [best, least] = [part, gap];
  }
  return best;
};

/** How far the corner of a square reaches, as a share of half its side. 1 for a circle. */
const cornerOf = (shape: Shape) => {
  const round = Math.min(1, Math.min(...shape.slice(4)));
  return (1 - round) * Math.SQRT2 + round;
};

/** `inner` with its own corners, but only as large as fits into `outer`, and as near as that gets to its own place. */
function tuck(inner: Shape, outer: Shape): Shape {
  const fit = Math.min(1, cornerOf(outer) / cornerOf(inner));
  const width = Math.min(inner[2], outer[2] * fit);
  const height = Math.min(inner[3], outer[3] * fit);
  const place = (own: number, middle: number, room: number) => Math.min(middle + room, Math.max(middle - room, own));
  const [, , , , ...corners] = inner;
  return [place(inner[0], outer[0], (outer[2] * fit - width) / 2), place(inner[1], outer[1], (outer[3] * fit - height) / 2), width, height, ...corners];
}

const same = (a: Shape, b: Shape, by: number) => a.every((value, i) => Math.abs(value - b[i]!) <= (i < 4 ? by : 0.02));

const watchers = new Set<() => void>();
let page: MutationObserver | undefined;
/** Calls back when the page as a whole has turned round or taken another style, which moves items without a change of size. */
function watchPage(tell: () => void): () => void {
  if (!page) {
    page = new MutationObserver(() => watchers.forEach((each) => each()));
    page.observe(document.documentElement, { attributes: true, attributeFilter: ["dir", "class", "lang"] });
  }
  watchers.add(tell);
  return () => {
    watchers.delete(tell);
    if (watchers.size) return;
    page?.disconnect();
    page = undefined;
  };
}

/** The pane of glass under the items of a group, and all that moves in it. */
export class Flow {
  private readonly parts = new Map<HTMLElement, Part>();
  private ghosts: Part[] = [];
  private unions: Union[] = [];
  /** What is held, and what has been let go and still springs back. */
  private held: Held[] = [];
  /** Glass that is still fading, and whose it is. */
  private readonly fading = new Map<Sheet, readonly Part[]>();
  private sheet: Sheet | undefined;
  private readonly layer: HTMLDivElement;
  private readonly light: HTMLDivElement;
  /** The light of a press, and the level it is on its way to. */
  private lit = { level: 0, to: 0, x: 0, y: 0, radius: 48 };
  private ready = false;
  private over = false;
  private asked = false;
  private frame = 0;
  private last = 0;
  private changedAt = -Infinity;
  /** Whether the drops have moved since they were drawn in full. */
  private rough = false;
  private near = typeof IntersectionObserver === "undefined";
  private area: Area = { x: 0, y: 0, width: 0, height: 0 };
  private readonly undo: Array<() => void> = [];
  /** Ends the press that is going on. */
  private letGo: (() => void) | undefined;
  private readonly sizes: ResizeObserver | undefined;
  private readonly calm = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : undefined;

  private readonly root: HTMLElement;
  private readonly holder: HTMLElement;
  private readonly registry: Registry;
  private options: FlowOptions;

  constructor(root: HTMLElement, holder: HTMLElement, registry: Registry, options: FlowOptions) {
    this.root = root;
    this.holder = holder;
    this.registry = registry;
    this.options = options;
    this.layer = document.createElement("div");
    this.layer.className = options.classes.ghosts;
    this.layer.setAttribute("inert", "");
    this.light = document.createElement("div");
    this.light.className = options.classes.light;
    registry.changed = () => this.ask();
    if (typeof ResizeObserver !== "undefined") {
      this.sizes = new ResizeObserver(() => this.measure());
      this.sizes.observe(root);
      this.undo.push(() => this.sizes?.disconnect());
    }
    this.undo.push(
      onRefresh(() => {
        this.measure();
        this.redraw();
      }),
      watchPage(() => this.measure()),
    );
    if (!this.near) {
      const sight = new IntersectionObserver(
        (records) => {
          const seen = records[records.length - 1]!.isIntersecting;
          if (seen === this.near) return;
          this.near = seen;
          this.redraw();
        },
        { rootMargin: "160px" },
      );
      sight.observe(root);
      this.undo.push(() => sight.disconnect());
    }
    const down = (event: PointerEvent) => this.press(event);
    const key = (event: KeyboardEvent) => this.pressKey(event);
    // The glass scrolls with the group itself, but not with something in it.
    const scrolled = (event: Event) => event.target !== root && this.measure(true);
    const veiled = (event: Event) => {
      const part = this.parts.get(event.target as HTMLElement);
      if (!part) return;
      part.veiled = !!(event as CustomEvent<boolean>).detail;
      this.redraw();
    };
    root.addEventListener("scroll", scrolled, QUIET);
    root.addEventListener(VEILED, veiled, QUIET);
    root.addEventListener("pointerdown", down, QUIET);
    root.addEventListener("keydown", key, QUIET);
    this.undo.push(() => {
      root.removeEventListener("scroll", scrolled, QUIET);
      root.removeEventListener(VEILED, veiled, QUIET);
      root.removeEventListener("pointerdown", down, QUIET);
      root.removeEventListener("keydown", key, QUIET);
    });
    this.measure();
  }

  configure(options: FlowOptions): void {
    const before = this.options;
    this.options = options;
    if (before.classes.pane !== options.classes.pane || before.flip !== options.flip) {
      this.sheet?.remove();
      this.sheet = undefined;
    }
    this.redraw();
  }

  destroy(): void {
    this.over = true;
    this.undo.forEach((each) => each());
    this.letGo?.();
    this.clear();
    this.registry.changed = () => {};
  }

  /** Back to the panes the items have of their own. */
  private clear(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.root.removeAttribute(FLOWING_ATTRIBUTE);
    for (const part of this.parts.values()) this.bare(part);
    this.parts.clear();
    this.ghosts = [];
    this.unions = [];
    this.held = [];
    this.sheet?.remove();
    this.sheet = undefined;
    for (const sheet of this.fading.keys()) sheet.remove();
    this.fading.clear();
    this.holder.replaceChildren();
    this.layer.replaceChildren();
    this.ready = false;
  }

  /** Several items change in one commit. They are measured once, before the page is painted. */
  private ask(): void {
    if (this.asked) return;
    this.asked = true;
    queueMicrotask(() => {
      this.asked = false;
      if (this.registry.items.size || this.parts.size) this.measure();
    });
  }

  /** Takes what the group has done to an item off it. */
  private bare(part: Part): void {
    if (!part.own) return;
    this.putBack(part, 4);
    part.own = undefined;
    part.node.removeAttribute(MOVING_ATTRIBUTE);
    restsAt(part.node);
  }

  /** The first `count` of the properties are as the page has written them. */
  private putBack({ node, own }: Part, count: number): void {
    WRITTEN.slice(0, count).forEach((name, i) => {
      if (own?.[i]) node.style.setProperty(name, own[i]);
      else node.style.removeProperty(name);
    });
  }

  private readonly shapeOf = (node: HTMLElement, left: number, top: number, unit: number): Shape | undefined => {
    const box = node.getBoundingClientRect();
    const width = box.width / unit;
    const height = box.height / unit;
    if (width < 1 || height < 1) return undefined;
    const half = Math.min(width, height) / 2;
    const corners = cornersOf(node, width).map((corner) => Math.min(corner, Math.max(width, height)) / half) as [number, number, number, number];
    return [(box.left - left) / unit + width / 2, (box.top - top) / unit + height / 2, width, height, ...corners];
  };

  /** Where on the screen the places in the group are counted from, and how large a px of it is there. */
  private origin(): { left: number; top: number; unit: number } {
    const { root } = this;
    const frame = root.getBoundingClientRect();
    const unit = frame.width / root.offsetWidth || 1;
    return { left: frame.left + (root.clientLeft - root.scrollLeft) * unit, top: frame.top + (root.clientTop - root.scrollTop) * unit, unit };
  }

  /** A place in the group as one on the screen. */
  private edgesOf([x, y, width, height]: Shape): Edges {
    const { left, top, unit } = this.origin();
    return { left: left + (x - width / 2) * unit, top: top + (y - height / 2) * unit, right: left + (x + width / 2) * unit, bottom: top + (y + height / 2) * unit };
  }

  /** Looks where the items are and sends the glass there. When they have `scrolled` it comes along at once. */
  private measure(scrolled = false): void {
    const { root, registry } = this;
    if (this.over) return;
    if (!root.isConnected || !root.getClientRects().length) {
      if (this.ready) this.clear();
      return;
    }
    // Where an item is without us. All is written first and read afterwards.
    const moved = [...this.parts.values()].filter((part) => part.own);
    for (const part of moved) this.putBack(part, 2);
    const { left, top, unit } = this.origin();
    const found = new Map<HTMLElement, Shape>();
    for (const node of registry.items.keys()) {
      const shape = node.isConnected ? this.shapeOf(node, left, top, unit) : undefined;
      if (shape) found.set(node, shape);
    }
    const now = performance.now();
    const motion = this.ready && !this.calm?.matches && this.near;
    const entering: Part[] = [];
    const leaving: Part[] = [];
    let changed = false;
    let still = true;

    for (const [node, part] of this.parts) {
      if (found.has(node)) continue;
      this.parts.delete(node);
      this.sizes?.unobserve(node);
      this.bare(part);
      leaving.push(part);
    }
    for (const [node, shape] of found) {
      const union = registry.items.get(node)!.union;
      const part = this.parts.get(node);
      if (!part) {
        const fresh: Part = { node, union, rest: shape, now: [...shape], speed: [0, 0, 0, 0, 0, 0, 0, 0], curve: 2, clear: 1, clearing: 0, leaving: false, veiled: false, host: undefined, changed: now, stream: 0, own: undefined };
        fresh.curve = Math.max(...curvesOf(node));
        this.parts.set(node, fresh);
        this.sizes?.observe(node, { box: "border-box" });
        entering.push(fresh);
        continue;
      }
      part.curve = Math.max(...curvesOf(node));
      if (part.union !== union) changed = true;
      part.union = union;
      if (same(part.rest, shape, 0.05)) continue;
      changed = true;
      part.stream = now - part.changed < STREAM ? part.stream + 1 : 0;
      part.changed = now;
      const near = same(part.rest, shape, STEP);
      if (scrolled) for (const i of [0, 1]) part.now[i]! += shape[i]! - part.rest[i]!;
      part.rest = shape;
      if (scrolled) continue;
      if (!motion || (part.clear > 0.99 && (near || part.stream > 1))) {
        part.now = [...shape];
        part.speed.fill(0);
      } else still = false;
    }
    if (!entering.length && !leaving.length && !changed && this.ready) {
      // Nothing for us. What has been taken off is put back.
      for (const part of moved) this.dress(part);
      return;
    }
    this.changedAt = now;
    this.join(entering, motion);
    if (motion) {
      if (entering.length || leaving.length) {
        still = false;
        // The light of the press that has set them off goes along with them.
        if (this.lit.level > 0) this.lit.level = 1;
      }
      this.leave(leaving, entering);
      this.enter(entering, leaving);
    } else if (this.ready && this.near) this.fade(entering, leaving);
    else this.ghosts = [];
    if (!this.ready) {
      this.holder.append(this.layer);
      root.setAttribute(FLOWING_ATTRIBUTE, "");
      this.ready = true;
    }
    this.reach();
    this.rough = true;
    for (const part of [...this.parts.values(), ...this.ghosts]) this.dress(part);
    // What only follows is drawn finely once it has stopped, and what has not moved at once.
    if (still && !changed) this.rest();
    else this.draw(true);
    this.run();
  }

  /** Brings the unions in line with what the items say. */
  private join(entering: readonly Part[], motion: boolean): void {
    const wanted = new Map<string, Part[]>();
    for (const part of this.parts.values()) if (part.union !== undefined) wanted.set(part.union, [...(wanted.get(part.union) ?? []), part]);
    const next: Union[] = [];
    for (const [key, parts] of wanted) {
      const before = this.unions.find((union) => union.key === key && union.parts.some((part) => parts.includes(part)));
      const gone = before ? before.parts.filter((part) => !this.parts.has(part.node)) : [];
      const left = before?.parts.some((part) => this.parts.has(part.node) && !parts.includes(part));
      const newcomers = parts.filter((part) => !entering.includes(part) && !before?.parts.includes(part));
      if (before && !left && !newcomers.length) {
        before.parts = [...parts, ...gone];
        before.to = 1;
        next.push(before);
        continue;
      }
      // What lay in one piece of glass before does not have to flow together again.
      const old = parts.filter((part) => !entering.includes(part));
      const inside = this.unions.some((union) => union.whole > 0.99 && old.every((part) => union.parts.includes(part)));
      const whole = !motion || old.length < 2 || inside ? 1 : 0;
      next.push({ key, parts: [...parts], whole, speed: 0, to: 1 });
    }
    if (motion) {
      for (const union of this.unions) {
        if (next.includes(union) || union.whole < 0.01) continue;
        const stay = union.parts.filter((part) => this.parts.has(part.node));
        // Drops that go on into a larger one stay together until that is there, and so do those that all leave.
        const larger = stay.length ? next.find((other) => other.to === 1 && stay.every((part) => other.parts.includes(part))) : undefined;
        union.to = larger || !stay.length ? 1 : 0;
        if (larger?.whole === 1) larger.parts.push(...union.parts.filter((part) => !larger.parts.includes(part)));
        else next.push(union);
      }
    }
    this.unions = next;
  }

  /** `from`, and those of `parts` that one gets to from there without a large gap on the way. */
  private reached(from: readonly Part[], parts: readonly Part[]): ReadonlySet<Part> {
    const wet = new Set(from);
    const place = (part: Part) => (part.leaving ? part.now : part.rest);
    const near = (part: Part) => [...wet].some((other) => between(place(part), place(other)) <= this.options.spacing * REACH);
    for (let before = -1; before < wet.size; ) {
      before = wet.size;
      for (const part of parts) if (!wet.has(part) && near(part)) wet.add(part);
    }
    return wet;
  }

  /** Lets items come out of the glass that is there already. */
  private enter(entering: Part[], leaving: readonly Part[]): void {
    const settled = [...this.parts.values()].filter((part) => !entering.includes(part));
    const sources = settled.length ? settled : this.ghosts.filter((ghost) => ghost.leaving);
    const wet = this.reached(sources, entering);
    for (const part of entering) {
      // It has been here a moment ago and is still on its way out: it turns round where it is.
      const former = this.ghosts.find((ghost) => !leaving.includes(ghost) && same(ghost.rest, part.rest, 1));
      if (former) {
        const { now, speed, clear, clearing } = former;
        Object.assign(part, { now, speed, clear, clearing });
        this.drop(former);
        continue;
      }
      part.clear = 0;
      // It takes the place of one that goes: the glass stays, and only what is in it changes.
      const last = leaving.find((ghost) => ghost.host === part && same(ghost.rest, part.rest, 1));
      if (last) {
        part.now = [...last.now];
        part.speed = [...last.speed];
        continue;
      }
      const source = wet.has(part) ? nearest(part, sources, "now") : undefined;
      if (source) part.now = tuck(part.rest, source.now);
      else {
        part.now = [...part.rest];
        part.now[2] *= 0.2;
        part.now[3] *= 0.2;
      }
    }
  }

  /** Lets items go into the glass that stays. A copy of each takes its place, as React has removed it already. */
  private leave(leaving: Part[], entering: Part[]): void {
    const stay = [...this.parts.values()].filter((part) => !entering.includes(part));
    const hosts = stay.length ? stay : entering;
    const wet = this.reached(hosts, leaving);
    for (const part of leaving) {
      const heir = entering.find((each) => same(each.rest, part.rest, 1));
      part.host = heir ?? (wet.has(part) ? nearest(part, hosts, "rest") : undefined);
      // What it was in one piece with goes elsewhere.
      if (heir) for (const union of this.unions) union.parts = union.parts.filter((each) => each !== part);
      this.haunt(part);
    }
    // A host that has left itself.
    for (const ghost of this.ghosts) if (ghost.host?.leaving) ghost.host = ghost.host.host;
  }

  private haunt(part: Part): void {
    const copy = part.node.cloneNode(true) as HTMLElement;
    for (const node of [copy, ...copy.querySelectorAll("*")]) {
      // Nothing may be found twice, or play, load or belong to a form a second time.
      for (const name of ["id", "name", "for", "autofocus", "hidden", "aria-live", "data-testid"]) node.removeAttribute(name);
      if (node.matches("iframe,video,audio,object,embed,script")) node.remove();
    }
    const [x, y, width, height] = part.rest;
    const { style } = copy;
    for (const [name, value] of Object.entries({ left: x - width / 2, top: y - height / 2, width, height })) style.setProperty(name, `${value}px`);
    for (const name of ["right", "bottom", "transform"]) style.removeProperty(name);
    this.layer.append(copy);
    part.node = copy;
    part.leaving = true;
    this.ghosts.push(part);
  }

  /** For readers who want no motion: glass of its own for what comes and what goes, which fades. */
  private fade(entering: readonly Part[], leaving: readonly Part[]): void {
    for (const ghost of this.ghosts) this.drop(ghost);
    for (const part of leaving) this.haunt(part);
    this.ghosts = [];
    this.reach([...entering, ...leaving]);
    const { area } = this;
    const show = (parts: readonly Part[], opacity: number[]) => {
      if (!parts.length) return;
      const sheet = new Sheet(this.holder, this.options.classes);
      this.holder.append(this.layer);
      this.fading.set(sheet, parts);
      sheet.draw(createField(parts.map((part) => ({ drops: [this.dropOf(part)], whole: 1 })), 0), area, false, this.lens(area), this.side());
      // The filter is on what fades, so the glass does not lose the page on the way.
      const faded = [sheet.pane, sheet.shade, ...parts.map((part) => part.node)];
      const runs = faded.map((node) => node.animate?.({ opacity }, { duration: FADE, fill: "both", easing: "ease" }));
      const done = () => {
        if (!this.fading.delete(sheet)) return;
        sheet.remove();
        for (const run of runs) run?.cancel();
        for (const part of parts) if (part.leaving) part.node.remove();
        this.redraw();
      };
      if (runs[0]) runs[0].onfinish = done;
      else done();
    };
    show(entering, [0, 1]);
    show(leaving, [1, 0]);
  }

  /** Makes room for the glass on all of its way. */
  private reach(more: readonly Part[] = []): void {
    let [x, y, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const part of [...this.parts.values(), ...this.ghosts, ...more]) {
      for (const [cx, cy, width, height] of [part.rest, part.now]) {
        x = Math.min(x, cx - width / 2);
        y = Math.min(y, cy - height / 2);
        right = Math.max(right, cx + width / 2);
        bottom = Math.max(bottom, cy + height / 2);
      }
    }
    const room = this.moves() ? ROOM : MARGIN;
    x = Math.floor(x - room);
    y = Math.floor(y - room);
    this.area = { x, y, width: Math.ceil(right + room - x), height: Math.ceil(bottom + room - y) };
  }

  private dropOf(part: Part, [x, y, w, h, ...round]: Shape = part.now): Drop {
    const width = Math.max(0, w);
    const height = Math.max(0, h);
    const corners = round.map((corner) => (Math.max(0, corner) * Math.min(width, height)) / 2) as unknown as Corners;
    const { bezel } = rimOf(Math.max(1, width), Math.max(1, height), this.options.lens ?? {});
    return { x: x - width / 2, y: y - height / 2, width, height, corners, curve: part.curve, bezel };
  }

  /** The shorter side of the largest drop. */
  private readonly side = (): number => Math.max(0, ...[...this.parts.values()].map(({ rest }) => Math.min(rest[2], rest[3])));

  /** What the lens is like, or null where there is none to be had. */
  private lens({ width, height }: Area): LensOptions | null {
    if (!this.options.lens || !this.near || !supportsLens() || !width || !height) return null;
    return isPlain(this.sheet?.pane ?? this.holder) ? null : this.options.lens;
  }

  private moves(): boolean {
    return (
      this.ghosts.length > 0 ||
      this.held.length > 0 ||
      this.unions.some((union) => union.whole !== union.to) ||
      [...this.parts.values()].some((part) => part.clear !== 1 || part.now.some((value, i) => value !== part.rest[i]))
    );
  }

  /** The drops as they are now, with the swelling of those that are held. */
  private clusters(): Cluster[] {
    const shapes = new Map<Part, Drop>();
    const late = new Set([...this.fading.values()].flat());
    const all = [...this.parts.values(), ...this.ghosts].filter((part) => !late.has(part) && !part.veiled);
    for (const part of all) shapes.set(part, this.dropOf(part, this.swollen(part)));
    const lone = new Set(all);
    const out: Cluster[] = [];
    for (const { parts, whole } of this.unions) {
      const drops = parts.filter((part) => shapes.has(part)).map((part) => shapes.get(part)!);
      if (!drops.length) continue;
      for (const part of parts) lone.delete(part);
      out.push({ drops, whole });
    }
    for (const part of lone) out.push({ drops: [shapes.get(part)!], whole: 1 });
    return out;
  }

  private middleOf(parts: readonly Part[]): Drop {
    return around(parts.map((part) => this.dropOf(part)));
  }

  private swollen(part: Part): Shape {
    if (part.clear < 1) {
      // On its way through the other drop it is a little fuller.
      const more = SWELL * 4 * part.clear * (1 - part.clear) * Math.min(part.now[2], part.now[3]);
      const [x, y, width, height, ...corners] = part.now;
      return [x, y, width + more, height + more, ...corners];
    }
    const held = this.held.find((each) => each.parts.includes(part));
    if (!held) return part.now;
    const [x, y, wide, high] = held.now;
    const box = this.middleOf(held.parts);
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    const [ox, oy, width, height, ...corners] = part.now;
    return [cx + (ox - cx) * wide + x, cy + (oy - cy) * high + y, width * wide, height * high, ...corners];
  }

  /** Keeps what is in an item over its glass. */
  private dress(part: Part): void {
    const { node, rest, clear, leaving } = part;
    const shape = this.swollen(part);
    const at = shape.every((value, i) => i > 3 || Math.abs(value - rest[i]!) < 0.01);
    if (at && clear === 1 && !leaving) return this.bare(part);
    const { style } = node;
    if (!part.own) {
      part.own = WRITTEN.map((name) => style.getPropertyValue(name));
      node.setAttribute(MOVING_ATTRIBUTE, "");
      restsAt(node, () => this.edgesOf(part.rest));
    }
    style.translate = `${(shape[0] - rest[0]).toFixed(2)}px ${(shape[1] - rest[1]).toFixed(2)}px`;
    // What was there before keeps its size, and what comes and goes fits into its drop.
    const wide = part.now[2] ? shape[2] / part.now[2] : 1;
    const high = part.now[3] ? shape[3] / part.now[3] : 1;
    const fit = clear === 1 ? 1 : 1 + (Math.min(1.1, Math.max(0.3, Math.min(part.now[2] / rest[2], part.now[3] / rest[3]))) - 1) * Math.min(1, (1 - clear) * 6);
    style.scale = `${(fit * wide).toFixed(4)} ${(fit * high).toFixed(4)}`;
    const [, , filter = "", opacity = ""] = part.own;
    style.filter = clear === 1 ? filter : `${filter} blur(${((1 - clear) * BLUR).toFixed(2)}px)`.trim();
    style.opacity = clear === 1 ? opacity : (clear * (Number.parseFloat(opacity) || 1)).toFixed(3);
  }

  private run(): void {
    if (this.frame || this.over) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private readonly tick = (now: number): void => {
    this.frame = 0;
    const seconds = Math.min(0.05, Math.max(0, now - this.last) / 1000);
    this.last = now;
    const moving = this.step(seconds);
    const lit = this.glow(seconds * 1000);
    // With a lens the light is in its map.
    if (moving || (lit && this.sheet?.bends)) {
      this.rough = true;
      this.draw(true);
    } else if (this.rough && now - this.changedAt > SETTLE) this.rest();
    if (moving || lit || this.rough) this.frame = requestAnimationFrame(this.tick);
  };

  /** Moves everything on. Returns whether something has moved. */
  private step(seconds: number): boolean {
    let moving = false;
    const go = (from: number, to: number, speed: number, spring: Spring, close: number): [number, number] => {
      if (from === to && speed === 0) return [to, 0];
      moving = true;
      const next = springAt(from, to, speed, seconds, spring);
      return Math.abs(next[0] - to) < close && Math.abs(next[1]) < close * 20 ? [to, 0] : next;
    };
    for (const union of this.unions) [union.whole, union.speed] = go(union.whole, union.to, union.speed, PLACE, 0.004);
    this.unions = this.unions.filter((union) => union.to === 1 || union.whole > 0);
    // One that has gone on into a larger one.
    this.unions = this.unions.filter((union) => !this.unions.some((other) => other !== union && other.whole === 1 && other.parts.length > union.parts.length && union.parts.every((part) => other.parts.includes(part))));
    for (const part of [...this.parts.values(), ...this.ghosts]) {
      const to = part.leaving ? this.end(part) : part.rest;
      let busy = false;
      for (let i = 0; i < 8; i++) {
        const [value, speed] = go(part.now[i]!, to[i]!, part.speed[i]!, i < 2 ? PLACE : SIZE, i < 4 ? 0.08 : 0.01);
        part.now[i] = value;
        part.speed[i] = speed;
        busy ||= value !== to[i];
      }
      [part.clear, part.clearing] = go(part.clear, part.leaving ? 0 : 1, part.clearing, PLACE, 0.01);
      if (part.leaving && ((!busy && part.clear === 0) || (part.clear < 0.03 && this.inside(part)))) {
        this.drop(part);
      }
    }
    this.unions = this.unions.filter((union) => union.parts.length > 0);
    for (const held of this.held) {
      const springs = held.let ? RELEASE : PRESS;
      for (let i = 0; i < 4; i++) [held.now[i], held.speed[i]] = go(held.now[i]!, held.to[i]!, held.speed[i]!, i < 2 ? springs.place : springs.size, i < 2 ? 0.08 : 0.001);
    }
    const before = this.held.length;
    this.held = this.held.filter((held) => !held.let || held.now.some((value, i) => value !== held.to[i]));
    if (this.held.length < before) moving = true;
    if (moving) for (const part of [...this.parts.values(), ...this.ghosts]) this.dress(part);
    return moving;
  }

  /** One that has left is gone for good. */
  private drop(ghost: Part): void {
    ghost.node.remove();
    this.ghosts = this.ghosts.filter((each) => each !== ghost);
    for (const union of this.unions) union.parts = union.parts.filter((each) => each !== ghost);
  }

  /** Where one that is leaving ends. */
  private end(part: Part): Shape {
    if (part.host) return tuck(part.rest, part.host.rest);
    const [x, y, , , ...corners] = part.rest;
    return [x, y, 0, 0, ...corners];
  }

  /** Whether a ghost lies in the glass of its host, where its own can go without a trace. */
  private inside({ now, host }: Part): boolean {
    if (!host) return Math.min(now[2], now[3]) < 1;
    return [0, 1].every((i) => Math.abs(now[i]! - host.now[i]!) + now[i + 2]! / 2 <= host.now[i + 2]! / 2 + 0.3);
  }

  /** Draws the glass anew where it stands, for instance after a setting has changed. */
  private redraw(): void {
    if (!this.ready || this.over) return;
    this.reach();
    if (this.moves()) this.draw(true);
    else this.rest();
  }

  private rest(): void {
    this.rough = false;
    this.reach();
    this.draw(false);
  }

  private draw(moving: boolean): void {
    if (!this.sheet) {
      const { classes, flip } = this.options;
      this.sheet = new Sheet(this.holder, classes, flip === undefined ? undefined : { host: this.root, flip, size: this.side });
      this.sheet.pane.append(this.light);
      this.holder.append(this.layer);
    }
    const { area, sheet } = this;
    if (!Number.isFinite(area.width)) {
      sheet.node.style.display = "none";
      return;
    }
    sheet.node.style.removeProperty("display");
    const clusters = this.clusters();
    sheet.draw(createField(clusters, this.options.spacing), area, moving, this.lens(area), this.side(), this.lit);
    this.placeLight();
  }

  /** Lets the light come or go. Returns whether it has changed. */
  private glow(passed: number): boolean {
    const { lit } = this;
    if (lit.level === lit.to) return false;
    lit.level += (lit.to - lit.level) * (1 - Math.exp(-passed / (lit.to > lit.level ? RISE : DIM)));
    if (Math.abs(lit.to - lit.level) < 0.01) lit.level = lit.to;
    this.placeLight();
    return true;
  }

  /** Lays the light over the glass, where there is no lens to take it up. */
  private placeLight(): void {
    const { level, x, y, radius } = this.lit;
    this.light.toggleAttribute("data-lit", level > 0);
    if (level === 0) return;
    this.light.style.opacity = level.toFixed(3);
    this.light.style.setProperty("--mulbit-glass-group-light", `circle ${radius.toFixed(1)}px at ${(x - this.area.x).toFixed(1)}px ${(y - this.area.y).toFixed(1)}px`);
  }

  private partAt(event: Event): Part | undefined {
    const [target] = event.composedPath();
    if (!(target instanceof Element) || target.closest(DISABLED) || !target.closest(PRESSABLE)) return undefined;
    for (const step of event.composedPath()) {
      const part = this.parts.get(step as HTMLElement);
      if (part) return part;
    }
    return undefined;
  }

  /** From the moment an item is pressed until `letGo` is called, which ends `signal` too. `follow` is for when the pointer has gone on. */
  private hold(part: Part, x: number, y: number, finger: boolean): { follow: (x: number, y: number) => void; signal: AbortSignal } {
    const since = performance.now();
    const press = new AbortController();
    const union = this.unions.find((each) => each.to === 1 && each.parts.includes(part));
    const parts = (union?.parts ?? [part]).filter((each) => !each.leaving);
    const { left, top, unit } = this.origin();
    const box = this.middleOf(parts);
    // It may still be springing back from the last time.
    const last = this.held.find((each) => each.parts.includes(part));
    const held: Held = { parts, now: last?.now ?? [0, 0, 1, 1], speed: last?.speed ?? [0, 0, 0, 0], to: [0, 0, 1, 1], let: false };
    const calm = this.calm?.matches;
    const follow = (toX: number, toY: number) => {
      const strength = calm ? 0 : 1;
      held.to = shapeOf({ width: box.width, height: box.height, x: (toX - x) / unit, y: (toY - y) / unit, finger, strength });
      Object.assign(this.lit, { to: HELD, x: (toX - left) / unit, y: (toY - top) / unit });
      this.rough = true;
      this.run();
    };
    this.lit.radius = Math.max(48, 1.1 * Math.min(box.width, 160));
    follow(x, y);
    this.lit.to = 1;
    this.held = this.held.filter((each) => each !== last);
    if (!calm) this.held.push(held);
    this.reach();

    this.letGo = () => {
      press.abort();
      this.letGo = undefined;
      const release = () => {
        held.to = [0, 0, 1, 1];
        held.let = true;
        // By then something else may be held, and lit.
        if (!this.letGo) this.lit.to = 0;
        this.run();
      };
      const wait = LEAST - (performance.now() - since);
      if (wait > 0) setTimeout(release, wait);
      else release();
    };
    const { signal } = press;
    // While another window is in front, nothing is heard of a release.
    this.root.ownerDocument.defaultView?.addEventListener("blur", this.letGo, { signal });
    return { follow, signal };
  }

  private press(event: PointerEvent): void {
    if (event.button > 0 || !event.isPrimary) return;
    this.letGo?.();
    const part = this.partAt(event);
    if (!part) return;
    const { follow, signal } = this.hold(part, event.clientX, event.clientY, event.pointerType !== "mouse");
    const on = (other: PointerEvent) => {
      if (other.pointerId !== event.pointerId) return;
      // A mouse without a button was let go where the page could not see it.
      if (other.type !== "pointermove" || (other.pointerType === "mouse" && other.buttons === 0)) this.letGo?.();
      else follow(other.clientX, other.clientY);
    };
    for (const name of ["pointermove", "pointerup", "pointercancel"] as const) this.root.ownerDocument.addEventListener(name, on, { ...QUIET, signal });
  }

  private pressKey(event: KeyboardEvent): void {
    if (event.repeat || (event.key !== "Enter" && event.key !== " ")) return;
    this.letGo?.();
    const part = this.partAt(event);
    if (!part) return;
    const { left, top, width, height } = part.node.getBoundingClientRect();
    const { signal } = this.hold(part, left + width / 2, top + height / 2, false);
    this.root.ownerDocument.addEventListener("keyup", () => this.letGo?.(), { ...QUIET, signal });
  }
}
