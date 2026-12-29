import { cellAt, type Copy, copyOf, copyOfCanvas, copyOfImage, copyOfUrl, gradientAt, measure, type Picture, type Shade, shadeOf, split } from "./paint.ts";
import { childrenOf, parentOf } from "../utils/children.ts";

/**
 * A page cannot read its own pixels. This works out what lies behind an element from the document instead:
 * at a few points it goes down through everything that is painted there, until something covers the rest.
 */

/** A page says with it how bright an element is where that cannot be read: `"light"` or `"dark"`. */
const GROUND_ATTRIBUTE = "data-mulbit-ground";

/** What lies behind an element. All numbers go from 0 to 1. */
export interface Ground {
  /** 0 is black and 1 is white. Of the part that is known, and without the text on it. */
  brightness: number;
  /** How much of it is known. Pictures from another site and frames are not. */
  sure: number;
  /** The darkest and the brightest of the places looked at, as `brightness`. */
  least: number;
  most: number;
  /** How much of the element lies over text. Small letters and pale ones count for less. */
  text: number;
  /** One colour, or close to it, whatever is written on it. */
  even: boolean;
  /** How far it is from grey, as far as colours in CSS say so. */
  vivid: number;
  /** Something in it is still being loaded, so it will be another one soon. */
  pending: boolean;
  /** A video or a canvas: it changes without any event. */
  moving: boolean;
}

interface Layer {
  /** A gradient as it is written, or a picture. */
  css: string;
  url: string | undefined;
  size: string;
  position: string;
  repeat: string;
  fixed: boolean;
}

/** What one element paints, apart from its children. */
interface Surface {
  /** How it was written when it was read. */
  sign: string;
  /** Its opacity together with that of what it is in. */
  fade: number;
  /** What the page says about its brightness. */
  said: Shade | undefined;
  /** What a filter on it, or on what it is in, makes of a brightness. */
  filter: ((light: number) => number) | undefined;
  colour: Shade | undefined;
  layers: readonly Layer[] | undefined;
  /** A gradient it fades out with. */
  mask: string | undefined;
  media: "image" | "video" | "canvas" | "blank" | undefined;
  /** How the picture fits into its box, and where it lies in it. */
  fit: readonly [fit: string, position: string] | undefined;
  /** The colour of the text that lies directly in it, and how much its size makes of it, from 0 to 1. */
  text: { ink: Shade; size: number } | undefined;
  /** A `::before` or `::after` that covers it: a shade over a picture. */
  veil: Surface | undefined;
  /** The pointer goes through that, so no hit test says that it lies over the children. */
  veiled: boolean;
}

/** What the pointer goes through. No hit test finds it. */
interface Ghost {
  node: Element;
  /** Whether it lies under its brothers. */
  under: boolean;
  /** Its `z-index`. */
  level: number;
}

/** Beneath this what is left to see is not worth looking for. */
const COVERED = 0.03;
/** Of more children than this only so many at either end are searched for ghosts, where a background and a shade are. */
const MANY = 32;
const ENDS = 4;
/** Elements that are searched for ghosts beside those that are hit, at most. */
const REACH = 64;
/** More elements than this are not gone through for where they are. To look at one pane takes about as long. */
const MUCH = 300;
/** More letters than this are not searched for their lines. */
const LONG = 1200;
/** Px of letters from which on they count in full. Smaller ones blur into a pale grey under glass. */
const BODY = 16;
/** How much of a block of text its lines cover. */
const LINES = 0.75;

let surfaces = new WeakMap<Element, Surface | null>();
/** What the pointer goes through in an element, from the back to the front. */
let ghosts = new WeakMap<Element, readonly Ghost[]>();
let styles = new WeakMap<Element, CSSStyleDeclaration>();
let read = 0;
/** Milliseconds a surface is believed without an event that says otherwise, such as a colour on hover. */
const BELIEVED = 1500;

/** Everything is read anew in the next look. */
export function forgetSurfaces(): void {
  surfaces = new WeakMap();
  ghosts = new WeakMap();
  styles = new WeakMap();
  standings = new WeakMap();
  raised = new WeakMap();
  frames = new WeakMap();
  boxes = new Map();
  canvas = outer = undefined;
  read = performance.now();
}

/** What is measured once in a look. */
let boxes = new Map<Element, DOMRect>();
/** The outer parts of the page, and where they are. */
let outer: ReadonlyArray<readonly [node: Element, box: DOMRect]> | undefined;
/** Before a round of looks: places have changed, colours only now and then. */
export function startLook(): void {
  boxes = new Map();
  outer = undefined;
  if (performance.now() - read > BELIEVED) forgetSurfaces();
}
function styleOf(node: Element): CSSStyleDeclaration {
  let style = styles.get(node);
  if (!style) styles.set(node, (style = getComputedStyle(node)));
  return style;
}
function boxOf(node: Element): DOMRect {
  let box = boxes.get(node);
  if (!box) boxes.set(node, (box = node.getBoundingClientRect()));
  return box;
}

/** What lay behind an element at the last look, and how far from it. */
interface Trail {
  own: Element;
  /** Colours are read anew from time to time, and whenever the page has changed. Then it is worth nothing. */
  of: typeof surfaces;
  box: DOMRect;
  columns: readonly Column[];
  /** The places that were left out: those with an odd number, or with an even one. */
  left: 0 | 1 | undefined;
  /** All that has been found at the places looked at. */
  met: ReadonlySet<Element>;
  /** As long as all of these are where they were, nothing else is there. Undefined when that is not so. */
  places: ReadonlyArray<readonly [node: Element, ...place: number[]]> | undefined;
  ground: Ground;
}
const trails = new WeakMap<Element, Trail>();
/** The element has been where nobody asked what else has come there. */
export const forgetTrail = (node: Element): void => void trails.delete(node);

