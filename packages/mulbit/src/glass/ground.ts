import { onRefresh } from "./attach.ts";
import { readAtOnce, whenLoaded } from "./paint.ts";
import { forgetSurfaces, forgetTrail, type Ground, senseGround, startLook, stirUp } from "./sense.ts";
import { PLAIN_QUERIES } from "./support.ts";
import { isNear, seeAhead, seesIntoBoxes, sizes } from "./together.ts";

/** Milliseconds between two looks while the page scrolls. */
const SCROLL = 100;
/** The same after the document has changed, which some pages do all the time. */
const CHANGE = 240;
/** Milliseconds between two looks at a pane that lies over a video or a canvas. */
const FILM = 1000;
/** Milliseconds after which all panes are looked at while something goes on changing that lies behind none of them. */
const DOUBT = 4000;
/** More elements than this that have changed are not told apart. */
const MANY = 300;
/** Milliseconds of looking in one frame. The panes that are left come in the next one. */
const SLICE = 2;
/** Looking takes no more than one part in this many of the time, unless that would keep it waiting for longer than `PATIENCE` ms. */
const SPARE = 16;
const PATIENCE = 320;
const NEAR = 240;

/**
 * Darker than the first is dark, brighter than the second is light. In between it stays what it was. So light glass
 * never has to carry letters over anything darker than the first, once it has been seen, nor dark glass over anything
 * brighter than the second.
 */
export const DARK = 0.34;
export const LIGHT = 0.47;
/** At least this much has to be known. */
const SURE = 0.6;

export interface GroundView extends Ground {
  /** Whether it is dark. Undefined when it is neither, or when too little of it is known. */
  dark: boolean | undefined;
  /** Enough of it is known to go by. */
  known: boolean;
  /** The element has just come on the screen, so nobody has seen what it was before. */
  fresh: boolean;
}

interface Watch {
  node: Element;
  own: Element;
  tell(ground: GroundView): void;
  /** Less than `NEAR` px from the screen, so it may be on it in the next frame. */
  near: boolean;
  /** The way it was judged last, for the space between dark and light. */
  dark: boolean | undefined;
  /** It has been looked at since it is on the screen. */
  known: boolean;
  /** Nothing of it was on the screen until now. */
  away: boolean;
  /** Something under it was still being loaded then. */
  pending: boolean;
  /** Something under it changes without any event. */
  moving: boolean;
}

const watches = new Map<Element, Set<Watch>>();
/** What has been watched for, and where its own styles put it. It says nothing about what lies behind it. */
const hosts = new WeakMap<Element, string>();
let sight: IntersectionObserver | undefined;
let stop: (() => void) | undefined;

function judge(watch: Watch, ground: Ground): GroundView {
  const fresh = watch.away;
  watch.known = true;
  watch.away = false;
  let dark: boolean | undefined;
  const known = ground.sure >= SURE;
  if (known) dark = ground.brightness < DARK ? true : ground.brightness > LIGHT ? false : watch.dark;
  watch.pending = ground.pending;
  watch.moving = ground.moving;
  if (!ground.pending) watch.dark = dark;
  return { ...ground, dark, known, fresh };
}

/** What is to be looked at, the longest waiting first. */
const waiting = new Set<Watch>();
/** The time of the next round. */
let due = Infinity;
let timer: ReturnType<typeof setTimeout> | undefined;
let frame = 0;
/** All of them are to be looked at then, and not only those that something has changed behind. */
let whole = false;
/** What was due begins in the next frame. */
let begins = false;
/** What was due is being looked at, and not only some that could not wait. */
let round = false;
let last = -Infinity;
/** Milliseconds the last round took. */
let cost = 0;
let scrolledAt = -Infinity;
/** Something in this round was only looked at in part, as the page was passing by. */
let hurried = false;

/**
 * Asks for a look, `gap` ms after the last one at the earliest. Always in a frame, where the layout is ready. At all
 * panes, or else only at those that have to do with what has been stirred.
 */
