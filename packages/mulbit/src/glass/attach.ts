import { type Appearance, appear } from "./appear.ts";
import { withLife, withOwnLens } from "./later.ts";
import { createLens, type Lens, type LooseLens, putFilter } from "./lens.ts";
import { type Corners, type Curves, ROUND } from "./optics.ts";
import { bendsItself, liesOnGlass, PLAIN_QUERIES, supportsLens, wantsPlain } from "./support.ts";
import { changeAfter, isNear, sights, sizes } from "./together.ts";
import { type Clearable, clearerTones, clearnessOf, pickClearer, TINTING } from "./tones.ts";

/** The custom property the glass recipe reads its lens from. Empty means no lens. */
export const LENS_PROPERTY = "--mulbit-glass-lens";
/** The same for the light on its rim. */
export const RIM_PROPERTY = "--mulbit-glass-light";
/**
 * Set on an element while a lens is on it, so the recipe can blur less. It is `bend` when the lens brings no
 * light for the rim, because the pane is too large for that, and the rim is painted. On one that is larger still it
 * bends nothing either, and only the tone is left of it.
 */
export const LENS_ATTRIBUTE = "data-lens";
/** How thick the glass is, from 0 for a button to 1 for a pane that fills a phone. It blurs and shades more the thicker it is. */
const THICKNESS_PROPERTY = "--mulbit-glass-thickness";
/** How much of it is there, from 0 to 1, while it comes and goes. */
const PRESENCE_PROPERTY = "--mulbit-glass-presence";
/** The tone that takes the place of the usual one: clearer, or on the way from light to dark. */
export const STEP_PROPERTY = "--mulbit-glass-tone-step";

export interface LensOptions {
  /** Width of the rounded rim in px on a pane as high as a button. It is wider on a larger pane, up to 1.8 times. @default 16 */
  bezel?: number | undefined;
  /** The rim is no wider than this share of the shorter side. @default 0.29 */
  share?: number | undefined;
  /** How far the edge throws the eye towards the middle, in widths of the rim. @default 2.55 */
  bend?: number | undefined;
  /** How far the colours split at the rim (0 to about 0.1). Costs three passes instead of one. @default 0 */
  dispersion?: number | undefined;
  /** How much light there is on the rim, as a share of the usual. @default 1 */
  light?: number | undefined;
  /** Leaves the flat middle as sharp as it is, for small letters under it. Costs four passes more. @default false */
  crisp?: boolean | undefined;
  /**
   * Lets the pane come out of nothing when it is put on the page: the bend and the light grow from none to all
   * of it. What Base UI opens and closes does so without being asked, and so does whatever has its
   * `data-starting-style` and `data-ending-style`. Not with reduced motion. @default false
   */
  materialize?: boolean | undefined;
  /**
   * For Safari, which cannot bend the page behind a pane: an element in the pane that shows the same as what lies behind
   * it, in the same place. It is bent there instead, and stays `hidden` everywhere else. Cut it off with
   * `overflow: hidden`, and move what is in it with `left` and `top`, not with `transform`.
   */
  copy?: HTMLElement | null | undefined;
}

export interface PaneOptions extends LensOptions {
  /** `false` only tells the recipe how thick the glass is, and bends nothing. */
  refraction?: boolean | undefined;
  /** Which tone the reader can make clearer or fuller, see `--mulbit-glass-tinting`. */
  tone?: Clearable | undefined;
}

/** What glass says about itself while it fits to what lies behind it. None of it is about its corners. */
const OURS = new Set([LENS_ATTRIBUTE, "data-lit", "data-over", "data-calm", "data-coloured", "data-mulbit-theme"]);
/** Milliseconds without a new size after which a pane has come to rest. */
const SETTLE = 140;
/** A pane thinner than this has no room for a rim. */
const LEAST = 20;

let watcher: MutationObserver | undefined;
/** The page's Content-Security-Policy does not let us load our own maps. A lens without its map would shift the page. */
let blocked = false;
const refreshers = new Set<() => (() => void) | void>();

