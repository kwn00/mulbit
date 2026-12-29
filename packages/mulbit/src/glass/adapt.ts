import { STEP_PROPERTY } from "./attach.ts";
import { DARK, type GroundView, LIGHT, lookAgain, watchGround } from "./ground.ts";
import { putFilter } from "./lens.ts";
import { bodyOf, liesOnGlass, wantsPlain } from "./support.ts";
import { isNear } from "./together.ts";
import { betweenId, type Clearable, clearnessOf, type Scheme, TINTING, TONE_STEPS, toneBetween } from "./tones.ts";

export interface AdaptOptions {
  /** Whether it may turn from light to dark. Large panes do not: it would be a flash. */
  flip: boolean;
  /** What turns with the pane, with all that lies on it, where that is not the element it is a layer in. */
  host?: HTMLElement | undefined;
  /** The shorter side of the glass, where the pane is only a sheet that it is cut out of. */
  size?: (() => number) | undefined;
  /** It has been on the page for a while. If it is on the screen, what it turns into is a change to be seen, and else what it has been from the start. */
  seen?: boolean | undefined;
}

const THEME = "data-mulbit-theme";
/** On anything around panes that are one thing, such as a dock and what floats beside it: they are dark or light together. */
const TOGETHER = "[data-mulbit-together]";
/** On a pane that lies over text, or over nothing but one light colour. The recipe has a shadow for each. */
const OVER = "data-over";
type Over = "text" | "plain" | undefined;
/** How much text it lies over, from 0 to 1, which is body text from edge to edge. Its shadow goes by that. */
const TEXT = "--mulbit-glass-text";
/** How much of a pane lines of body text cover when it lies over nothing else. */
const FULL = 0.72;
/**
 * On a pane, and on what it is a layer in, while nothing behind it is against its theme: all of it is bright under
 * light glass, or dark under dark glass. Then colours on it can be read that would not stand out from every ground.
 */
const CALM = "data-calm";
/**
 * Milliseconds the ground has to be like that before the pane is calm again. It ends at once. While a list with dark
 * pictures passes by, the colours that go by it change once and not with each of them.
 */
const STEADY = 1500;
/** For so long after the page has changed its theme nothing of that counts, as the page may fade from one into the other. */
const TURNING = 1000;
/** What `least` has to be above for that under light glass, and `most` below under dark glass: to begin with, and to stay so. */
export const BRIGHT = [0.68, 0.63] as const;
export const DEEP = [0.12, 0.15] as const;
/**
 * On a pane that lies over a colour and not over white, grey or black, and how much of one. The light around large panes
 * goes by that (`ambience.ts`), and step by step: a page with a breath of colour is much like a white one.
 */
const COLOURED = "data-coloured";
/** What `vivid` has to be above for each. To stay so, a hundredth less will do. */
const COLOURS = [["strong", 0.13], ["some", 0.1], ["little", 0.06]] as const;
type Coloured = (typeof COLOURS)[number][0] | undefined;

/** Px of the shorter side from which on a pane keeps the way it is. */
const LARGE = 120;
/** Milliseconds a pane takes to turn, and how it does: into the dark slowly at first, into the light at once. */
const TURN = 1050;
const EASING: Record<Scheme, string> = { dark: "cubic-bezier(0.4, 0.05, 0.5, 0.95)", light: "cubic-bezier(0.2, 0.5, 0.35, 1)" };
/** What is written on it crosses over in the middle of that, when the glass is halfway. As shares of the time. */
const INK = { dark: { after: 0.24, takes: 0.56 }, light: { after: 0.12, takes: 0.52 } } as const;
/** The same for its shadow alone. */
const SHADOW = 420;
/** It does not turn back sooner than this, so that stripes that pass quickly do not make it flicker. */
const REST = 420;

/** More than this many elements on a pane are not looked through. */
const MANY = 120;

interface Pane {
  node: HTMLElement;
  /** What turns: the pane, or what it is a layer in, with all that lies on it. */
  host: HTMLElement;
  flip: boolean;
  size: () => number;
  /** The theme we have put on the host. */
  put: Scheme | undefined;
  over: Over;
  text: number;
  calm: boolean;
  /** When something behind it was against its theme last, and what waits for the end of the time after that. */
  stirred: number;
  /** When the page has changed its theme last. */
  renewed: number;
  lull: ReturnType<typeof setTimeout> | undefined;
  coloured: Coloured;
  around: Scheme | undefined;
  /** Until the ground has been seen once there is nothing to change from. */
  settled: boolean;
  /** It has been on the screen before anybody looked at what is behind it, and may have the wrong theme since then. */
  late: boolean;
  turned: number;
  /** How far it is from light (0) to dark (1), while it turns. */
  way: { from: number; to: number; clock: Animation } | undefined;
  running: Animation[];
  shadow: Animation | undefined;
  /** What it is a part of, and what was behind it when it was looked at last. */
  band: Band | undefined;
  view: GroundView | undefined;
}