export function lookAgain(gap: number, atAll = true): void {
  whole ||= atAll;
  const at = Math.max(performance.now(), last + Math.max(gap, Math.min(cost * SPARE, PATIENCE)));
  if (at >= due) return;
  due = at;
  clearTimeout(timer);
  const wait = at - performance.now();
  if (wait > 4) timer = setTimeout(begin, wait);
  else begin();
}

const all = function* () {
  for (const set of watches.values()) yield* set;
};
const near = function* (which: (watch: Watch) => boolean = () => true) {
  for (const watch of all()) if (watch.near && which(watch)) yield watch;
};
function wake(which: (watch: Watch) => boolean): void {
  for (const watch of near(which)) waiting.add(watch);
  if (waiting.size) nextFrame();
}
function begin(): void {
  cost = 0;
  round = begins = true;
  // Even when there is nothing near, or the round would never end.
  nextFrame();
}
const nextFrame = () => {
  frame ||= requestAnimationFrame(look);
};

function look(): void {
  cancelAnimationFrame(frame);
  frame = 0;
  const start = performance.now();
  const hasty = start - scrolledAt < SCROLL;
  hurried ||= hasty;
  startLook();
  if (stirred.size) sift();
  if (begins) {
    for (const watch of whole ? near() : concerned) waiting.add(watch);
    concerned.clear();
    whole = begins = false;
    due = Infinity;
  }
  const views: Array<[Watch, GroundView]> = [];
  // What nobody has looked at yet comes first.
  for (const watch of [...waiting].sort((one, other) => Number(one.known) - Number(other.known))) {
    // Before the first look nothing has been painted yet, so it is worth to wait for.
    readAtOnce(!watch.known);
    if (watch.known && performance.now() - start > SLICE) break;
    waiting.delete(watch);
    if (!watch.near || !watch.node.isConnected) continue;
    const ground = senseGround(watch.node, watch.own, hasty && watch.known);
    // What was on it before is worth nothing once it comes back.
    if (ground === null) [watch.known, watch.away] = [false, true];
    if (ground) views.push([watch, judge(watch, ground)]);
  }
  if (round) {
    last = performance.now();
    cost += last - start;
  }
  if (waiting.size) nextFrame();
  else {
    round = false;
    // Once more, and all of it when the page has come to rest by then.
    if (hurried) lookAgain(SCROLL);
    hurried = false;
  }
  // Everything has been read before anything is written.
  for (const [watch, view] of views) watch.tell(view);
  if (views.some(([, view]) => view.moving) && !document.hidden) film ??= setTimeout(lookAtFilms, FILM);
}

let film: ReturnType<typeof setTimeout> | undefined;
/** The others would have been told of a change. */
function lookAtFilms(): void {
  film = undefined;
  wake((watch) => watch.moving);
}

/** What has changed in itself, for all one can tell, with the inline style it had, where it is that which has changed. */
const stirred = new Map<Element, string | null | undefined>();
/** The time from which on everything is read anew. */
let forgotten = -Infinity;
let doubt: ReturnType<typeof setTimeout> | undefined;

function forget(): void {
  forgetSurfaces();
  stirred.clear();
  clearTimeout(doubt);
  doubt = undefined;
  forgotten = performance.now();
}

/** Properties that change nothing outside of an element and what is in it. Its height or its margin would push others away. */
const WITHIN =
  /^(?:-webkit-)?(?:(?:.+-)?color$|transform|translate|rotate|scale|offset|perspective|top|right|bottom|left|inset|z-index|opacity|visibility|background|fill|stroke|filter|backdrop|mask|clip|box-shadow|text-shadow|text-decoration|outline|border.+radius|cursor|pointer-events|touch-action|user-select|transition|will-change|--mulbit-)/;
/** Those that move it. */
const MOVES = /^(?:transform|translate|rotate|scale|offset|top|right|bottom|left|inset)/;