/** From one element to another. How far the other one has been scrolled tells of what is in it. */
function placeOf(node: Element, from: DOMRect): number[] {
  const { left, top, width, height } = boxOf(node);
  return [left - from.left, top - from.top, width, height, node.scrollLeft, node.scrollTop];
}
const hasKept = ({ places = [] }: Trail, box: DOMRect) => places.every(([each, ...was]) => placeOf(each, box).every((value, i) => Math.abs(value - was[i]!) < 0.6));
/** Whether all that lay behind the element has come along with it: a button in a page that scrolls. */
function hasStayed(node: Element, box: DOMRect, own: Element): Ground | undefined {
  const trail = trails.get(node);
  if (!trail?.places || trail.own !== own || trail.of !== surfaces || trail.left !== undefined || !isWhole(box)) return;
  return hasKept(trail, box) ? trail.ground : undefined;
}
const isWhole = ({ left, top, right, bottom }: DOMRect) => left >= 0 && top >= 0 && right <= innerWidth && bottom <= innerHeight;

type Area = Pick<DOMRect, "left" | "top" | "right" | "bottom">;
const within = (box: Area, x: number, y: number) => x >= box.left && x < box.right && y >= box.top && y < box.bottom;
const seen = (shade: Shade | undefined): Shade | undefined => (shade && shade[1] > 0 ? shade : undefined);

function layersOf(style: CSSStyleDeclaration): Layer[] | undefined {
  const { backgroundImage } = style;
  if (!backgroundImage || backgroundImage === "none" || style.backgroundClip === "text") return;
  const lists = [style.backgroundSize, style.backgroundPosition, style.backgroundRepeat, style.backgroundAttachment].map((list) => split(list || ""));
  const nth = (list: number, i: number, fallback: string) => lists[list]![i % (lists[list]!.length || 1)] || fallback;
  return split(backgroundImage).flatMap((css, i) =>
    css === "none"
      ? []
      : {
          css,
          url: /url\("((?:[^"\\]|\\.)*)"\)/.exec(css)?.[1],
          size: nth(0, i, "auto"),
          position: nth(1, i, "0% 0%"),
          repeat: nth(2, i, "repeat"),
          fixed: nth(3, i, "scroll") === "fixed",
        },
  );
}

/** A picture that is made darker so that one can read on it, or a drawing that is turned round in the dark. */
function filterOf({ filter }: CSSStyleDeclaration, around: Surface["filter"]): Surface["filter"] {
  let whole = around;
  // The last one comes first, as each hands on to the one after it.
  for (const [, name, value] of [...(filter ?? "").matchAll(/(brightness|invert)\(([\d.]+)\)/g)].reverse()) {
    const [share, next] = [+value!, whole];
    whole = (light) => {
      const own = Math.min(1, name === "invert" ? light + (1 - 2 * light) * Math.min(1, share) : light * share);
      return next ? next(own) : own;
    };
  }
  return whole;
}

