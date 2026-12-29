import { onRefresh } from "./attach.ts";
import { blendCells, readAtOnce, whenLoaded } from "./paint.ts";
import { forgetShown, forgetSurfaces, forgetSurfacesOf, forgetTrail, type Ground, senseGround, startLook, stirUp, turnedSince } from "./sense.ts";
import { seeAhead } from "./sight.ts";
import { PLAIN_QUERIES } from "./support.ts";
import { parentOf } from "../utils/children.ts";
import { isNear, sizes } from "./together.ts";

/** Milliseconds between two looks while the page scrolls. */
const SCROLL = 100;
/** The same after the document has changed, which some pages do all the time. */
const CHANGE = 240;
/** Milliseconds between two looks at a pane that lies over a video or a canvas. */
const FILM = 1000;
/**
 * Milliseconds after which all panes are looked at while something goes on changing that lies behind none of them. For
 * attributes alone it is four times as long, as most of them change nothing that can be seen, or twice as long for so
 * many of them that nobody has found out what they lie behind.
 */
const DOUBT = 2000;
/** That takes no more than one part in this many of the time, unless it would keep them waiting for twice as long again. */
const RARE = 64;
/** So often something is new, and all are looked at at once. If it changes more often than about twice in a second, it goes on changing. */
const OFTEN = 3;
/** Changes of one kind are also counted together, wherever they are, and their number halves in so many ms: the mark that goes from one line of a song to the next goes on as well. */
const LULL = 8000;
/** So many times in a row they are looked at at once, however long it takes. */
const ROW = 4;
/** More elements than this that have changed are not told apart. */
const MANY = 300;
/** The same for attributes of which nobody knows what they do. */
const MARKS = 50;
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
  /** The page has another theme since it was seen last, and nothing can be seen of it now. It will be told as soon as it can. */
  blind?: boolean;
}
const UNSEEN: GroundView = { brightness: 0.5, sure: 0, least: 0, most: 1, text: 0, even: false, vivid: 0, pending: false, moving: false, dark: undefined, known: false, fresh: false, blind: true };