let scratch: CSSStyleDeclaration | undefined;
/** Whether another inline style has changed nothing outside of its element. */
function isWithin(node: Element, was: string | null): boolean {
  if (node.getAttribute("style") === was) return true;
  const after = (node as HTMLElement).style;
  if (!after) return false;
  const before = (scratch ??= document.createElement("i").style);
  before.cssText = was ?? "";
  const names = [...Array.from(before), ...Array.from(after)].filter((name) => before.getPropertyValue(name) !== after.getPropertyValue(name));
  // Nothing to be seen of it: a shorthand with a variable in it, or a name this browser does not know.
  if (!names.length) return false;
  // What is out of the flow pushes nothing.
  return names.every((name) => WITHIN.test(name)) || (!names.includes("position") && /absolute|fixed/.test(getComputedStyle(node).position));
}

/** The panes that have to do with it, and are looked at when the next look is due. */
const concerned = new Set<Watch>();
/** Finds them. In a frame, where one can ask where everything is, and before anything is believed that was known. */
function sift(): void {
  const isApart = [...stirred].every(([node, was]) => was === undefined || isWithin(node, was));
  const concerns = isApart ? stirUp(new Set(stirred.keys())) : undefined;
  if (concerns) for (const watch of near(({ node, own }) => concerns(node, own))) concerned.add(watch);
  else {
    forget();
    whole = true;
  }
  stirred.clear();
}

/** Everything may have changed. */
function changed(): void {
  forget();
  lookAgain(CHANGE);
}

/**
 * An element has changed in itself, and only the panes that have to do with it look again. Unless that is `sure`, all of
 * them do as well, as much in CSS hangs together, but not over and over while it goes on.
 */
function stir(node: Element, sure: boolean, was?: string | null): void {
  if (was === undefined ? !stirred.has(node) : stirred.get(node) === undefined) stirred.set(node, was);
  lookAgain(CHANGE, false);
  const wait = forgotten + DOUBT - performance.now();
  // There are no frames while nobody sees the page, and it may go on changing.
  if (stirred.size > MANY || (!sure && wait <= 0)) changed();
  else if (!sure) doubt ??= setTimeout(changed, wait);
}

/** Looks again as soon as it can, and believes nothing it knew. */
function refreshGround(): void {
  if (!stop) return;
  forget();
  lookAgain(0);
}

/** The page has another theme. No pane is to be seen in the wrong one, not even for a frame, so all of them are looked at in the next. */
function startAnew(): void {
  for (const watch of all()) watch.known = false;
  last = -Infinity;
  refreshGround();
}

/** Attributes that can change what is around an element, or bring another picture. */
const WIDE = new Set(["class", "src", "srcset", "hidden", "open", "data-mulbit-ground", "data-mulbit-transparency", "data-mulbit-contrast"]);
/** What glass changes on itself is no news. */
const isOurs = (node: Element) => node.closest(".mulbit-glass,.mulbit-glass-group__holder,[data-mulbit-lenses]") !== null || hosts.has(node);
/** The drawing that a shape is in. It is taken as one, and nothing in it pushes others away. */
const drawingOf = (node: Node) => (node as Partial<SVGElement>).ownerSVGElement;
const elementOf = (node: Node) => (node instanceof Element ? node : node.parentElement);
/** In the head only the style sheets are of interest, and not the title of the page. */
const isDressed = ({ target, addedNodes, removedNodes }: MutationRecord) =>
  [target, ...Array.from(addedNodes), ...Array.from(removedNodes)].some((node) => elementOf(node)?.matches("style,link,meta[name=color-scheme]"));

/** What an element says about its own place. Glass writes nothing there but custom properties. */
const placeOf = (node: Element) => {
  const { style } = node as HTMLElement;
  return [node.className, ...Array.from(style).filter((name) => !name.startsWith("--")).map((name) => `${name}:${style.getPropertyValue(name)}`)].join(";");
};
/** The page has given a pane another place, such as one that is dragged. */
const hasMoved = ({ target, attributeName }: MutationRecord): boolean => {
  if (attributeName !== "class" && attributeName !== "style") return false;
  const was = hosts.get(target as Element);
  if (was === undefined) return false;
  const place = placeOf(target as Element);
  hosts.set(target as Element, place);
  return place !== was;
};