const signOf = ({ backgroundColor, backgroundImage, opacity, filter, visibility }: CSSStyleDeclaration) => [backgroundColor, backgroundImage, opacity, filter, visibility].join();
const paint = (style: CSSStyleDeclaration, fade: number, filter?: Surface["filter"]): Surface => ({
  sign: signOf(style),
  fade,
  said: undefined,
  filter: filterOf(style, filter),
  colour: seen(shadeOf(style.backgroundColor)),
  layers: layersOf(style),
  mask: /^(?:repeating-)?[a-z]+-gradient\(/.test(style.maskImage) ? split(style.maskImage)[0] : undefined,
  media: undefined,
  fit: undefined,
  text: undefined,
  veil: undefined,
  veiled: false,
});

function veilOf(node: Element, name: "::before" | "::after", box: CSSStyleDeclaration): Surface | undefined {
  const style = getComputedStyle(node, name);
  if (!style.content || style.content === "none" || style.content === "normal" || (style.position !== "absolute" && style.position !== "fixed")) return;
  // It has to cover the element. A dot or a line in it does not.
  if (parseFloat(style.width) < parseFloat(box.width) * 0.9 || parseFloat(style.height) < parseFloat(box.height) * 0.9) return;
  const surface = paint(style, parseFloat(style.opacity) || 0);
  const level = parseInt(style.zIndex, 10) || 0;
  surface.veiled = style.pointerEvents === "none" && (level > 0 || (level === 0 && name === "::after"));
  return surface.colour || surface.layers ? surface : undefined;
}

const MEDIA: Record<string, Surface["media"]> = { IMG: "image", VIDEO: "video", CANVAS: "canvas", IFRAME: "blank", OBJECT: "blank", EMBED: "blank" };

const PLACES: Record<string, string> = { Min: "0%", Mid: "50%", Max: "100%" };
/** An `<image>` in a drawing, as a layer that fills the box it has on the screen. */
function pictureIn(node: SVGImageElement): Layer[] | undefined {
  const url = node.href?.baseVal;
  if (!url) return;
  const ratio = node.getAttribute("preserveAspectRatio") ?? "";
  const [, x = "Mid", y = "Mid"] = /x(M..)Y(M..)/.exec(ratio) ?? [];
  const size = ratio.includes("none") ? "fill" : ratio.includes("slice") ? "cover" : "contain";
  return [{ css: "", url, size, position: `${PLACES[x]} ${PLACES[y]}`, repeat: "no-repeat", fixed: false }];
}

/** `null` for glass: it lets through what is behind it. */
function surfaceOf(node: Element): Surface | null {
  const known = surfaces.get(node);
  if (known !== undefined) return known;
  const parent = parentOf(node);
  const around = parent ? surfaceOf(parent) : undefined;
  let surface: Surface | null = null;
  if (around !== null && !node.classList.contains("mulbit-glass")) {
    const style = styleOf(node);
    const opacity = style.opacity === "" ? 1 : +style.opacity;
    surface = paint(style, (around?.fade ?? 1) * opacity, around?.filter);
    const said = node.getAttribute(GROUND_ATTRIBUTE);
    surface.said = said === "light" ? [1, 1] : said === "dark" ? [0, 1] : around?.said;
    if (node instanceof SVGElement) {
      // A shape is hit where it is filled. A gradient or a pattern in it is not looked up.
      const fill = node instanceof SVGGraphicsElement && !(node instanceof SVGSVGElement) ? style.fill : "none";
      // A picture says of itself that it is filled with black.
      if (node.localName === "image") surface.layers = pictureIn(node as SVGImageElement);
      else if (fill.startsWith("url(")) surface.media = "blank";
      else if (fill !== "none" && fill) {
        const [light, alpha] = shadeOf(fill) ?? [0, 0];
        surface.colour = seen([light, alpha * +(style.fillOpacity || 1)]);
      }
    } else {
      surface.media = MEDIA[node.tagName];
      if (surface.media) surface.fit = [style.objectFit || "fill", style.objectPosition || "50% 50%"];
      for (let child = node.firstChild; child; child = child.nextSibling) {
        if (child.nodeType !== 3 || !/\S/.test((child as Text).data)) continue;
        const ink = seen(shadeOf(style.color));
        surface.text = ink && { ink, size: Math.min(1, ((parseFloat(style.fontSize) || BODY) / BODY) ** 1.5) };
        break;
      }
      surface.veil = veilOf(node, "::after", style) ?? veilOf(node, "::before", style);
    }
  }
  surfaces.set(node, surface);
  return surface;
}

/** All the children, or those at either end of a long list. */
function* endsOf(node: Element): Generator<Element> {
  const count = node.childElementCount;
  if (count <= MANY) return yield* childrenOf(node);
  for (const step of ["nextElementSibling", "previousElementSibling"] as const) {
    let child = step === "nextElementSibling" ? node.firstElementChild : node.lastElementChild;
    for (let i = 0; child && i < ENDS; i++, child = child[step]) yield child;
  }
}

/** Its `z-index` where the pointer goes through an element and something of it can be seen. */
function levelOf(node: Element): number | undefined {
  const { pointerEvents, visibility, display, zIndex } = styleOf(node);
  if ((pointerEvents !== "none" && !node.hasAttribute("inert")) || visibility === "hidden" || display === "none") return;
  return parseInt(zIndex, 10) || 0;
}
const isPane = (node: Element) => node.classList.contains("mulbit-glass") || node.hasAttribute("data-mulbit-lenses");

/**
 * What no hit test finds in an element that has been hit. What has no box of its own, such as a `<picture>` around a
 * photo that lies elsewhere, is never hit either, and is looked into.
 */
function ghostsIn(node: Element): readonly Ghost[] {
  let found = ghosts.get(node) as Ghost[] | undefined;
  if (found) return found;
  ghosts.set(node, (found = []));
  if (node instanceof SVGElement) return found;
  let before = true;
  let room = MANY;
  const search = (around: Element) => {
    for (const child of endsOf(around)) {
      if (isPane(child)) continue;
      if (around !== node && --room < 0) return;
      const style = styleOf(child);
      if (style.display === "none") continue;
      const level = levelOf(child);
      if (level === undefined && style.visibility === "hidden") continue;
      // Behind the others when it says so or comes first. A positioned one that comes later lies over them.
      if (level !== undefined) found.push({ node: child, level, under: level < 0 || (level === 0 && (before || style.position === "static")) });
      else if (child.firstElementChild && (style.display === "contents" || !boxOf(child).width || !boxOf(child).height)) search(child);
      else before = false;
    }
  };
  search(node);
  // Those that are alike stay in the order they are in.
  found.sort((one, other) => one.level - other.level);
  return found;
}

/** Where on the picture a point falls, or nothing when it is beside it. */
function onPicture(picture: Picture, fit: string, position: string, repeat: boolean, x: number, y: number, width: number, height: number): Shade | undefined {
  let wide = picture.width;
  let high = picture.height;
  if (fit === "cover" || fit === "contain" || fit === "scale-down") {
    const pick = fit === "cover" ? Math.max : Math.min;
    const scale = pick(width / wide, height / high, ...(fit === "scale-down" ? [1] : []));
    wide *= scale;
    high *= scale;
  } else if (fit === "fill") [wide, high] = [width, height];
  else if (/\d/.test(fit)) {
    const [across = "auto", down = "auto"] = split(fit, " ");
    const ratio = wide / high;
    const sizes = [across === "auto" ? undefined : measure(across, width), down === "auto" ? undefined : measure(down, height)];
    wide = sizes[0] ?? sizes[1]! * ratio;
    high = sizes[1] ?? sizes[0]! / ratio;
  }
  if (!wide || !high) return;
  const [left = "50%", top = "50%"] = split(position, " ");
  let u = (x - measure(left, width - wide)) / wide;
  let v = (y - measure(top, height - high)) / high;
  if (repeat) [u, v] = [u - Math.floor(u), v - Math.floor(v)];
  return u < 0 || u > 1 || v < 0 || v > 1 ? undefined : cellAt(picture, u, v);
}

const films = new WeakMap<Element, { at: number; time: number; picture: Copy }>();
/** Milliseconds a picture of a video or a canvas is used. */
const FILM = 700;

/** Nothing tells that a canvas is drawn on. A video says when it starts, stops and jumps, but nobody hears it in a shadow root. */
const isRunning = (node: HTMLVideoElement | HTMLCanvasElement) => !(node instanceof HTMLVideoElement) || !(node.paused || node.ended) || node.getRootNode() !== document;

function filmOf(node: HTMLVideoElement | HTMLCanvasElement): Copy {
  const kept = films.get(node);
  const now = performance.now();
  // Where it has stopped or jumped to stays, and is looked at once.
  const { currentTime: time, paused } = node as HTMLVideoElement;
  if (kept && now - kept.at < FILM && !(paused && kept.time !== time)) return kept.picture;
  let picture: Copy;
  if (node instanceof HTMLVideoElement) {
    if (node.poster && (node.readyState < 2 || (node.paused && !node.currentTime))) return copyOfUrl(node.poster);
    // Nothing is on its way unless it says that it is loading (2).
    picture = node.readyState >= 2 ? copyOf(node, node.videoWidth, node.videoHeight) : node.networkState === 2 ? undefined : null;
  } else picture = copyOfCanvas(node);
  films.set(node, { at: now, time, picture });
  return picture;
}

/** What is being added up at one point. */
class Column {
  /** How much light still gets through to what lies further down. */
  left = 1;
  light = 0;
  vivid = 0;
  /** How much of what is seen here cannot be told. */
  blank = 0;
  pending = false;
  moving = false;
  /** The filter of what is being painted. */
  filter: Surface["filter"];
  /** The element itself can be seen here. */
  found = false;
  /** What is written there. */
  readonly texts: Element[] = [];
  /** What the pointer goes through and has been looked at. */
  readonly ghosts = new Set<Element>();
  /** All that has had a part in it. */
  readonly met = new Set<Element>();
  /** Something in it stays behind while the page scrolls. */
  fixed = false;
  readonly x: number;
  readonly y: number;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  add(shade: Shade | undefined, fade: number): void {
    if (!shade) return;
    const share = this.left * shade[1] * fade;
    this.light += share * (this.filter ? this.filter(shade[0]) : shade[0]);
    this.vivid += share * (shade[2] ?? 0);
    this.left -= share;
  }

  hide(fade: number): void {
    const share = this.left * fade;
    this.blank += share;
    this.left -= share;
  }

  /** A picture, one that cannot be read, or one that will come. */
  picture(copy: Copy, fade: number, place: (picture: Picture) => Shade | undefined): void {
    if (copy) return this.add(place(copy), fade);
    if (copy === undefined) this.pending = true;
    this.hide(fade);
  }
}

function layDown(column: Column, { colour, layers, fade, mask, filter }: Surface, box: () => DOMRect): void {
  column.filter = filter;
  if (mask) {
    const area = box();
    fade *= gradientAt(mask, column.x - area.left, column.y - area.top, area.width, area.height)?.[1] ?? 1;
  }
  if (layers) {
    const own = box();
    for (const layer of layers) {
      const area = layer.fixed ? new DOMRect(0, 0, innerWidth, innerHeight) : own;
      column.fixed ||= layer.fixed;
      const [x, y] = [column.x - area.left, column.y - area.top];
      if (layer.url !== undefined) {
        column.picture(copyOfUrl(layer.url.replace(/\\(.)/g, "$1")), fade, (picture) =>
          onPicture(picture, layer.size, layer.position, !layer.repeat.startsWith("no-repeat"), x, y, area.width, area.height),
        );
      } else if (layer.css.includes("gradient(")) {
        const [wide = "auto", high = wide] = split(layer.size, " ");
        const size = /\d/.test(layer.size) ? [measure(wide, area.width) || area.width, measure(high, area.height) || area.height] : [area.width, area.height];
        const [left = "0%", top = "0%"] = split(layer.position, " ");
        let u = x - measure(left, area.width - size[0]!);
        let v = y - measure(top, area.height - size[1]!);
        if (!layer.repeat.startsWith("no-repeat")) [u, v] = [u - Math.floor(u / size[0]!) * size[0]!, v - Math.floor(v / size[1]!) * size[1]!];
        else if (u < 0 || v < 0 || u > size[0]! || v > size[1]!) continue;
        const shade = gradientAt(layer.css, u, v, size[0]!, size[1]!);
        if (shade) column.add(shade, fade);
        else column.hide(fade);
      } else column.hide(fade);
    }
  }
  column.add(colour, fade);
}

/** What is in an element, also in its shadow root. */
function* insideOf(node: Element): Generator<Element> {
  yield* childrenOf(node);
  for (let child = node.shadowRoot?.firstElementChild; child; child = child.nextElementSibling) yield child;
}
/** Nothing is known of an element of which nothing is known of what it is in. */
function forgetIn(node: Element): void {
  if (surfaces.delete(node)) for (const child of insideOf(node)) forgetIn(child);
}
/** These have changed in themselves, and are read anew with all that is in them. */
export function forgetSurfacesOf(...lists: ReadonlyArray<Iterable<Element>>): void {
  let some = false;
  for (const list of lists) {
    for (const node of list) {
      some = true;
      forgetIn(node);
      // The colour of the page itself.
      if (node === document.documentElement) canvas = undefined;
    }
  }
  if (!some) return;
  ghosts = new WeakMap();
  standings = new WeakMap();
  raised = new WeakMap();
  frames = new WeakMap();
}
const overlaps = (one: DOMRect, other: DOMRect) => one.left < other.right && one.right > other.left && one.top < other.bottom && one.bottom > other.top;

/**
 * Something has changed in these elements, and nothing outside of them. Returns what tells whether that can have
 * changed what lies behind a pane: it is in one of them, something in them lay behind it when it was looked at last,
 * or does now. Undefined when so much is in them that it is less work to look at every pane.
 */
export function stirUp(roots: ReadonlySet<Element>): ((node: Element, own: Element) => boolean) | undefined {
  // Glass is no ground, and neither is what lies on it.
  const parts = [...roots].filter((node) => !node.closest(".mulbit-glass"));
  for (const node of parts) {
    // A drawing ends where its box does.
    if (!(node instanceof SVGElement) || styleOf(node).overflow === "visible") for (const child of insideOf(node)) if (!child.classList.contains("mulbit-glass")) parts.push(child);
    if (parts.length > MUCH) return;
  }
  const drawn = parts.map((node) => [node, boxOf(node)] as const);
  forgetSurfacesOf(roots);
  const known = new Map<Element, boolean>(Array.from(roots, (node) => [node, true]));
  const isIn = (node: Element): boolean => {
    let answer = known.get(node);
    if (answer === undefined) {
      const parent = parentOf(node);
      known.set(node, (answer = !!parent && isIn(parent)));
    }
    return answer;
  };
  return (node, own) => {
    const trail = trails.get(node);
    const box = boxOf(node);
    if (!isIn(own) && !(trail && [...trail.met].some(isIn)) && !drawn.some(([each, area]) => overlaps(area, box) && !own.contains(each))) return false;
    if (trail) trail.places = undefined;
    return true;
  };
}

/**
 * Tells of a pane whether something that lay behind it when it was looked at last has other colours by now, or another
 * place. That takes far less than to look, and finds what a rule of the page has changed from afar, but nothing new there.
 */
export function turnedSince(): (node: Element) => boolean {
  const known = new Map<Element, boolean>();
  const isOther = (node: Element, { of }: Trail) => {
    let answer = known.get(node);
    if (answer === undefined) {
      known.set(node, (answer = of.get(node)?.sign !== signOf(styleOf(node))));
      if (answer) forgetSurfacesOf([node]);
    }
    return answer;
  };
  return (node) => {
    const trail = trails.get(node);
    if (!trail) return false;
    const turned = [...trail.met].filter((each) => isOther(each, trail)).length > 0 || !hasKept(trail, boxOf(node));
    if (turned) trail.places = undefined;
    return turned;
  };
}

/** Whose background fills the whole window: that of `<html>`, or else that of `<body>`. */
const pageNode = () =>
  [document.documentElement, document.body].find((node) => {
    const surface = node && surfaceOf(node);
    return surface && (surface.colour || surface.layers);
  });

/** The element itself: what is drawn in it, then its background. */
function paintNode(column: Column, node: Element, surface: Surface): void {
  if ((node === document.body || node === document.documentElement) && node === pageNode()) return;
  if (surface.media === "blank") column.hide(surface.fade);
  else if (surface.media) {
    const film = surface.media === "image" ? undefined : filmOf(node as HTMLVideoElement);
    const box = boxOf(node);
    const [fit, position] = surface.fit!;
    column.moving ||= surface.media !== "image" && isRunning(node as HTMLVideoElement);
    column.filter = surface.filter;
    column.picture(surface.media === "image" ? copyOfImage(node as HTMLImageElement) : film, surface.fade, (picture) =>
      onPicture(picture, fit, position, false, column.x - box.left, column.y - box.top, box.width, box.height),
    );
  }
  if (surface.colour || surface.layers) layDown(column, surface, () => boxOf(node));
}

const lifts = ({ veil, fade, filter }: Surface): Surface => ({ ...veil!, fade: veil!.fade * fade, filter });

/** What is known without looking, with all that is done to it. */
const say = (column: Column, shade: Shade): void => {
  column.filter = undefined;
  column.add(shade, 1);
};

/** With any of these an element is drawn like a positioned one, and what is in it stays on its level. */
const CLOSES = ["transform", "translate", "scale", "rotate", "filter", "backdropFilter", "webkitBackdropFilter", "perspective", "clipPath"] as const;
interface Standing {
  /** Its `z-index`, where it has one. */
  level: number | undefined;
  /** Drawn above what simply follows the text. */
  placed: boolean;
  closed: boolean;
}
let standings = new WeakMap<Element, Standing>();
function standingOf(node: Element): Standing {
  let standing = standings.get(node);
  if (!standing) {
    const style = styleOf(node) as CSSStyleDeclaration & { webkitBackdropFilter?: string };
    const isPlaced = (style.position || "static") !== "static";
    const closed = +(style.opacity || 1) < 1 || style.isolation === "isolate" || CLOSES.some((name) => (style[name] || "none") !== "none");
    const level = isPlaced ? parseInt(style.zIndex, 10) : NaN;
    standings.set(node, (standing = { level: Number.isNaN(level) ? undefined : level, placed: isPlaced || closed, closed }));
  }
  return standing;
}
/** How high something is drawn in what it is in: its level, and whether it is above the text there. */
function heightOf(node: Element, around: Element): readonly [level: number, placed: number] {
  const path: Element[] = [];
  for (let each: Element | null = node; each && each !== around; each = each.parentElement) path.unshift(each);
  let above = 0;
  for (const each of path) {
    const { level, placed, closed } = standingOf(each);
    if (placed) above = 1;
    if (level !== undefined || closed) return [level ?? 0, 1];
  }
  return [0, above];
}
/** Whether something is drawn over an element, where no hit test says so: the pointer goes through one of them. */
function liesOver(node: Element, own: Element): boolean {
  let around = own.parentElement;
  while (around && !around.contains(node)) around = around.parentElement;
  // It is in the other one, or in a shadow root of its own.
  if (!around || around === node) return false;
  const [[level, placed], [ownLevel, ownPlaced]] = [heightOf(node, around), heightOf(own, around)];
  return (level - ownLevel || placed - ownPlaced || (own.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING ? 1 : -1)) > 0;
}
/** What no hit test finds, with what is in it. */
function paintGhost(column: Column, node: Element, own: Element, depth = 0): void {
  if (column.left < COVERED || column.ghosts.has(node) || own.contains(node) || node.closest(".mulbit-glass")) return;
  const surface = surfaceOf(node);
  if (!surface) return;
  column.ghosts.add(node);
  // What comes before the element is mostly under it, and need not be asked.
  const isLater = parseInt(styleOf(node).zIndex, 10) > 0 || (node.compareDocumentPosition(own) & Node.DOCUMENT_POSITION_PRECEDING) !== 0;
  if (isLater && liesOver(node, own)) return;
  column.met.add(node);
  const inside = () => within(boxOf(node), column.x, column.y);
  if (surface.said && !node.contains(own)) {
    if (inside()) say(column, surface.said);
    return;
  }
  if (node.hasAttribute("inert")) {
    // No hit test tells what is in it. An empty layer hides nothing.
    if ((node.firstChild || surface.colour || surface.layers || surface.media) && inside()) column.hide(surface.fade);
    return;
  }
  if (!node.contains(own) && surface.veil && inside()) layDown(column, lifts(surface), () => boxOf(node));
  if (depth < 4) for (const ghost of [...ghostsIn(node)].reverse()) paintGhost(column, ghost.node, own, depth + 1);
  if ((surface.colour || surface.layers || surface.media) && inside()) paintNode(column, node, surface);
}

type Point = readonly [x: number, y: number];
/** Everything at a point, from the front to the back, and into open shadow roots. */
function pile(scope: Document | ShadowRoot, x: number, y: number): Element[] {
  return scope.elementsFromPoint(x, y).flatMap((node) => {
    const root = node.shadowRoot;
    if (!root || root === scope) return node;
    return [...root.elementsFromPoint(x, y).filter((inner) => inner.getRootNode() === root), node];
  });
}

/**
 * What lies there, and the pointer goes through it, in an element that ends before this point: the fixed background of
 * a page that is shorter than the window. Looked for in the outer parts of the page and in what the pane itself is in.
 */
function paintStrays(column: Column, own: Element, list: readonly Element[]): void {
  if (!outer) {
    const parts: Element[] = [document.body];
    for (let i = 0; i < parts.length && parts.length < REACH; i++) {
      if (!(parts[i] instanceof SVGElement) && !isPane(parts[i]!)) parts.push(...endsOf(parts[i]!));
    }
    outer = parts.slice(1, REACH).map((node) => [node, boxOf(node)] as const);
  }
  const near: Element[] = [];
  for (let around = own.parentElement; around && around !== document.body && !list.includes(around); around = around.parentElement) near.unshift(...endsOf(around));
  const strays = new Map<Element, number>();
  // What has the point in its box, and no hit test finds it.
  const meet = (node: Element, box: DOMRect) => {
    if (!within(box, column.x, column.y) || column.ghosts.has(node) || list.includes(node)) return;
    const level = levelOf(node);
    if (level === undefined || isCutOff(node, list, column.x, column.y)) return;
    const surface = surfaceOf(node);
    // Of what is inert only its own background is there for sure. It may be a drawer that is closed.
    if (surface && (!node.hasAttribute("inert") || surface.said || surface.colour || surface.layers)) strays.set(node, level);
  };
  for (const [node, box] of outer) meet(node, box);
  for (const node of near) meet(node, boxOf(node));
  const fromBack = [...strays].sort(([one, low], [other, high]) => low - high || (one.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  for (const [node] of fromBack.reverse()) paintGhost(column, node, own);
}

/** What lies at the very back, as large as the page. */
let canvas: number | undefined;
function bottom(column: Column): void {
  const node = pageNode();
  if (node) layDown(column, surfaceOf(node)!, () => boxOf(document.documentElement));
  if (canvas === undefined) {
    const { colorScheme } = getComputedStyle(document.documentElement);
    // Of a page that knows both, the reader's system chooses one.
    const dark = colorScheme.includes("dark") && (!colorScheme.includes("light") || matchMedia("(prefers-color-scheme: dark)").matches);
    canvas = dark ? 0.07 : 1;
  }
  say(column, [canvas, 1]);
}

/** What the browser draws over all of the page, with a backdrop of its own. */
const RAISED = ":is(:modal,:fullscreen,:popover-open)";
interface Raised {
  node: Element;
  backdrop: Surface | undefined;
  /** The page is out of reach meanwhile, and nobody can tell what is behind the backdrop. */
  modal: boolean;
}
let raised = new WeakMap<Element, Raised>();
/** All of these that the element is in, from the inside to the outside. */
function raisedAround(own: Element): Raised[] {
  const found: Raised[] = [];
  for (let node = own.closest(RAISED); node; node = node.parentElement?.closest(RAISED) ?? null) {
    let each = raised.get(node);
    if (!each) {
      const style = getComputedStyle(node, "::backdrop");
      raised.set(node, (each = { node, backdrop: style.display === "none" ? undefined : paint(style, style.opacity === "" ? 1 : +style.opacity), modal: node.matches(":modal") }));
    }
    found.push(each);
  }
  return found;
}

/** No hit test finds it. One that is hidden has to be known before it is shown, as nothing tells when that is. */
const isPassed = ({ pointerEvents, visibility, clipPath }: CSSStyleDeclaration) => pointerEvents === "none" || visibility === "hidden" || (clipPath || "none") !== "none";
/**
 * Whether an element that the pointer goes through is cut off at a point, or out of reach: what it lies in is there and
 * has not been found either, or it scrolls and ends before that.
 */
function isCutOff(own: Element, list: readonly Element[], x: number, y: number): boolean {
  let fixed = false;
  for (let node = own, around = own.parentElement; around && !list.includes(around); node = around, around = around.parentElement) {
    fixed ||= styleOf(node).position === "fixed";
    const { pointerEvents, visibility, overflowX } = styleOf(around);
    if (within(boxOf(around), x, y) ? pointerEvents !== "none" && visibility !== "hidden" : !fixed && (overflowX || "visible") !== "visible") return true;
  }
  return false;
}

interface Frame {
  position: string;
  /** It scrolls, or hides what hangs out of it. */
  cuts: boolean;
  /** Nothing further up cuts it off. */
  loose: boolean;
}
let frames = new WeakMap<Element, Frame>();
function frameOf(node: Element): Frame {
  let frame = frames.get(node);
  if (!frame) {
    const { position, display, overflowX, overflowY } = styleOf(node);
    const cuts = /auto|scroll|hidden/.test(overflowX + overflowY) && !/^(?:inline|contents)$/.test(display) && !(node instanceof SVGElement);
    // What is drawn over the page is out of all it is in.
    frames.set(node, (frame = { position, cuts, loose: position === "fixed" || node.localName === "dialog" || node.hasAttribute("popover") }));
  }
  return frame;
}
/** The part of an element that is on the screen, and in all that cuts it off. In doubt it is not: then the browser is asked. */
function shownOf(node: Element): Area {
  let { left, top, right, bottom } = boxOf(node);
  const cut = (area: Area) => {
    [left, top] = [Math.max(left, area.left), Math.max(top, area.top)];
    [right, bottom] = [Math.min(right, area.right), Math.min(bottom, area.bottom)];
  };
  cut({ left: 0, top: 0, right: innerWidth, bottom: innerHeight });
  let frame = frameOf(node);
  for (let around = parentOf(node); around && around !== document.body && !frame.loose; around = parentOf(around)) {
    const next = frameOf(around);
    // It is placed by something further up, and nothing between them holds it.
    if (frame.position === "absolute" && (next.position || "static") === "static" && !next.loose) continue;
    if (next.cuts) cut(boxOf(around));
    frame = next;
  }
  return { left, top, right, bottom };
}

function look([x, y]: Point, own: Element, scope: Document | ShadowRoot, tops: readonly Raised[]): Column {
  const column = new Column(x, y);
  const list = pile(scope, x, y);
  // What is in the element and what lies over it does not count.
  let start = 0;
  for (let i = list.length - 1; i >= 0; i--) {
    if (!own.contains(list[i]!)) continue;
    column.found = true;
    start = i + 1;
    break;
  }
  if (!column.found && isPassed(styleOf(own)) && !isCutOff(own, list, x, y)) {
    column.found = true;
    while (start < list.length && liesOver(list[start]!, own)) start++;
  }
  // What is painted before and after the element at a place in the list, although it is not in it.
  const over = new Map<number, Array<() => void>>();
  const under = new Map<number, Array<() => void>>();
  const put = <Each>(map: Map<number, Each[]>, at: number, each: Each) => map.get(at)?.push(each) ?? map.set(at, [each]);
  for (let i = start; i < list.length; i++) {
    const node = list[i]!;
    if (list.indexOf(node, i + 1) > 0) continue;
    const surface = surfaceOf(node);
    if (!surface) continue;
    const unseen = ghostsIn(node);
    const first = surface.veil?.veiled || unseen.length ? list.findIndex((each, j) => j >= start && node.contains(each)) : i;
    if (surface.veil?.veiled) put(over, first, () => layDown(column, lifts(surface), () => boxOf(node)));
    for (const ghost of [...unseen].reverse()) put(...(ghost.under ? [under, i] as const : [over, first] as const), () => paintGhost(column, ghost.node, own));
  }
  const waiting = new Map<number, Array<() => void>>();
  // Behind all that is in one of them comes its backdrop.
  for (const { node, backdrop, modal } of tops) {
    put(waiting, Math.max(start - 1, list.findLastIndex((each) => node.contains(each))), () => {
      if (backdrop) layDown(column, backdrop, () => new DOMRect(0, 0, innerWidth, innerHeight));
      if (modal) column.hide(1);
    });
  }
  waiting.get(start - 1)?.forEach((each) => each());
  for (let i = start; i < list.length && column.left > COVERED; i++) {
    const node = list[i]!;
    const surface = surfaceOf(node);
    over.get(i)?.forEach((each) => each());
    if (surface) {
      column.met.add(node);
      // Found twice, it is its veil that lies in front.
      const again = list.indexOf(node, i + 1) > 0;
      if (surface.said) {
        say(column, surface.said);
        break;
      }
      if (surface.veil && !surface.veil.veiled && list.indexOf(node, start) === i) layDown(column, lifts(surface), () => boxOf(node));
      // It does not count as ground: lines that pass by would make the brightness go up and down.
      if (surface.text && !again && surface.fade > 0.3) column.texts.push(node);
      under.get(i)?.forEach((each) => each());
      // The background of what the next ones are in lies behind them.
      if (!again && (surface.colour || surface.layers || surface.media)) {
        let last = i;
        for (let j = i + 1; j < list.length; j++) if (node.contains(list[j]!)) last = j;
        if (last === i) paintNode(column, node, surface);
        else put(waiting, last, () => paintNode(column, node, surface));
      }
    }
    waiting.get(i)?.forEach((each) => each());
  }
  if (column.left > COVERED) paintStrays(column, own, list);
  if (column.left > COVERED) bottom(column);
  return column;
}

/** How much of the box lies over lines of this text. */
function overlap(node: Element, box: DOMRect): number {
  let sum = 0;
  const shared = (line: DOMRect) =>
    Math.max(0, Math.min(line.right, box.right) - Math.max(line.left, box.left)) * Math.max(0, Math.min(line.bottom, box.bottom) - Math.max(line.top, box.top));
  for (let child = node.firstChild; child; child = child.nextSibling) {
    if (child.nodeType !== 3 || !/\S/.test((child as Text).data)) continue;
    if ((child as Text).length > LONG) sum += LINES * shared(boxOf(node));
    else {
      const range = document.createRange();
      range.selectNodeContents(child);
      for (const line of range.getClientRects()) sum += shared(line);
    }
  }
  return sum / (box.width * box.height || 1);
}

/** Points at different heights and widths, so that few of them notice an edge that comes from any side. */
const FEW = [[0.32, 0.12], [0.68, 0.38], [0.3, 0.64], [0.7, 0.88]] as const;
const SOME = [[0.1, 0.55], [0.26, 0.12], [0.42, 0.75], [0.58, 0.3], [0.74, 0.88], [0.9, 0.45]] as const;

/**
 * What lies behind `node`, as `own` sees it: nothing in `own` counts, no glass, and nothing that lies over it. `null`
 * when nothing of it is on the screen, and undefined when it is out of reach. Call `startLook` before a round of these.
 * `hasty` is for a page that passes beneath: of an element that stays where it is only every other place is looked at,
 * by turns.
 */
export function senseGround(node: Element, own: Element = node, hasty = false): Ground | null | undefined {
  const box = boxOf(node);
  if (!box.width || !box.height) return null;
  const stayed = hasStayed(node, box, own);
  if (stayed) return stayed;
  const root = node.getRootNode();
  if (!("elementsFromPoint" in root)) return;
  const spots = Math.max(box.width, box.height) > Math.min(box.width, box.height) * 2 ? SOME : FEW;
  const flip = box.height > box.width;
  const last = trails.get(node);
  const goesOn = hasty && last?.places && last.own === own && last.of === surfaces && last.columns.length === spots.length && last.box.left === box.left && last.box.top === box.top && last.box.width === box.width && last.box.height === box.height;
  const left = goesOn ? (last.left === 0 ? 1 : 0) : undefined;
  const points = new Map<number, Point>();
  const shown = shownOf(node);
  for (const [i, [u, v]] of spots.entries()) {
    const x = box.left + box.width * (flip ? v : u);
    const y = box.top + box.height * (flip ? u : v);
    if ((goesOn && i % 2 === left) || !within(shown, x, y)) continue;
    points.set(i, [x, y]);
  }
  if (!points.size) {
    if (goesOn) return;
    if (shown.right - shown.left < 1 || shown.bottom - shown.top < 1) return null;
    // It is just coming, and only a strip of it can be seen.
    points.set(0, [(shown.left + shown.right) / 2, (shown.top + shown.bottom) / 2]);
  }
  const around = raisedAround(own);
  const columns = spots.flatMap((_, i) => {
    const point = points.get(i);
    return point ? look(point, own, root as Document | ShadowRoot, around) : goesOn ? last.columns[i]! : [];
  });
  // Something that scrolls has cut it off at the others, and beside that lies what is not behind it. Found nowhere it is
  // out of reach, as when all of the page is under a modal dialog.
  const found = columns.filter((column) => column.found);
  if (!found.length) return;
  let known = 0;
  let light = 0;
  let least = 1;
  let most = 0;
  for (const column of found) {
    const share = 1 - column.blank;
    known += share;
    light += column.light;
    if (share < 0.5) continue;
    least = Math.min(least, column.light / share);
    most = Math.max(most, column.light / share);
  }
  const brightness = known ? Math.min(1, light / known) : 0.5;
  let text = 0;
  for (const node of new Set(found.flatMap((column) => column.texts))) {
    const { ink, size } = surfaceOf(node)!.text!;
    // Black on white is all of it, and the grey of a caption about half.
    text += overlap(node, box) * size * Math.min(1, ink[1] * Math.abs(ink[0] - brightness) * 1.1);
  }
  const ground: Ground = {
    brightness,
    sure: known / found.length,
    least: Math.min(least, most),
    most,
    text: Math.min(1, text),
    even: known > 0 && most - least < 0.06,
    vivid: known ? found.reduce((sum, column) => sum + column.vivid, 0) / known : 0,
    pending: found.some((column) => column.pending),
    moving: found.some((column) => column.moving),
  };
  const met = new Set(columns.flatMap((column) => [...column.met]));
  const lasts = isWhole(box) && !ground.pending && !ground.moving && !columns.some((column) => column.fixed);
  trails.set(node, { own, of: surfaces, box, columns, left, met, places: !lasts ? undefined : goesOn ? [] : Array.from(met, (each) => [each, ...placeOf(each, box)] as const), ground });
  return ground;
}
