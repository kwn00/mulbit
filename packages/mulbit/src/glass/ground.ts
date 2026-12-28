import { onRefresh } from "./attach.ts";
import { readAtOnce, whenLoaded } from "./paint.ts";
import { forgetSurfaces, type Ground, senseGround, startLook } from "./sense.ts";
import { PLAIN_QUERIES } from "./support.ts";
import { isNear, sizes } from "./together.ts";

/** Milliseconds between two looks while the page scrolls. */
const SCROLL = 100;
/** The same after the document has changed, which some pages do all the time. */
const CHANGE = 240;
/** The same while a video or a canvas lies behind a pane. */
const FILM = 1000;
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
}

interface Watch {
  node: Element;
  own: Element;
  tell(ground: GroundView): void;
  /** Less than `NEAR` px from the screen, so it may be on it in the next frame. */
  near: boolean;
  /** The way it was judged last, for the space between dark and light. */
  dark: boolean | undefined;
  /** It has been looked at. */
  known: boolean;
  /** Something under it was still being loaded then. */
  pending: boolean;
}

const watches = new Map<Element, Set<Watch>>();
/** What has been watched for, and where its own styles put it. It says nothing about what lies behind it. */
const hosts = new WeakMap<Element, string>();
let sight: IntersectionObserver | undefined;
let stop: (() => void) | undefined;

function judge(watch: Watch, ground: Ground): GroundView {
  let dark: boolean | undefined;
  const known = ground.sure >= SURE;
  if (known) dark = ground.brightness < DARK ? true : ground.brightness > LIGHT ? false : watch.dark;
  watch.pending = ground.pending;
  if (!ground.pending) watch.dark = dark;
  return { ...ground, dark, known };
}

/** What is to be looked at, the longest waiting first. */
const waiting = new Set<Watch>();
/** The time of the next round. */
let due = Infinity;
let timer: ReturnType<typeof setTimeout> | undefined;
let frame = 0;
/** All of them are being looked at, and not only some that could not wait. */
let round = false;
let last = -Infinity;
/** Milliseconds the last round took. */
let cost = 0;
let scrolledAt = -Infinity;
/** Something in this round was only looked at in part, as the page was passing by. */
let hurried = false;

/** Asks for a look, `gap` ms after the last one at the earliest. Always in a frame, where the layout is ready. */
export function lookAgain(gap: number): void {
  const at = Math.max(performance.now(), last + Math.max(gap, Math.min(cost * SPARE, PATIENCE)));
  if (at >= due) return;
  due = at;
  clearTimeout(timer);
  const wait = at - performance.now();
  if (wait > 4) timer = setTimeout(begin, wait);
  else begin();
}

function wake(which: (watch: Watch) => boolean): void {
  for (const set of watches.values()) for (const watch of set) if (watch.near && which(watch)) waiting.add(watch);
  if (waiting.size) nextFrame();
}
function begin(): void {
  cost = 0;
  round = true;
  wake(() => true);
  // Even when there is nothing near, or the round would never end.
  nextFrame();
}
const nextFrame = () => {
  frame ||= requestAnimationFrame(look);
};

