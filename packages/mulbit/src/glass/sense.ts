import { cellAt, type Copy, copyOf, copyOfImage, copyOfUrl, gradientAt, measure, type Picture, type Shade, shadeOf, split } from "./paint.ts";
import { childrenOf } from "../utils/children.ts";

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
  /** Children the pointer goes through. No hit test finds them. */
  ghosts: readonly Ghost[] | undefined;
}

interface Ghost {
  node: Element;
  /** Whether it lies under its brothers. */
  under: boolean;
  /** Its `z-index`. */
  level: number;
}

/** Beneath this what is left to see is not worth looking for. */
const COVERED = 0.03;
/** More children than this are not searched for ghosts, and more letters than this not for their lines. */
const MANY = 32;
const LONG = 1200;
/** Px of letters from which on they count in full. Smaller ones blur into a pale grey under glass. */
const BODY = 16;
/** How much of a block of text its lines cover. */
const LINES = 0.75;

let surfaces = new WeakMap<Element, Surface | null>();
let read = 0;
/** Milliseconds a surface is believed without an event that says otherwise, such as a colour on hover. */
const BELIEVED = 1500;

/** Everything is read anew in the next look. */
export function forgetSurfaces(): void {
  surfaces = new WeakMap();
  boxes = new Map();
  met = canvas = undefined;
  read = performance.now();
}

/** What is measured once in a look. */
let boxes = new Map<Element, DOMRect>();
/** Before a round of looks: places have changed, colours only now and then. */
export function startLook(): void {
  boxes = new Map();
  if (performance.now() - read > BELIEVED) forgetSurfaces();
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
  places: ReadonlyArray<readonly [node: Element, ...place: number[]]>;
  ground: Ground;
}
const trails = new WeakMap<Element, Trail>();
/** What has been found so far in this look. `undefined` when something in it stays behind while the page scrolls. */
let met: Set<Element> | undefined;

/** From one element to another. How far the other one has been scrolled tells of what is in it. */
function placeOf(node: Element, from: DOMRect): number[] {
  const { left, top, width, height } = boxOf(node);
  return [left - from.left, top - from.top, width, height, node.scrollLeft, node.scrollTop];
}
/** Whether all that lay behind the element has come along with it: a button in a page that scrolls. */
function hasStayed(node: Element, box: DOMRect, own: Element): Ground | undefined {
  const trail = trails.get(node);
  if (!trail || trail.own !== own || trail.of !== surfaces || trail.left !== undefined || !isWhole(box)) return;
  return trail.places.every(([each, ...was]) => placeOf(each, box).every((value, i) => Math.abs(value - was[i]!) < 0.6)) ? trail.ground : undefined;
}
const isWhole = ({ left, top, right, bottom }: DOMRect) => left >= 0 && top >= 0 && right <= innerWidth && bottom <= innerHeight;

const within = (box: DOMRect, x: number, y: number) => x >= box.left && x < box.right && y >= box.top && y < box.bottom;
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