/** Panes that turn together. */
interface Band {
  panes: Set<Pane>;
  dark: boolean | undefined;
}
const bands = new WeakMap<Element, Band>();

function bandOf(host: HTMLElement): Band | undefined {
  const around = host.closest(TOGETHER);
  if (!around) return undefined;
  let band = bands.get(around);
  if (!band) bands.set(around, (band = { panes: new Set(), dark: undefined }));
  return band;
}

/** What is behind all of them, a large pane counting for more than a small one. */
function judge(band: Band): Pick<GroundView, "dark" | "known"> {
  let light = 0;
  let room = 0;
  for (const { node, view } of band.panes) {
    if (!view?.known || view.pending) continue;
    const area = node.offsetWidth * node.offsetHeight;
    light += view.brightness * area;
    room += area;
  }
  if (room > 0) {
    const brightness = light / room;
    band.dark = brightness < DARK ? true : brightness > LIGHT ? false : band.dark;
  }
  return { dark: room > 0 ? band.dark : undefined, known: room > 0 };
}

/** Bars that are of one theme with the glass a page puts into them. */
const BARS = ":is(.mulbit-top-navigation__root,.mulbit-bottom-navigation__root,.mulbit-button-group__bar,.mulbit-glass-group__root)";
/** The components an element is a part of: `tabs` for `mulbit-tabs__pane`. */
const partsOf = (node: Element) => Array.from((node.getAttribute("class") ?? "").matchAll(/(?:^|\s)mulbit-([a-z-]+)__/g), ([, name]) => name);

/**
 * Whether the page has said which theme it is to have: on the pane, on the component it is a part of, or on the bar it
 * lies in. Around it, on a card or a row, that is the theme of a part of the page, and the pane goes by its ground there.
 */
function isChosen({ node, host, put }: Pane): boolean {
  const at = host.closest(`[${THEME}]`);
  if (!at || at === document.documentElement) return false;
  if (at === host) return at.getAttribute(THEME) !== put;
  const names = partsOf(node);
  return at.matches(BARS) || partsOf(at).some((name) => names.includes(name));
}

const themeOf = (node: Element): Scheme => (getComputedStyle(node).getPropertyValue("--mulbit-material-tone-regular").includes("dark") ? "dark" : "light");

type Plan = Pick<Pane, "put" | "over" | "text" | "calm" | "coloured">;

/** What a pane is to be. */
function plan(pane: Pane, view: GroundView, around: Scheme): Plan {
  const { node, host } = pane;
  // Where the reader wants to see less through it, or more contrast, it keeps the colours of the theme around it.
  if (wantsPlain(node) || liesOnGlass(host)) return { put: undefined, over: undefined, text: 0, calm: false, coloured: undefined };
  if (view.pending) return pane;
  let { put } = pane;
  if (!pane.flip || isChosen(pane)) put = undefined;
  else if (pane.size() <= LARGE) {
    // Neither dark nor light, it stays as it is. Unknown, it is as the page.
    const theme = view.dark === undefined ? (view.known ? (put ?? around) : around) : view.dark ? "dark" : "light";
    put = theme === around ? undefined : theme;
  }
  const over = view.text > (pane.over === "text" ? 0.04 : 0.09) ? "text" : view.even && view.known && view.brightness > 0.75 ? "plain" : undefined;
  // In quarters, and not for every line that comes and goes.
  const share = Math.min(1, view.text / FULL);
  const text = over !== "text" ? 0 : pane.text && Math.abs(share - pane.text) < 0.18 ? pane.text : Math.max(0.25, Math.round(share * 4) / 4);
  const said = pane.put ? null : host.getAttribute(THEME);
  const theme = put ?? (said === "light" || said === "dark" ? said : around);
  const now = pane.calm ? 1 : 0;
  const isCalm = view.sure > 0.99 && (theme === "light" ? view.least > BRIGHT[now] : view.most < DEEP[now]);
  const time = performance.now();
  // A page that fades from one theme into the other is on its way.
  if ((pane.around ?? around) !== around) pane.renewed = time;
  if (!isCalm) pane.stirred = time - pane.renewed < TURNING ? pane.stirred : Infinity;
  // Nobody has seen what was behind it before.
  else if (view.fresh) pane.stirred = -Infinity;
  // From when it came to rest, and not from when it was seen stirred last: that may have been long ago.
  else if (pane.stirred === Infinity) pane.stirred = time;
  const rest = pane.stirred + STEADY - time;
  const calm = isCalm && rest <= 0;
  // A page that has come to rest is not looked at again.
  if (isCalm && !calm) pane.lull ??= setTimeout(() => (pane.lull = void ask(pane, pane.view!)), rest);
  const reached = COLOURS.findIndex(([name]) => name === pane.coloured);
  const coloured = COLOURS.find(([, from], i) => view.vivid > (reached >= 0 && i >= reached ? from - 0.01 : from))?.[0];
  return { put, over, text, calm, coloured };
}