const SETTINGS = ["data-mulbit-transparency", "data-mulbit-refraction", "data-mulbit-contrast", "data-mulbit-glass"];

/** Whether this glass is not to bend anything: the reader's system or an element around it says so. */
export function isPlain(node: Element): boolean {
  if (!watcher) {
    watcher = new MutationObserver(refreshLenses);
    for (const query of PLAIN_QUERIES) window.matchMedia(query).addEventListener?.("change", refreshLenses);
    document.addEventListener("securitypolicyviolation", (event) => {
      // A policy that only reports lets them through.
      if (blocked || event.disposition !== "enforce" || !event.effectiveDirective.startsWith("img-src") || !event.blockedURI.startsWith("data")) return;
      blocked = true;
      refreshLenses();
    });
  }
  // Observing the same node again only replaces the options, so this is safe to repeat. Its only children are
  // the head and the body: a page that replaces its body takes the filters away from panes that stay.
  watcher.observe(node.ownerDocument.documentElement, { attributes: true, attributeFilter: SETTINGS, childList: true });
  // In another pane there is no page to bend (see `nested` in the recipe).
  if (liesOnGlass(node)) return true;
  return blocked || node.closest('[data-mulbit-refraction="off"]') !== null || wantsPlain(node);
}

/**
 * Asks every pane on the page to look at itself and its surroundings again. Panes notice a new size, new
 * corners that come with an attribute of their own, and the `data-mulbit-` settings on `<html>`. It is
 * needed when such a setting or `--mulbit-glass-tinting` changed on another element, or when corners changed
 * for another reason, such as a class name further up or a media query, while the size stayed as it was.
 * They also look again at what is behind them: for a page that has moved something under them in an animation
 * of its own, which no event tells of.
 */
export function refreshLenses(): void {
  changeAfter([...refreshers].map((refresh) => refresh()));
}

/**
 * For panes that keep a lens of their own: calls `refresh` whenever they have to look again, and what it returns
 * after all of them have looked. Returns how to end it.
 */
export function onRefresh(refresh: () => (() => void) | void): () => void {
  refreshers.add(refresh);
  return () => refreshers.delete(refresh);
}

const px = (value: string, side: number) =>
  value.endsWith("%") ? (parseFloat(value) / 100) * side : parseFloat(value) || 0;

export function cornersOf(node: Element, width: number, style = getComputedStyle(node)): Corners {
  return [
    px(style.borderTopLeftRadius, width),
    px(style.borderTopRightRadius, width),
    px(style.borderBottomRightRadius, width),
    px(style.borderBottomLeftRadius, width),
  ];
}

/** `superellipse(1.5)`, as every `corner-shape` is written in computed style, as the exponent of its curve. Hollow corners are taken as cut off. */
function curveOf(shape: unknown): number {
  const written = /superellipse\((.+)\)/.exec(String(shape));
  if (!written) return 2;
  const power = written[1] === "infinity" ? 5 : written[1] === "-infinity" ? 0 : Number(written[1]);
  return 2 ** Math.min(5, Math.max(0, Number.isFinite(power) ? power : 1));
}

/** How the corners of an element are curved. Round, where the browser has no `corner-shape`. */
export function curvesOf(node: Element, style = getComputedStyle(node)): Curves {
  const { cornerTopLeftShape, cornerTopRightShape, cornerBottomRightShape, cornerBottomLeftShape } = style as CSSStyleDeclaration & Record<string, unknown>;
  return cornerTopLeftShape === undefined
    ? ROUND
    : [curveOf(cornerTopLeftShape), curveOf(cornerTopRightShape), curveOf(cornerBottomRightShape), curveOf(cornerBottomLeftShape)];
}

/** Shorter sides of a button and of a pane that is as thick as glass gets, in px. */
const THIN = 44;
const FULL = 400;
/** Glass gets thicker with its size: by as much from 44 to 88 px as from 88 to 176. */
export const thicknessOf = (width: number, height: number): number =>
  Math.min(1, Math.max(0, Math.log2(Math.min(width, height) / THIN) / Math.log2(FULL / THIN)));