/** What an animation changes, by its name. */
const keyframes = new Map<string, string[]>();
/** Asked when it begins: once it has ended nobody knows. */
const begun = ({ target, animationName }: AnimationEvent) => {
  if (keyframes.has(animationName) || !(target instanceof Element)) return;
  const animation = target.getAnimations?.({ subtree: true }).find((each) => (each as CSSAnimation).animationName === animationName);
  const frames = (animation?.effect as KeyframeEffect | null | undefined)?.getKeyframes?.();
  if (frames) keyframes.set(animationName, frames.flatMap(({ offset, computedOffset, easing, composite, ...styles }) => Object.keys(styles).map((name) => name.replace(/[A-Z]/g, "-$&").toLowerCase())));
};

/** Pictures and style sheets, films, and a box that has been ticked, as `:checked` can change anything. */
const HEARD = ["load", "loadeddata", "play", "pause", "seeked", "fullscreenchange", "change"];
/** What has arrived somewhere. */
const ENDS = ["transitionend", "animationend"];

/** One listener of each kind for all panes. */
function start(): () => void {
  const seesAll = seesIntoBoxes();
  const scrolled = ({ target }: Event) => {
    scrolledAt = performance.now();
    lookAgain(SCROLL);
    // What comes onto the screen must not be seen in the wrong theme first.
    if (!seesAll && target instanceof Element) for (const watch of all()) if (!watch.known && target.contains(watch.node)) watch.near = isNear(watch.node, NEAR);
    wake((watch) => !watch.known);
  };
  const heard = ({ target }: Event) => {
    // A pane that has moved lies over something else, but its own colours are not what is looked at.
    if (target instanceof Element && target.closest(".mulbit-glass")) lookAgain(CHANGE);
    else changed();
  };
  const arrived = (event: Event) => {
    const { target } = event;
    const { propertyName, animationName } = event as TransitionEvent & AnimationEvent;
    const names = propertyName ? [propertyName] : keyframes.get(animationName);
    if (!(target instanceof Element) || !names?.every((name) => WITHIN.test(name))) heard(event);
    else if (!target.closest(".mulbit-glass") || names.some((name) => MOVES.test(name))) stir(drawingOf(target) ?? target, true);
  };
  const mutations = new MutationObserver((records) => {
    let moved = false;
    let news = false;
    const drawings = new Set<Element>();
    for (const record of records) {
      const { target, attributeName, oldValue } = record;
      // A chart may move a thousand shapes in every frame.
      const drawing = attributeName && drawingOf(target);
      if (drawing) {
        if (!drawings.has(drawing) && !isOurs(drawing)) stir(drawing, true);
        drawings.add(drawing);
        continue;
      }
      const node = elementOf(target);
      if (!node) continue;
      if (isOurs(node)) {
        if (!hasMoved(record)) continue;
        moved = true;
        // A bar that holds panes is their ground as well.
        if (!node.classList.contains("mulbit-glass")) stir(node, true);
      }
      else if (attributeName === "data-mulbit-theme") return startAnew();
      else if (attributeName === "style") stir(node, false, oldValue);
      else if (attributeName === null ? !document.head?.contains(node) || isDressed(record) : WIDE.has(attributeName)) news = true;
      // What a component of ours says about itself only changes its own looks.
      else if (attributeName && !attributeName.startsWith("data-mulbit-")) stir(node, /\bmulbit-/.test(node.getAttribute("class") ?? ""));
    }
    if (news) changed();
    else if (moved) lookAgain(SCROLL);
  });
  mutations.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeOldValue: true });
  const quiet = { capture: true, passive: true } as const;
  const wishes = ["(prefers-color-scheme: dark)", ...PLAIN_QUERIES].map((query) => window.matchMedia(query));
  document.addEventListener("scroll", scrolled, quiet);
  window.addEventListener("resize", changed, quiet);
  document.addEventListener("animationstart", begun, quiet);
  for (const type of ENDS) document.addEventListener(type, arrived, quiet);
  for (const type of HEARD) document.addEventListener(type, heard, quiet);
  document.addEventListener("visibilitychange", changed);
  for (const wish of wishes) wish.addEventListener?.("change", startAnew);
  const unasked = onRefresh(refreshGround);
  whenLoaded(() => {
    // Only what has waited for it looks again, and at once.
    wake((watch) => watch.pending);
  });
  return () => {
    mutations.disconnect();
    document.removeEventListener("scroll", scrolled, quiet);
    window.removeEventListener("resize", changed, quiet);
    document.removeEventListener("animationstart", begun, quiet);
    for (const type of ENDS) document.removeEventListener(type, arrived, quiet);
    for (const type of HEARD) document.removeEventListener(type, heard, quiet);
    document.removeEventListener("visibilitychange", changed);
    for (const wish of wishes) wish.removeEventListener?.("change", startAnew);
    unasked();
    clearTimeout(timer);
    clearTimeout(film);
    film = undefined;
    cancelAnimationFrame(frame);
    frame = 0;
    round = begins = whole = false;
    forget();
    waiting.clear();
    concerned.clear();
    due = Infinity;
    last = scrolledAt = forgotten = -Infinity;
    hurried = false;
    cost = 0;
  };
}