/** How it looks at this moment, on the way or not. */
interface Look {
  shadow: string;
  background: string;
  filter: string;
  /** How much clearer than usual the reader wants it. */
  clearer: number;
  /** The colour, the background and the edge of all that is on it, and the colour of the placeholder of a field. */
  inks: Map<Element, readonly string[]>;
}
/**
 * The colours themselves are read and moved, and not the tokens they come from: an element with a theme of its own
 * sets some hundred tokens, and to move one of them is to work out all of them in every frame.
 */
function lookOf({ node, host }: Pane, whole: boolean): Look {
  const own = getComputedStyle(node);
  const { boxShadow: shadow, backgroundColor: background, backdropFilter: filter } = own;
  const inks: Look["inks"] = new Map();
  if (whole) {
    // What is in a drawing has the colour of the drawing.
    const rest = [host, ...host.querySelectorAll(":not(svg *)")].slice(0, MANY);
    for (const each of rest) {
      const style = getComputedStyle(each);
      const hint = each instanceof HTMLInputElement || each instanceof HTMLTextAreaElement ? getComputedStyle(each, "::placeholder").color : "";
      inks.set(each, [style.color, ...(each === node ? ["", ""] : [style.backgroundColor, style.boxShadow]), hint]);
    }
  }
  return { shadow, background, filter, clearer: whole ? clearnessOf(own.getPropertyValue(TINTING)) : 0, inks };
}

const wayOf = ({ way, put, around }: Pane) => {
  const progress = way?.clock.effect?.getComputedTiming().progress;
  if (way && way.clock.playState !== "finished" && progress != null) return way.from + (way.to - way.from) * progress;
  return (put ?? around) === "dark" ? 1 : 0;
};

const TONE = /#mulbit-tone-(thin|regular|thick)-/;

/**
 * Sends the glass itself on the way. As a list of plain functions its filter can go there by itself. A filter by
 * address cannot run into another, so its tone goes through some that lie between the two. The rest of the filter is
 * left alone: the pane may change its shape, or be touched, while it turns.
 */
function turnGlass(node: HTMLElement, was: string, { filter: is, clearer }: Look, from: number, to: number, timing: KeyframeAnimationOptions): Animation | undefined {
  if (!is.includes("url(")) return is === was || was.includes("url(") ? undefined : node.animate({ backdropFilter: [was, is] }, timing);
  const name = TONE.exec(is)?.[1] as Clearable | undefined;
  const [first, last] = [Math.round(from * TONE_STEPS), Math.round(to * TONE_STEPS)];
  if (!name || first === last) return;
  const scope = node.getRootNode() as Document | ShadowRoot;
  const step = last < first ? -1 : 1;
  const frames: string[] = [];
  for (let i = first; i !== last + step; i += step) {
    const id = betweenId(name, i, clearer);
    if (!scope.getElementById(id)) putFilter(toneBetween(name, i, clearer), scope);
    frames.push(`url("#${id}")`);
  }
  return node.animate({ [STEP_PROPERTY]: frames }, timing);
}

/** Whether something in the element itself is drawn in its colour. What only holds others does not have to change. */
const draws = (node: Element) => node instanceof SVGElement || "value" in node || [...node.childNodes].some((child) => child.nodeType === 3 && /\S/.test((child as Text).data));