/** The rim of a pane, and how far its edge bends, in px. */
export function rimOf(width: number, height: number, { bezel = 16, share = 0.29, bend = 2.55 }: LensOptions = {}): { bezel: number; bend: number } {
  const rim = Math.max(1, Math.min(bezel * (1 + 0.8 * thicknessOf(width, height)), share * Math.min(width, height)));
  return { bezel: rim, bend: bend * rim };
}

/**
 * One side of a pane, to a px of the screen. Whole px, as in `offsetWidth`, would leave the line of light on the rim
 * beside the edge: hardly any button with a word on it is a whole number of px wide.
 */
function fine(exact: number | undefined, whole: number): number {
  const ratio = window.devicePixelRatio || 1;
  // In vertical writing the two sides are the other way round. Then whole px have to do.
  return exact === undefined || Math.abs(exact - whole) > 0.5 ? whole : Math.round(exact * ratio) / ratio;
}

const sameList = (one: readonly number[], other: readonly number[]) => one.every((value, i) => value === other[i]);

/**
 * Puts a lens on a pane of glass and keeps it fitting: through changes of size and corners, only while the
 * pane is near the screen, and never where the reader asked for less transparency. Returns a function that
 * takes it off again. Where the browser cannot draw it, the glass is frosted and still gets thicker with its size.
 */
export function attachLens(node: HTMLElement, options: LensOptions = {}): () => void {
  if (typeof window === "undefined") return () => {};
  const { copy } = options;
  const undo = [attachPane(node, options), withLife(({ watchWindow }) => watchWindow(node))];
  if (copy && bendsItself()) undo.push(withOwnLens(({ attachCopy }) => attachCopy(node, copy, options)));
  return () => undo.forEach((each) => each());
}