const paint = (style: CSSStyleDeclaration, fade: number, filter?: Surface["filter"]): Surface => ({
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
  ghosts: undefined,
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

/** `null` for glass: it lets through what is behind it. */
function surfaceOf(node: Element): Surface | null {
  const known = surfaces.get(node);
  if (known !== undefined) return known;
  const parent = node.parentElement ?? (node.parentNode as Partial<ShadowRoot> | null)?.host;
  const around = parent ? surfaceOf(parent) : undefined;
  let surface: Surface | null = null;
  if (around !== null && !node.classList.contains("mulbit-glass")) {
    const style = getComputedStyle(node);
    const opacity = style.opacity === "" ? 1 : +style.opacity;
    surface = paint(style, (around?.fade ?? 1) * opacity, around?.filter);
    const said = node.getAttribute(GROUND_ATTRIBUTE);
    surface.said = said === "light" ? [1, 1] : said === "dark" ? [0, 1] : around?.said;
    if (node instanceof SVGElement) {
      // A shape is hit where it is filled. A gradient or a pattern in it is not looked up.
      const fill = node instanceof SVGGraphicsElement && !(node instanceof SVGSVGElement) ? style.fill : "none";
      if (fill.startsWith("url(")) surface.media = "blank";
      else if (fill !== "none" && fill) surface.colour = seen(shadeOf(fill));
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
      surface.ghosts = ghostsIn(node);
    }
  }
  surfaces.set(node, surface);
  return surface;
}

function ghostsIn(node: Element): Surface["ghosts"] {
  if (!node.childElementCount || node.childElementCount > MANY) return;
  let ghosts: Ghost[] | undefined;
  let before = true;
  for (const child of childrenOf(node)) {
    if (child.classList.contains("mulbit-glass") || child.hasAttribute("data-mulbit-lenses")) continue;
    const style = getComputedStyle(child);
    if (style.pointerEvents !== "none" && !child.hasAttribute("inert")) {
      before = false;
      continue;
    }
    if (style.visibility === "hidden" || style.display === "none") continue;
    // Behind the others when it says so or comes first. A positioned one that comes later lies over them.
    const level = parseInt(style.zIndex, 10) || 0;
    (ghosts ??= []).push({ node: child, level, under: level < 0 || (level === 0 && (before || style.position === "static")) });
  }
  return ghosts;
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

const films = new WeakMap<Element, { at: number; picture: Copy }>();
/** Milliseconds a picture of a video or a canvas is used. */
const FILM = 700;

function filmOf(node: HTMLVideoElement | HTMLCanvasElement): Copy {
  const kept = films.get(node);
  const now = performance.now();
  if (kept && now - kept.at < FILM) return kept.picture;
  let picture: Copy;
  if (node instanceof HTMLVideoElement) {
    if (node.poster && (node.readyState < 2 || (node.paused && !node.currentTime))) return copyOfUrl(node.poster);
    // Nothing is on its way unless it says that it is loading (2).
    picture = node.readyState >= 2 ? copyOf(node, node.videoWidth, node.videoHeight) : node.networkState === 2 ? undefined : null;
  }
  else picture = copyOf(node, node.width, node.height);
  films.set(node, { at: now, picture });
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
  /** The element itself has been found here. */
  found = false;
  /** What is written there. */
  readonly texts: Element[] = [];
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
      if (layer.fixed) met = undefined;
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
    if (surface.media !== "image") column.moving = true;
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

/** What no hit test finds, with what is in it. */
function paintGhost(column: Column, node: Element, own: Element, depth = 0): void {
  if (column.left < COVERED || own.contains(node) || node.closest(".mulbit-glass")) return;
  const surface = surfaceOf(node);
  if (!surface) return;
  met?.add(node);
  const inside = () => within(boxOf(node), column.x, column.y);
  if (node.hasAttribute("inert")) {
    // No hit test tells what is in it. An empty layer hides nothing.
    if ((node.firstChild || surface.colour || surface.layers || surface.media) && inside()) column.hide(surface.fade);
    return;
  }
  if (surface.said && !node.contains(own)) {
    if (inside()) say(column, surface.said);
    return;
  }
  // The bar the element is in: only what lies behind the element counts.
  const around = node.contains(own);
  const behind = ({ node: ghost, level }: Ghost) => !around || level < 0 || (ghost.compareDocumentPosition(own) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
  if (!around && surface.veil && inside()) layDown(column, lifts(surface), () => boxOf(node));
  if (depth < 4) for (const ghost of [...(surface.ghosts ?? [])].reverse()) if (behind(ghost)) paintGhost(column, ghost.node, own, depth + 1);
  if ((surface.colour || surface.layers || surface.media) && inside()) paintNode(column, node, surface);
}

/** Everything at a point, from the front to the back, and into open shadow roots. */
function pile(scope: Document | ShadowRoot, x: number, y: number): Element[] {
  return scope.elementsFromPoint(x, y).flatMap((node) => {
    const root = node.shadowRoot;
    if (!root || root === scope) return node;
    return [...root.elementsFromPoint(x, y).filter((inner) => inner.getRootNode() === root), node];
  });
}

/** What lies at the very back, as large as the page. */
let canvas: number | undefined;
function bottom(column: Column): void {
  const node = pageNode();
  if (node) layDown(column, surfaceOf(node)!, () => boxOf(document.documentElement));
  canvas ??= getComputedStyle(document.documentElement).colorScheme.includes("dark") ? 0.07 : 1;
  say(column, [canvas, 1]);
}

function look(x: number, y: number, own: Element, scope: Document | ShadowRoot): Column {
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
  // What is painted before and after the element at a place in the list, although it is not in it.
  const over = new Map<number, Array<() => void>>();
  const under = new Map<number, Array<() => void>>();
  const put = <Each>(map: Map<number, Each[]>, at: number, each: Each) => map.get(at)?.push(each) ?? map.set(at, [each]);
  for (let i = start; i < list.length; i++) {
    const node = list[i]!;
    if (list.indexOf(node, i + 1) > 0) continue;
    const surface = surfaceOf(node);
    const first = surface?.veil?.veiled || surface?.ghosts ? list.findIndex((each, j) => j >= start && node.contains(each)) : i;
    if (surface?.veil?.veiled) put(over, first, () => layDown(column, lifts(surface), () => boxOf(node)));
    for (const ghost of surface?.ghosts ?? []) put(...(ghost.under ? [under, i] as const : [over, first] as const), () => paintGhost(column, ghost.node, own));
  }
  const waiting = new Map<number, Element[]>();
  const settle = (node: Element) => {
    const surface = surfaceOf(node);
    if (surface) paintNode(column, node, surface);
  };
  for (let i = start; i < list.length && column.left > COVERED; i++) {
    const node = list[i]!;
    const surface = surfaceOf(node);
    met?.add(node);
    over.get(i)?.forEach((each) => each());
    if (surface) {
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
        else put(waiting, last, node);
      }
    }
    waiting.get(i)?.forEach(settle);
  }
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
 * What lies behind `node`, as `own` sees it: nothing in `own` counts, no glass, and nothing that lies over it.
 * Undefined when none of it is on the screen, or out of reach. Call `startLook` before a round of these. `hasty` is for a page that
 * passes beneath: of an element that stays where it is only every other place is looked at, by turns.
 */
export function senseGround(node: Element, own: Element = node, hasty = false): Ground | undefined {
  const box = boxOf(node);
  if (!box.width || !box.height) return;
  const stayed = hasStayed(node, box, own);
  if (stayed) return stayed;
  const root = node.getRootNode();
  if (!("elementsFromPoint" in root)) return;
  const spots = Math.max(box.width, box.height) > Math.min(box.width, box.height) * 2 ? SOME : FEW;
  const flip = box.height > box.width;
  const columns: Column[] = [];
  const last = trails.get(node);
  const goesOn = hasty && last?.own === own && last.of === surfaces && last.columns.length === spots.length && last.box.left === box.left && last.box.top === box.top && last.box.width === box.width && last.box.height === box.height;
  const left = goesOn ? (last.left === 0 ? 1 : 0) : undefined;
  met = new Set();
  for (const [i, [u, v]] of spots.entries()) {
    if (goesOn && i % 2 === left) {
      columns.push(last.columns[i]!);
      continue;
    }
    const x = box.left + box.width * (flip ? v : u);
    const y = box.top + box.height * (flip ? u : v);
    if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
    columns.push(look(x, y, own, root as Document | ShadowRoot));
  }
  if (!columns.length) return;
  // Out of reach, as when all of the page is under a modal dialog, neither it nor what it lies on is found.
  if (!columns.some((column) => column.found) && getComputedStyle(own).pointerEvents !== "none") return;
  let known = 0;
  let light = 0;
  let least = 1;
  let most = 0;
  for (const column of columns) {
    const share = 1 - column.blank;
    known += share;
    light += column.light;
    if (share < 0.5) continue;
    least = Math.min(least, column.light / share);
    most = Math.max(most, column.light / share);
  }
  const brightness = known ? Math.min(1, light / known) : 0.5;
  let text = 0;
  for (const node of new Set(columns.flatMap((column) => column.texts))) {
    const { ink, size } = surfaceOf(node)!.text!;
    // Black on white is all of it, and the grey of a caption about half.
    text += overlap(node, box) * size * Math.min(1, ink[1] * Math.abs(ink[0] - brightness) * 1.1);
  }
  const ground: Ground = {
    brightness,
    sure: known / columns.length,
    least: Math.min(least, most),
    most,
    text: Math.min(1, text),
    even: known > 0 && most - least < 0.06,
    vivid: known ? columns.reduce((sum, column) => sum + column.vivid, 0) / known : 0,
    pending: columns.some((column) => column.pending),
    moving: columns.some((column) => column.moving),
  };
  if (met && isWhole(box) && !ground.pending && !ground.moving) trails.set(node, { own, of: surfaces, box, columns, left, places: Array.from(met, (each) => [each, ...placeOf(each, box)] as const), ground });
  else trails.delete(node);
  return ground;
}