/**
 * Tells what lies behind an element, at once in the next frame and again whenever it may have changed: while the
 * page scrolls, when its size, its place, the document or the theme changes, when pictures have been loaded. Only while
 * it is on the screen. `own` is what does not count, with all that is in it. `seen` says that it has been on the screen
 * already, so that the first look need not hurry. Returns a function that ends it.
 */
export function watchGround(node: Element, tell: (ground: GroundView) => void, own: Element = node, seen = false): () => void {
  if (typeof IntersectionObserver === "undefined" || typeof ResizeObserver === "undefined" || typeof document.elementsFromPoint !== "function") return () => {};
  stop ??= start();
  for (const each of [node, own]) hosts.set(each, placeOf(each));
  sight ??= seeAhead((records) => {
    for (const { target, isIntersecting } of records) {
      // Nobody asks what comes behind it while it is away.
      if (!isIntersecting) forgetTrail(target);
      watches.get(target)?.forEach((watch) => {
        if (isIntersecting && !(watch.near && watch.known)) waiting.add(watch);
        watch.near = isIntersecting;
      });
    }
    if (waiting.size) nextFrame();
  }, NEAR);
  // It is taken to be on the screen until the observer says otherwise: the first look is before the first paint.
  const watch: Watch = { node, own, tell, near: true, dark: undefined, known: seen, away: !seen, pending: false, moving: false };
  const set = watches.get(node) ?? new Set();
  set.add(watch);
  if (set.size === 1) {
    watches.set(node, set);
    sight.observe(node);
  }
  waiting.add(watch);
  if (seen) lookAgain(0);
  // However busy the page is with looking, this one is seen in the next frame, and would be in the wrong theme.
  else nextFrame();
  let measured = false;
  const unsize = sizes.observe(node, () => {
    // Such as one that was hidden. The other observer would tell when it has been painted.
    if (!watch.known && (watch.near ||= isNear(node, NEAR))) {
      waiting.add(watch);
      return look;
    }
    if (measured) lookAgain(CHANGE);
    measured = true;
  });
  return () => {
    unsize();
    set.delete(watch);
    waiting.delete(watch);
    concerned.delete(watch);
    if (set.size) return;
    watches.delete(node);
    sight?.unobserve(node);
    if (watches.size) return;
    stop?.();
    stop = undefined;
    sight?.disconnect();
    sight = undefined;
  };
}