/** All that a pane of glass has to be told about itself. */
export function attachPane(node: HTMLElement, options: PaneOptions = {}): () => void {
  if (typeof window === "undefined" || typeof ResizeObserver === "undefined") return () => {};
  const { refraction = true, dispersion = 0, light, crisp = false, materialize = false, tone } = options;
  const bends = refraction && supportsLens();
  let lens: Lens | null = null;
  /** The lens of a pane that is on its way in or out. */
  let loose: LooseLens | undefined;
  let corners: Corners = [0, 0, 0, 0];
  let curves: Curves = ROUND;
  /** The corners as an inline style has them. */
  let written = "";
  /** Not known until the pane has a size. */
  let near = typeof IntersectionObserver === "undefined" ? true : undefined;
  let width = 0;
  let height = 0;
  let thickness = -1;
  let presence = 1;
  let last = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const wear = ({ filter, rim }: Pick<Lens, "filter" | "rim">) => {
    node.style.setProperty(LENS_PROPERTY, filter);
    if (rim) node.style.setProperty(RIM_PROPERTY, rim);
    else node.style.removeProperty(RIM_PROPERTY);
    node.setAttribute(LENS_ATTRIBUTE, rim ? "" : "bend");
  };
  const takeOff = () => {
    if (!lens) return;
    for (const property of [LENS_PROPERTY, RIM_PROPERTY, STEP_PROPERTY]) node.style.removeProperty(property);
    node.removeAttribute(LENS_ATTRIBUTE);
    loose?.release();
    lens.release();
    lens = null;
    loose = undefined;
  };
  /** Puts on the lens there is. On the way in or out its strength changes in every frame, and other panes must not change with it. */
  const wearLens = () => {
    loose?.release();
    loose = undefined;
    if (!lens) return;
    if (presence < 1) (loose = lens.loosen()).set(presence);
    wear(loose ?? lens);
  };
  const setTone = (step: number, scope: Document | ShadowRoot) => {
    if (!tone || !step) return node.style.removeProperty(STEP_PROPERTY);
    clearerTones(tone, step).forEach((filter) => putFilter(filter, scope));
    node.style.setProperty(STEP_PROPERTY, pickClearer(tone, step));
  };
  /** Looks at the pane, and returns how to change it. What we write ourselves is no news. */
  const fit = (moving: boolean) => {
    const fits = bends && near && node.isConnected && Math.min(width, height) >= LEAST && !isPlain(node);
    if (!fits) return quietly(takeOff);
    const style = getComputedStyle(node);
    corners = cornersOf(node, width, style);
    curves = curvesOf(node, style);
    written = node.style.borderRadius;
    const step = tone ? clearnessOf(style.getPropertyValue(TINTING)) : 0;
    // Asked now, as it may have been outside of the page when it was made.
    const scope = node.getRootNode() as Document | ShadowRoot;
    return quietly(() => {
      if (moving && !loose && lens?.stretch?.(width, height, corners)) return;
      const next = createLens({ width, height, corners, curves, ...rimOf(width, height, options), dispersion, light, crisp }, moving, scope);
      if (!next) return takeOff();
      setTone(step, scope);
      lens?.release();
      lens = next;
      wearLens();
    });
  };
  const quietly = (change: () => void) => () => {
    change();
    looks.takeRecords();
  };
  const refresh = () => (bends ? fit(false) : undefined);

  const unsize = sizes.observe(node, ({ borderBoxSize }) => {
    const box = borderBoxSize?.[0];
    const [wide, high] = [fine(box?.inlineSize, node.offsetWidth), fine(box?.blockSize, node.offsetHeight)];
    if (wide === width && high === height) return;
    // When it gets a size, as also one that was hidden does, the observer would only tell after the first picture of it.
    if (!(width && height) && wide && high) near ||= bends && isNear(node);
    width = wide;
    height = high;
    const thick = width && height ? Math.round(thicknessOf(width, height) * 50) / 50 : thickness;
    const now = performance.now();
    // Two sizes in quick succession are a motion: draw it roughly now and well once it has come to rest.
    const moving = lens !== null && now - last < SETTLE;
    last = now;
    clearTimeout(timer);
    if (moving) timer = setTimeout(() => refresh()?.(), SETTLE);
    const change = bends ? fit(moving) : undefined;
    return quietly(() => {
      if (thick !== thickness) node.style.setProperty(THICKNESS_PROPERTY, String((thickness = thick)));
      change?.();
    });
  });

  // Other corners need another lens, and no observer tells of them.
  const look = () => {
    if (!lens) return;
    const style = getComputedStyle(node);
    if (!sameList(cornersOf(node, width, style), corners) || !sameList(curvesOf(node, style), curves)) refresh()?.();
  };
  const looks = new MutationObserver((records) => {
    appearance?.look();
    // The light of a touch writes a style in every frame. Only one for the corners is worth a look.
    if (records.some(({ attributeName }) => attributeName !== "style" && !OURS.has(attributeName!)) || node.style.borderRadius !== written) look();
  });
  looks.observe(node, { attributes: true });
  const appearance: Appearance | undefined = appear(node, materialize, (reached) => {
    presence = reached;
    if (presence === 1) node.style.removeProperty(PRESENCE_PROPERTY);
    else node.style.setProperty(PRESENCE_PROPERTY, presence.toFixed(3));
    if (loose && presence < 1) loose.set(presence);
    else wearLens();
    looks.takeRecords();
  });
  const landed = (event: TransitionEvent) => {
    if (event.target === node && event.propertyName.endsWith("radius")) look();
  };
  node.addEventListener("transitionend", landed);

  const unsee =
    bends && near === undefined
      ? sights.observe(node, ({ isIntersecting }) => {
          if (isIntersecting === near) return;
          near = isIntersecting;
          return refresh();
        })
      : undefined;
  refreshers.add(refresh);

  return () => {
    clearTimeout(timer);
    appearance?.end();
    unsize();
    looks.disconnect();
    node.removeEventListener("transitionend", landed);
    unsee?.();
    refreshers.delete(refresh);
    takeOff();
    for (const property of [THICKNESS_PROPERTY, PRESENCE_PROPERTY]) node.style.removeProperty(property);
  };
}