function turn(pane: Pane, was: Look, is: Look, from: number, late: boolean): void {
  const { node } = pane;
  const to = (pane.put ?? pane.around) === "dark" ? 1 : 0;
  const scheme: Scheme = to ? "dark" : "light";
  // Halfway it has half the way back to go. What should have been so from the start is made good quickly.
  const duration = TURN * (late ? 0.4 : Math.max(0.4, Math.abs(to - from)));
  const timing = { duration, easing: EASING[scheme] };
  const clock = node.animate({ boxShadow: [was.shadow, is.shadow], backgroundColor: [was.background, is.background] }, timing);
  pane.way = { from, to, clock };
  pane.running = [clock];
  const glass = turnGlass(node, was.filter, is, from, to, timing);
  if (glass) pane.running.push(glass);
  const inked = { duration: duration * INK[scheme].takes, delay: duration * INK[scheme].after, easing: "ease-in-out", fill: "backwards" } as const;
  for (const [each, [color, background, edge, hint]] of was.inks) {
    const next = is.inks.get(each);
    if (!next) continue;
    const change: PropertyIndexedKeyframes = {};
    if (color !== next[0] && draws(each)) change.color = [color!, next[0]!];
    if (background !== next[1]) change.backgroundColor = [background!, next[1]!];
    if (edge !== next[2]) change.boxShadow = [edge!, next[2]!];
    if (Object.keys(change).length) pane.running.push(each.animate(change, inked));
    if (!hint || !next[3] || hint === next[3]) continue;
    try {
      pane.running.push(each.animate({ color: [hint, next[3]] }, { ...inked, pseudoElement: "::placeholder" }));
    } catch {
      // Not every browser can move it.
    }
  }
}

/** A change of theme sets off the transitions that buttons have for the pointer. They would go their own way. */
function soothe(hosts: readonly HTMLElement[]): void {
  // Asked once for all, as each time it goes through everything that moves on the page.
  for (const scope of new Set(hosts.map((host) => host.getRootNode() as Document | ShadowRoot))) {
    for (const each of scope.getAnimations?.() ?? []) {
      if (!("transitionProperty" in each) || !/color|shadow|filter/.test(String(each.transitionProperty))) continue;
      const target = (each.effect as KeyframeEffect | null)?.target;
      if (target && hosts.some((host) => host.contains(target))) each.cancel();
    }
  }
}

function halt(pane: Pane): void {
  pane.running.forEach((each) => each.cancel());
  pane.shadow?.cancel();
  pane.running = [];
  pane.way = pane.shadow = undefined;
}

/** The last that has been seen under each pane, and not been acted on yet. */
const queue = new Map<Pane, GroundView>();
function ask(pane: Pane, view: GroundView): void {
  if (!queue.size) queueMicrotask(settle);
  queue.set(pane, view);
}
/** No more panes than this begin to turn in one frame. Each of them takes on some hundred tokens of the other theme. */
const AT_ONCE = 5;