interface Watch {
  node: Element;
  own: Element;
  tell(ground: GroundView): void;
  /** It is words, and not glass. */
  words: boolean;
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
let sight: ReturnType<typeof seeAhead> | undefined;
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
/** This round looks at all of them. */
let isWhole = false;
let last = -Infinity;
/** When all of them had been looked at last. */
let lastWhole = -Infinity;
/** Milliseconds the last round took. */
let cost = 0;
/** Milliseconds it took to look at all of them when nothing was known. */
let price = 0;
/** This round tells the price. */
let priced = false;
let scrolledAt = -Infinity;
/** Something in this round was only looked at in part, as the page was passing by. */
let hurried = false;
/** What this round is about: all that had changed when it began. */
let before = new Set<object>();

/**
 * Asks for a look, `gap` ms after the last one of its kind at the earliest. Always in a frame, where the layout is
 * ready. At all panes, or else only at those that have to do with what has been stirred.
 */
export function lookAgain(gap: number, atAll = true): void {
  whole ||= atAll;
  const at = Math.max(performance.now(), (atAll ? lastWhole : last) + gap, last + Math.min(cost * SPARE, PATIENCE));
  if (at >= due) return;
  due = at;
  clearTimeout(timer);
  const wait = at - performance.now();
  if (wait > 4) timer = setTimeout(begin, wait);
  else begin();
}
/** The same for something that has changed. What was changing before this round began, and goes on, waits for the end of it: the rest is measured from there. */
function follow(changed: object): void {
  if (!(round && before.has(changed))) lookAgain(CHANGE, crowd);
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
  clearTimeout(timer);
  timer = undefined;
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
  // The next round is planned from the end of this one. Planned from its beginning, one would follow on the other.
  if (round) due = Infinity;
  const start = performance.now();
  const hasty = start - scrolledAt < SCROLL;
  hurried ||= hasty;
  startLook();
  if (crowd) forget();
  if (begins) {
    before = new Set([...stirred.keys(), ...marked, ...(crowd ? [CROWD] : [])]);
    sift();
    for (const watch of whole ? near() : concerned) waiting.add(watch);
    concerned.clear();
    isWhole = whole;
    priced = whole && forgotten > last;
    whole = begins = crowd = false;
  }
  // Which panes it concerns is asked once in a round, as that takes its time. But nothing old is believed of it.
  else forgetSurfacesOf(stirred.keys(), marked);
  const views: Array<[Watch, GroundView]> = [];
  const ready = performance.now();
  let isFirst = true;
  let isCovered = false;
  // What nobody has looked at yet comes first.
  for (const watch of [...waiting].sort((one, other) => Number(one.known) - Number(other.known))) {
    // Before the first look nothing has been painted yet, so it is worth to wait for.
    readAtOnce(!watch.known);
    blendCells(watch.words);
    // One of the others has its turn in every frame, whatever else there is to do, or it might never come.
    if (watch.known && !isFirst && performance.now() - ready > SLICE) break;
    isFirst &&= !watch.known;
    waiting.delete(watch);
    if (!watch.near || !watch.node.isConnected) continue;
    let ground = senseGround(watch.node, watch.own, hasty && watch.known);
    isCovered ||= ground === undefined;
    // The colours of what was there can still be read, unless the page has been changed as well.
    if (ground === undefined && isBetweenViews()) {
      ground = senseGround(watch.node, watch.own, false, true);
      if (!ground && !watch.known) views.push([watch, UNSEEN]);
    }
    // What was on it before is worth nothing once it comes back.
    if (ground === null) [watch.known, watch.away] = [false, true];
    if (ground) views.push([watch, judge(watch, ground)]);
  }
  if (round) {
    last = performance.now();
    if (isWhole) lastWhole = last;
    cost += last - start;
  }
  if (waiting.size) nextFrame();
  else {
    // One that has taken much longer than those before has been held up by something else.
    if (priced) price = Math.min(cost, price * 1.5 || cost);
    round = priced = false;
    if (timer === undefined && (stirred.size || marked.size || crowd)) lookAgain(CHANGE, crowd);
    // Once more, and all of it when the page has come to rest by then.
    if (hurried) lookAgain(SCROLL);
    hurried = false;
  }
  // Nothing says when it is over: the last event comes while the page still cannot be reached. Asked for once this round
  // has ended, as it may begin the next one.
  if (isCovered && isBetweenViews()) lookAgain(SCROLL);
  // Everything has been read before anything is written. One of them may end another.
  for (const [watch, view] of views) if (watches.get(watch.node)?.has(watch)) watch.tell(view);
  if (views.some(([, view]) => view.moving) && !document.hidden) film ??= setTimeout(lookAtFilms, FILM);
}

let film: ReturnType<typeof setTimeout> | undefined;
/** The others would have been told of a change. */
function lookAtFilms(): void {
  film = undefined;
  wake((watch) => watch.moving);
}

/** While one view of the page goes over into the next, no hit test finds anything but `<html>`. */
const isBetweenViews = () => !!globalThis.CSS?.supports?.("selector(:active-view-transition)") && document.documentElement.matches(":active-view-transition");

/** What has changed in itself, for all one can tell, and whether that is its inline style. */
const stirred = new Map<Element, boolean>();
/** What has another attribute, of which nobody knows what it does. */
const marked = new Set<Element>();
interface Often {
  times: number;
  at: number;
}
/** How often one of these has changed, or a transition has ended there, and when that was. The number halves with every second. */
const lately = new WeakMap<object, Often>();
/** Stands in there for all of them when there are too many to tell apart. */
const CROWD = {};
/** How often an attribute of that name has changed anywhere, or something has ended. */
const kinds = new Map<string, Often>();
/** Counts once more, and says whether that is still seldom enough to be news. */
function isRare<What>(list: { get(what: What): Often | undefined; set(what: What, often: Often): unknown }, what: What, half = 1000): boolean {
  const now = performance.now();
  const last = list.get(what);
  // What has gone on for minutes is not to be remembered for as long.
  const times = Math.min(2 * OFTEN + 1, 1 + (last ? last.times * 2 ** ((last.at - now) / half) : 0));
  list.set(what, { times, at: now });
  return times <= OFTEN;
}
/** Something has changed that a rule of the page may go by, for any other element. */
let doubted = false;
/** It was an attribute, and something new may have come by it: each pane asks one place whether that is so. */
let asks = false;
/** So much has changed that all of it is read anew when the next round begins, and until then in every frame. */
let crowd = false;
/** The same with attributes alone. Nobody listens to them until everything is read anew. */
let deaf = false;
/** The time from which on everything is read anew. */
let forgotten = -Infinity;
let doubt: ReturnType<typeof setTimeout> | undefined;
/** The time at which that ends. */
let settles = Infinity;
/** Looking at all of them for what is new takes time, and until then that is paid back. */
let owed = -Infinity;

function forget(): void {
  forgetSurfaces();
  // What they are now is what is read next.
  for (const [node, styled] of stirred) if (styled) written.set(node, node.getAttribute("style") ?? "");
  stirred.clear();
  marked.clear();
  clearTimeout(doubt);
  doubt = undefined;
  settles = Infinity;
  forgotten = performance.now();
  if (!deaf) return;
  deaf = false;
  listen?.(true);
  // They will have gone on while nobody listened.
  const last = lately.get(CROWD);
  if (last) last.at = forgotten;
}

/** Properties that change nothing outside of an element and what is in it. Its height or its margin would push others away. */
const WITHIN =
  /^(?:-webkit-)?(?:(?:[a-z-]+-)?color:|transform|translate|rotate|scale|offset|perspective|top|right|bottom|left|inset|z-index|opacity|visibility|background|fill|stroke|filter|backdrop|mask|clip|box-shadow|text-shadow|text-decoration|outline|border.+radius|cursor|pointer-events|touch-action|user-select|transition|will-change|--mulbit-)/;
/** Those that move it. */
const MOVES = /^(?:transform|translate|rotate|scale|offset|top|right|bottom|left|inset)/;

/**
 * The inline styles that elements had when this was asked last. A page may write a thousand of them in every frame, and
 * to be told what each has been before costs it four times as much.
 */
const written = new WeakMap<Element, string>();
/** Whether another inline style has changed nothing outside of its element. */
function isWithin(node: Element): boolean {
  const was = written.get(node)?.split(/; */);
  const style = node.getAttribute("style") ?? "";
  written.set(node, style);
  if (!was) return false;
  const is = style.split(/; */);
  const others = [...was.filter((each) => !is.includes(each)), ...is.filter((each) => !was.includes(each))];
  // What is out of the flow pushes nothing.
  return others.every((each) => WITHIN.test(each)) || (!others.some((each) => each.startsWith("position")) && /absolute|fixed/.test(getComputedStyle(node).position));
}

/** The panes that have to do with it, and are looked at when the next look is due. */
const concerned = new Set<Watch>();
/** Finds them. In a frame, where one can ask where everything is, and before anything is believed that was known. */
function sift(): void {
  // Asked also when all of them look, to know the next time what it was.
  const cards = Array.from(new Set(Array.from(ended, cardOf))).filter(isUnder);
  ended.clear();
  if ((doubted || cards.length) && !whole) {
    const hasTurned = turnedSince((own) => asks || cards.some((card) => card.contains(own)));
    for (const watch of near(({ node }) => hasTurned(node))) concerned.add(watch);
  }
  doubted = asks = false;
  if (!stirred.size && !marked.size) return;
  // Each of them is asked, to know the next time what it was.
  const isApart = !Array.from(stirred, ([node, styled]) => !styled || isWithin(node)).includes(false);
  const concerns = isApart ? stirUp(new Set([...stirred.keys(), ...marked])) : undefined;
  if (concerns) for (const watch of near(({ node, own }) => concerns(node, own))) concerned.add(watch);
  else {
    forget();
    whole = true;
  }
  stirred.clear();
  marked.clear();
}

/** Everything may have changed. */
function changed(): void {
  forget();
  lookAgain(CHANGE);
}

/** An element has changed in itself, and only the panes that have to do with it look again. */
function stir(node: Element, styled = false): void {
  stirred.set(node, styled || !!stirred.get(node));
  // There are no frames while nobody sees the page, and it may go on changing.
  if (stirred.size > MANY) {
    crowd = true;
    stirred.clear();
  }
  follow(crowd ? CROWD : node);
}

/**
 * All of them look as well, as much in CSS hangs together: at once for what is new, but not over and over for what goes
 * on changing. Then each only asks whether what it has seen last is still so. An inline style hardly ever has to do with
 * anything else, so it is no news.
 */
function wonder(nodes: readonly object[], names: readonly string[], patience = DOUBT): void {
  const now = performance.now();
  // All of them are counted, also after the first that is rare.
  const isNew = nodes.filter((node) => isRare(lately, node)).length > 0;
  const isNews = names.filter((name) => isRare(kinds, name, LULL)).length > 0 && isNew;
  doubted ||= isNew;
  asks ||= isNew && !names.some((name) => ENDS.includes(name));
  // They are about to be looked at anyway.
  if (isNews && whole) return changed();
  const rest = Math.min(price * RARE, 2 * DOUBT);
  const at = Math.min(forgotten + Math.min(Math.max(patience, price * RARE), 2 * patience), isNews ? owed - (ROW - 1) * rest : Infinity);
  if (at >= settles) return;
  if (isNews) owed = Math.max(owed, now) + rest;
  if (at <= now) return changed();
  settles = at;
  clearTimeout(doubt);
  doubt = setTimeout(changed, at - now);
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
  forgetShown();
  last = lastWhole = -Infinity;
  refreshGround();
}

/** Attributes that can change what is around an element, or bring another picture. */
const WIDE = ["class", "src", "srcset", "hidden", "open", "data-mulbit-ground", "data-mulbit-transparency", "data-mulbit-contrast"];
/** All of which one knows what they do. */
const HEEDED = [...WIDE, "style", "data-mulbit-theme"];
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
  // Of other words in a line no observer of sizes tells.
  if (attributeName === null) return [...(watches.get(elementOf(target)!) ?? [])].some(({ words }) => words);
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

/** Glass that was under the pointer, or had the focus, when a transition on it ended last. */
const answered = new WeakSet<Element>();

/** Pictures and style sheets, films, and a box that has been ticked, as `:checked` can change anything. */
const HEARD = ["load", "loadeddata", "play", "pause", "seeked", "fullscreenchange", "change"];
/** What has arrived somewhere. */
const ENDS = ["transitionend", "animationend"];

/** The largest element around it that is still a part of the page, such as a card, and does not hold nearly all of it. */
function cardOf(node: Element): Element {
  let card = node;
  for (let around = parentOf(node); around && around !== document.body; around = parentOf(around)) {
    const { width, height } = around.getBoundingClientRect();
    if (width * height > innerWidth * innerHeight * 0.9) break;
    card = around;
  }
  return card;
}
/**
 * What something has ended on since the last round. With the pointer something new may have come onto the card it is on,
 * such as a shade, or have gone from it: all glass on that card asks one place. Which card that is, is asked in a frame.
 * Here the page may write something between one of these and the next, and would be laid out again for each.
 */
const ended = new Set<Element>();
/** The pointer or the focus is on it, or was when this was asked last. */
const under = new WeakSet<Element>();
function isUnder(card: Element): boolean {
  const was = under.delete(card);
  const is = card.matches(":hover,:focus-within");
  if (is) under.add(card);
  return is || was;
}

/** Listens to all attributes, or only to those that can change what is around an element. */
let listen: ((toAll: boolean) => void) | undefined;

/** One listener of each kind for all panes. */
function start(): () => void {
  const scrolled = () => {
    scrolledAt = performance.now();
    lookAgain(SCROLL);
    // What comes onto the screen must not be seen in the wrong theme first.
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
    if (!(target instanceof Element) || !names?.every((name) => WITHIN.test(`${name}:`))) heard(event);
    else {
      const node = drawingOf(target) ?? target;
      const glass = target.closest(".mulbit-glass");
      // So many at once come from the page itself.
      if (ended.size < MANY) ended.add(glass ?? node);
      if (!glass || names.some((name) => MOVES.test(name))) stir(node);
      // What has set it off, a pointer or the focus, may be over more than this, such as the card it is on.
      if (!glass) return wonder([node], [event.type]);
      // On glass it may also be that the glass has turned.
      const wasOver = answered.delete(glass);
      const isOver = glass.matches(":hover,:focus-within");
      if (isOver) answered.add(glass);
      if (!isOver && !wasOver) return lookAgain(CHANGE, false);
      // A pointer goes over many buttons. This one looks, and the others ask whether anything has changed.
      for (const { own } of near(({ own }) => own.contains(glass))) stir(own);
      doubted = true;
      wonder([], [], 4 * DOUBT);
    }
  };
  const mutations = new MutationObserver((records) => {
    let moved = false;
    let news = false;
    let isStyled = false;
    const drawings = new Set<Element>();
    const marks: Element[] = [];
    const names = new Set<string>();
    for (const record of records) {
      const { target, attributeName } = record;
      const isStyle = attributeName === "style";
      const isMark = attributeName !== null && !HEEDED.includes(attributeName);
      // One of many, or the same one a few frames later. All that can be asked for has been.
      if (isMark && deaf) continue;
      if (isStyle && crowd && !hosts.has(target as Element)) continue;
      if (doubt && (isStyle ? stirred.get(target as Element) : isMark && marked.has(target as Element))) continue;
      // A chart may move a thousand shapes in every frame.
      const drawing = attributeName && drawingOf(target);
      if (drawing) {
        if (!drawings.has(drawing) && !isOurs(drawing)) stir(drawing);
        drawings.add(drawing);
        continue;
      }
      const node = elementOf(target);
      if (!node) continue;
      if (isOurs(node)) {
        if (!hasMoved(record)) continue;
        moved = true;
        // A bar that holds panes is their ground as well.
        if (!node.classList.contains("mulbit-glass")) stir(node);
      }
      else if (attributeName === "data-mulbit-theme") return startAnew();
      else if (isStyle) {
        stir(node, true);
        isStyled = true;
      }
      else if (attributeName === null) news ||= !document.head?.contains(node) || isDressed(record);
      else if (!isMark) news = true;
      else if (attributeName.startsWith("data-mulbit-")) continue;
      else {
        marked.add(node);
        marks.push(node);
        names.add(attributeName);
        if (marked.size > MARKS) deaf = true;
      }
    }
    if (news) return changed();
    if (moved) lookAgain(SCROLL);
    marks.forEach(follow);
    if (isStyled || marks.length) wonder(deaf ? [CROWD] : marks, [...names], isStyled ? DOUBT : deaf ? 2 * DOUBT : 4 * DOUBT);
    if (deaf) listen?.(false);
  });
  listen = (toAll) => {
    mutations.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, ...(toAll ? {} : { attributeFilter: HEEDED }) });
  };
  listen(true);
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
    timer = undefined;
    clearTimeout(film);
    film = undefined;
    cancelAnimationFrame(frame);
    frame = 0;
    round = begins = whole = crowd = priced = doubted = asks = false;
    listen = undefined;
    kinds.clear();
    before.clear();
    forget();
    waiting.clear();
    concerned.clear();
    ended.clear();
    due = Infinity;
    last = lastWhole = scrolledAt = forgotten = owed = -Infinity;
    hurried = deaf = false;
    cost = price = 0;
  };
}

/**
 * Tells what lies behind an element, at once in the next frame and again whenever it may have changed: while the
 * page scrolls, when its size, its place, the document or the theme changes, when pictures have been loaded. Only while
 * it is on the screen. `own` is what does not count, with all that is in it. `seen` says that it has been on the screen
 * already, so that the first look need not hurry. `words` says that it is no glass, and what lies there in a picture is read
 * closer. Returns a function that ends it.
 */
export function watchGround(node: Element, tell: (ground: GroundView) => void, own: Element = node, seen = false, words = false): () => void {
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
  const watch: Watch = { node, own, tell, words, near: true, dark: undefined, known: seen, away: !seen, pending: false, moving: false };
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
    sight = undefined;
  };
}