function look(): void {
  cancelAnimationFrame(frame);
  frame = 0;
  if (round) due = Infinity;
  const start = performance.now();
  const hasty = start - scrolledAt < SCROLL;
  hurried ||= hasty;
  startLook();
  const views: Array<[Watch, GroundView]> = [];
  // What nobody has looked at yet comes first.
  for (const watch of [...waiting].sort((one, other) => Number(one.known) - Number(other.known))) {
    // Before the first look nothing has been painted yet, so it is worth to wait for.
    readAtOnce(!watch.known);
    if (watch.known && performance.now() - start > SLICE) break;
    waiting.delete(watch);
    if (!watch.near || !watch.node.isConnected) continue;
    const ground = senseGround(watch.node, watch.own, hasty && watch.known);
    if (!ground) continue;
    watch.known = true;
    views.push([watch, judge(watch, ground)]);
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
  if (views.some(([, view]) => view.moving) && !document.hidden) lookAgain(FILM);
}

/** Looks again as soon as it can, and believes nothing it knew. */
function refreshGround(): void {
  if (!stop) return;
  forgetSurfaces();
  lookAgain(0);
}

/** The page has another theme. No pane is to be seen in the wrong one, not even for a frame, so all of them are looked at in the next. */
function startAnew(): void {
  for (const set of watches.values()) for (const watch of set) watch.known = false;
  last = -Infinity;
  refreshGround();
}

const LOOKS = ["class", "style", "src", "srcset", "hidden", "open", "data-mulbit-theme", "data-mulbit-ground", "data-mulbit-transparency", "data-mulbit-contrast"];
/** What glass changes on itself is no news. */
const isOurs = ({ target }: MutationRecord) => {
  const node = target instanceof Element ? target : target.parentElement;
  return !!node && (node.closest(".mulbit-glass,.mulbit-glass-group__holder,[data-mulbit-lenses]") !== null || hosts.has(node));
};

/** What an element says about its own place. Glass writes nothing there but custom properties. */
const placeOf = (node: Element) => {
  const { style } = node as HTMLElement;
  return [node.className, ...Array.from(style).filter((name) => !name.startsWith("--")).map((name) => `${name}:${style.getPropertyValue(name)}`)].join(";");
};
/** The page has given a pane another place, such as one that is dragged. */
const hasMoved = ({ target }: MutationRecord): boolean => {
  const was = target instanceof Element ? hosts.get(target) : undefined;
  if (was === undefined) return false;
  const place = placeOf(target as Element);
  hosts.set(target as Element, place);
  return place !== was;
};

/** One listener of each kind for all panes. */
function start(): () => void {
  const scrolled = () => {
    scrolledAt = performance.now();
    lookAgain(SCROLL);
    // What comes onto the screen must not be seen in the wrong theme first.
    wake((watch) => !watch.known);
  };
  const changed = (event?: Event) => {
    // A pane that has moved lies over something else, but its own colours are not what is looked at.
    if (!(event?.target instanceof Element && event.target.closest(".mulbit-glass"))) forgetSurfaces();
    lookAgain(CHANGE);
  };
  const mutations = new MutationObserver((records) => {
    const news = records.filter((record) => !isOurs(record));
    if (news.some(({ attributeName }) => attributeName === "data-mulbit-theme")) startAnew();
    else if (news.length) changed();
    else if (records.filter(hasMoved).length) lookAgain(SCROLL);
  });
  mutations.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: LOOKS });
  const quiet = { capture: true, passive: true } as const;
  const wishes = ["(prefers-color-scheme: dark)", ...PLAIN_QUERIES].map((query) => window.matchMedia(query));
  document.addEventListener("scroll", scrolled, quiet);
  window.addEventListener("resize", changed, quiet);
  // Pictures and style sheets, and what has arrived somewhere.
  for (const type of ["load", "loadeddata", "play", "seeked", "transitionend", "animationend", "fullscreenchange"]) document.addEventListener(type, changed, quiet);
  document.addEventListener("visibilitychange", changed);
  for (const wish of wishes) wish.addEventListener?.("change", startAnew);
  const forget = onRefresh(refreshGround);
  whenLoaded(() => {
    // Only what has waited for it looks again, and at once.
    wake((watch) => watch.pending);
  });
  return () => {
    mutations.disconnect();
    document.removeEventListener("scroll", scrolled, quiet);
    window.removeEventListener("resize", changed, quiet);
    for (const type of ["load", "loadeddata", "play", "seeked", "transitionend", "animationend", "fullscreenchange"]) document.removeEventListener(type, changed, quiet);
    document.removeEventListener("visibilitychange", changed);
    for (const wish of wishes) wish.removeEventListener?.("change", startAnew);
    forget();
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    frame = 0;
    round = false;
    forgetSurfaces();
    waiting.clear();
    due = Infinity;
    last = scrolledAt = -Infinity;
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
  sight ??= new IntersectionObserver(
    (records) => {
      for (const { target, isIntersecting } of records) {
        watches.get(target)?.forEach((watch) => {
          if (isIntersecting && !watch.near) waiting.add(watch);
          watch.near = isIntersecting;
        });
      }
      if (waiting.size) nextFrame();
    },
    { rootMargin: `${NEAR}px` },
  );
  // It is taken to be on the screen until the observer says otherwise: the first look is before the first paint.
  const watch: Watch = { node, own, tell, near: true, dark: undefined, known: seen, pending: false };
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