/** All panes that have something to change, together: reading and writing by turns would lay the page out each time. */
function settle(): void {
  const touched = new Set<Band>();
  for (const [pane, view] of queue) {
    // Looked up later, for the sake of the others, it is no longer new.
    pane.view = { ...view, fresh: false };
    if (pane.band) touched.add(pane.band);
  }
  // What one of them has seen can turn the others.
  const judged = new Map([...touched].map((band) => [band, judge(band)]));
  for (const band of touched) for (const pane of band.panes) if (pane.view && !queue.has(pane)) queue.set(pane, pane.view);
  const views = [...queue].map(([pane, view]): [Pane, GroundView] => [pane, pane.band ? { ...view, ...judged.get(pane.band) } : view]);
  queue.clear();
  let room = AT_ONCE;
  const themes = new Map<Element | null, Scheme>();
  const changes: Array<Plan & { pane: Pane; was?: Look; from?: number; turns: boolean; late: boolean }> = [];
  for (const [pane, view] of views) {
    const parent = pane.host.parentElement;
    let around = themes.get(parent);
    if (!around) themes.set(parent, (around = parent ? themeOf(parent) : "light"));
    const next = plan(pane, view, around);
    const { put, over, text, calm, coloured } = next;
    // When the page itself changes its theme, all of it changes at once, also what is on its way to the one before.
    const anew = (pane.around ?? around) !== around;
    if (anew) halt(pane);
    // What opens and closes would wait for the end of it before it goes.
    const still = !pane.settled || view.fresh || anew || document.hidden || !pane.node.animate || pane.node.matches("[data-open],[data-ending-style]");
    if (!view.pending) pane.settled = true;
    const turns = put !== pane.put;
    if (turns && !still && performance.now() - pane.turned < REST) {
      lookAgain(REST);
      continue;
    }
    if (turns && !still && --room < 0) {
      queue.set(pane, pane.view ?? view);
      continue;
    }
    const { late } = pane;
    if (!view.pending) pane.late = false;
    if (turns || over !== pane.over || text !== pane.text || calm !== pane.calm || coloured !== pane.coloured) {
      changes.push({ ...next, pane, turns, late, ...(still ? {} : { was: lookOf(pane, turns), from: wayOf(pane) }) });
    }
    pane.around = around;
  }
  for (const { pane, put, over, text, calm, coloured, turns } of changes) {
    const { node, host } = pane;
    if (turns) {
      halt(pane);
      // What the page has written there in the meantime stays.
      if (put) host.setAttribute(THEME, put);
      else if (host.getAttribute(THEME) === pane.put) host.removeAttribute(THEME);
      pane.put = put;
      pane.turned = performance.now();
    } else pane.shadow?.cancel();
    if (over) node.setAttribute(OVER, over);
    else node.removeAttribute(OVER);
    if (text) node.style.setProperty(TEXT, String(text));
    else node.style.removeProperty(TEXT);
    for (const each of new Set([node, host])) each.toggleAttribute(CALM, calm);
    if (coloured) node.setAttribute(COLOURED, coloured);
    else node.removeAttribute(COLOURED);
    pane.over = over;
    pane.text = text;
    pane.calm = calm;
    pane.coloured = coloured;
  }
  const turning = changes.filter(({ turns }) => turns);
  if (turning.length) soothe(turning.map(({ pane }) => pane.host));
  const moving = changes.filter(({ was }) => was);
  const looks = moving.map(({ pane, turns }) => lookOf(pane, turns));
  if (queue.size) requestAnimationFrame(settle);
  moving.forEach(({ pane, was, from, turns, late }, i) => {
    if (turns) turn(pane, was!, looks[i]!, from!, late);
    // While it turns its shadow is on the way already.
    else if (pane.way?.clock.playState !== "running") {
      pane.shadow = pane.node.animate({ boxShadow: [was!.shadow, looks[i]!.shadow] }, { duration: SHADOW, easing: "ease-out" });
    }
  });
}

/**
 * Keeps a pane fitting to what is behind it. A small one becomes dark over what is dark and light over what is
 * light, with all that is on it, whatever the theme of the page; the shadow is deeper over text and lighter over an
 * even light ground. It never turns against a `data-mulbit-theme` the page has put on it. Returns a function that ends it.
 */
export function attachAdaptation(node: HTMLElement, { flip, host: given, size, seen: late = false }: AdaptOptions): () => void {
  const seen = late && isNear(node, 0);
  // What is written on a pane that is only a layer lies beside it.
  const host = given ?? bodyOf(node);
  const pane: Pane = {
    node,
    host,
    // Where the filter only comes with a prefix, it does not follow the theme of the pane itself.
    flip: flip && typeof CSS !== "undefined" && !!CSS.supports?.("backdrop-filter", "blur(1px)"),
    size: size ?? (() => Math.min(node.offsetWidth, node.offsetHeight)),
    put: undefined,
    over: undefined,
    text: 0,
    calm: false,
    stirred: -Infinity,
    renewed: -Infinity,
    lull: undefined,
    coloured: undefined,
    around: undefined,
    settled: seen,
    late: seen,
    turned: -Infinity,
    way: undefined,
    running: [],
    shadow: undefined,
    band: bandOf(host),
    view: undefined,
  };
  pane.band?.panes.add(pane);
  const stop = watchGround(
    node,
    (view) => {
      if (!view.blind) ask(pane, view);
    },
    host,
    seen,
  );
  return () => {
    stop();
    clearTimeout(pane.lull);
    halt(pane);
    pane.band?.panes.delete(pane);
    queue.delete(pane);
    if (pane.put && host.getAttribute(THEME) === pane.put) host.removeAttribute(THEME);
    node.removeAttribute(OVER);
    node.removeAttribute(COLOURED);
    for (const each of [node, host]) each.removeAttribute(CALM);
    node.style.removeProperty(TEXT);
  };
}
