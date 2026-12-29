import { cellAt, type Copy, copyOf, copyOfCanvas, copyOfImage, copyOfUrl, gradientAt, isLeftBy, measure, type Picture, type Shade, shadeOf, split } from "./paint.ts";
import { childrenOf, parentOf } from "../utils/children.ts";

/**
 * A page cannot read its own pixels. This works out what lies behind an element from the document instead:
 * at a few points it goes down through everything that is painted there, until something covers the rest.
 */

/** A page says with it how bright an element is where that cannot be read: `"light"` or `"dark"`. It counts for all that is in it. */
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
  /** How far it is from grey. What cannot be read is taken to have a colour. */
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

/** Something with an opacity: what is in it covers what lies beneath that, and then all of it fades as one. */
type Group = readonly [opacity: number];

/** What one element paints, apart from its children. */
interface Surface {
  /** How it was written when it was read. */
  sign: string;
  /** Its opacity together with that of what it is in. */
  fade: number;
  /** All of these that it is in, or that it is itself, from the outside to the inside. */
  groups: readonly Group[];
  /** What the page says about its brightness. */
  said: number | undefined;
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
  /** Its `::after` and `::before`, as far as they are a shade: over it, over a picture in it, or over a part of that. */
  veils: readonly Veil[] | undefined;
}
interface Veil extends Surface {
  by: Element;
  /** Where it is, in px and in what it is placed by. */
  place: readonly [left: number, top: number, width: number, height: number];
  position: string;
  /** It covers its element and nothing else. */
  isWhole: boolean;
  /** Its `z-index`, and whether it comes last on that level. */
  level: number;
  last: boolean;
  /** The pointer goes through it, so no hit test says that it lies over the children. */
  passed: boolean;
}
/** What is drawn at one time: an element without what is in it, or a shade. */
type Thing = Element | Veil;

/** What the browser draws over all of the page, with a backdrop of its own. A page that fills the screen is still the page. */
const RAISED = ":is(:modal,:fullscreen,:popover-open):not(:root)";

/** Beneath this what is left to see is not worth looking for. */
const COVERED = 0.03;
/**
 * How far from grey a picture is taken to be that cannot be read. Light that is made vivid for a white page glows over a
 * pale colour, and what is made for a colour is only a little paler over white.
 */
const STRANGE = 0.2;
/**
 * Ghosts are what the pointer goes through, so that no hit test finds them. Of more children than this only so many at
 * either end are searched for them, where a background and a shade are, and those of which the page says how bright they are.
 */
const MANY = 32;
const ENDS = 4;
/** Elements that are searched for ghosts beside those that are hit, at most. */
const REACH = 64;
/** More elements than this are not gone through for where they are. To look at one pane takes about as long. */
const MUCH = 300;
/** More letters than this are not searched for their lines. */
const LONG = 1200;
/** Px. A shade that is smaller either way, and does not cover its element, is a dot or a line. */
const SPECK = 24;
/** Px of letters from which on they count in full. Smaller ones blur into a pale grey under glass. */
const BODY = 16;
/** How much of a block of text its lines cover. */
const LINES = 0.75;

let surfaces = new WeakMap<Element, Surface | null>();
/** What the pointer goes through in an element. */
let ghosts = new WeakMap<Element, readonly Element[]>();
/** The shapes in a drawing. */
let drawings = new WeakMap<Element, readonly Element[]>();
let styles = new WeakMap<Element, CSSStyleDeclaration>();
let read = 0;
/** Milliseconds a surface is believed without an event that says otherwise, such as a colour on hover. */
const BELIEVED = 1500;

/** Everything is read anew in the next look. */
export function forgetSurfaces(): void {
  surfaces = new WeakMap();
  ghosts = new WeakMap();
  drawings = new WeakMap();
  styles = new WeakMap();
  standings = new WeakMap();
  raised = new WeakMap();
  frames = new WeakMap();
  clips = new WeakMap();
  boxes = new Map();
  areas = new Map();
  canvas = outer = told = undefined;
  read = performance.now();
}

/** What is measured once in a look. */
let boxes = new Map<Thing, DOMRect>();
let areas = new Map<Element, Area>();
/** The outer parts of the page, and where they are. */
let outer: ReadonlyArray<readonly [node: Element, box: DOMRect]> | undefined;
/** Before a round of looks: places have changed, colours only now and then. */
export function startLook(): void {
  boxes = new Map();
  areas = new Map();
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
  /** Where all of these were. */
  places: ReadonlyArray<readonly [node: Element, ...place: number[]]>;
  /** As long as they are there, it is what it was, unless something else has come there. */
  lasts: boolean;
  /** How far the page had been scrolled then. */
  scrolled: number;
  /** Which of the places has been asked last whether that is so. */
  turn: number;
  ground: Ground;
}
const trails = new WeakMap<Element, Trail>();
/** The element has been where nobody asked what else has come there. */
export const forgetTrail = (node: Element): void => void trails.delete(node);

/** From one element to another. How far the other one has been scrolled tells of what is in it. The page itself moves when it is. */
function placeOf(node: Element, from: DOMRect): number[] {
  const { left, top, width, height } = boxOf(node);
  return [left - from.left, top - from.top, width, height, ...(node === document.documentElement ? [] : [node.scrollLeft, node.scrollTop])];
}
const isSame = (one: number, other: number) => Math.abs(one - other) < 0.6;
/** All of them are where they were, and the element is as large: a line that has become longer lies over more than it did. */
const isInPlace = ({ box: was, places }: Trail, box: DOMRect) =>
  isSame(box.width, was.width) && isSame(box.height, was.height) && places.every(([each, ...place]) => placeOf(each, box).every((value, i) => isSame(value, place[i]!)));
/**
 * Whether all that lay behind the element has come along with it: a button in a page that scrolls. Something that stays
 * where it is on the screen, such as a header that sticks to its edge, tells nobody when they come to lie over it. So
 * while the page scrolls one place is asked what is there now, by turns, and all of them once it has come to rest.
 */
function hasStayed(node: Element, box: DOMRect, own: Element, hasty: boolean): Ground | undefined {
  const trail = trails.get(node);
  if (!trail?.lasts || trail.own !== own || trail.of !== surfaces || trail.left !== undefined || !isWhole(box) || !isInPlace(trail, box)) return;
  const [across, down] = [box.left - trail.box.left, box.top - trail.box.top];
  // It rests as well when the page passes by beneath it, and that may bring something between it and what lies behind it.
  if (!across && !down && trail.scrolled === scrollX + scrollY) return trail.ground;
  return hasty && isSameThere(trail, node, across, down) ? trail.ground : undefined;
}
/** Asks one of the places, by turns, whether the same things are there as when it was looked at. */
function isSameThere(trail: Trail, node: Element, across: number, down: number): boolean {
  trail.turn = (trail.turn + 1) % trail.columns.length;
  const { x, y, passed, depth } = trail.columns[trail.turn]!;
  const point = [x + across, y + down] as const;
  const list = pile(node.getRootNode() as Document | ShadowRoot, ...point);
  const start = behind(list, trail.own, ...point);
  // Where something has cut it off nobody sees what is there.
  if (start === undefined) return true;
  const now = presentAt(list.slice(start, start + depth), ...point);
  return now.length === passed.length && now.every((each, i) => each === passed[i]);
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
const paint = (style: CSSStyleDeclaration, opacity: number, on?: Surface | null, sign = signOf(style)): Surface => ({
  sign,
  fade: (on?.fade ?? 1) * opacity,
  groups: opacity < 1 ? [...(on?.groups ?? []), [opacity]] : (on?.groups ?? []),
  said: undefined,
  filter: filterOf(style, on?.filter),
  colour: seen(shadeOf(style.backgroundColor)),
  layers: layersOf(style),
  mask: /^(?:repeating-)?[a-z]+-gradient\(/.test(style.maskImage) ? split(style.maskImage)[0] : undefined,
  media: undefined,
  fit: undefined,
  text: undefined,
  veils: undefined,
});

/** Where something is that has been moved or made larger, like a gleam that passes by. One that is turned has the box around it. */
function movedBy(transform: string, translate: string, transformOrigin: string, place: Veil["place"]): Veil["place"] {
  if ((transform || "none") === "none" && (translate || "none") === "none") return place;
  const [left, top, width, height] = place;
  const [a = 1, b = 0, c = 0, d = 1, e = 0, f = 0] = /^matrix\((.*)\)/.exec(transform)?.[1]!.split(",").map(Number) ?? [];
  const [right = "", down = ""] = split(translate || "", " ");
  const [x = 0, y = 0] = (transformOrigin || "").split(" ").map(parseFloat);
  const [across, along] = [width / 2 - x, height / 2 - y];
  const [wide, high] = [Math.abs(a) * width + Math.abs(c) * height, Math.abs(b) * width + Math.abs(d) * height];
  return [left + x + a * across + c * along + e + measure(right, width) - wide / 2, top + y + b * across + d * along + f + measure(down, height) - high / 2, wide, high];
}
/** A shade that is in `was`, and still is as it was then, is not read any further: it takes its time to ask for each of these. */
function veilOf(node: Element, name: "::before" | "::after", box: CSSStyleDeclaration, on: Surface | undefined, was: Surface["veils"]): Veil | undefined {
  const style = getComputedStyle(node, name);
  const { content } = style;
  if (!content || content === "none" || content === "normal") return;
  const { position, width: wide, height: high } = style;
  if (position !== "absolute" && position !== "fixed") return;
  // In px once it is laid out.
  const [width, height] = [parseFloat(wide), parseFloat(high)];
  if (!(width >= SPECK && height >= SPECK) && !(width >= parseFloat(box.width) * 0.9 && height >= parseFloat(box.height) * 0.9)) return;
  const { left, top, transform, translate, zIndex, display } = style;
  const sign = [signOf(style), position, zIndex, left, top, wide, high, transform, translate, display].join();
  const last = name === "::after";
  const same = was?.find((veil) => veil.last === last && veil.sign === sign);
  if (same) return same;
  const surface = paint(style, parseFloat(style.opacity) || 0, on, sign);
  if ((!surface.colour && !surface.layers) || style.visibility === "hidden" || display === "none") return;
  const place = movedBy(transform, translate, style.transformOrigin, [parseFloat(left) || 0, parseFloat(top) || 0, width, height]);
  const isWhole = position === "absolute" && !!box.position && box.position !== "static" && [0, 0, node.clientWidth, node.clientHeight].every((edge, i) => Math.abs(edge - place[i]!) < 1);
  return { ...surface, said: on?.said, by: node, place, position, isWhole, level: parseInt(zIndex, 10) || 0, last, passed: style.pointerEvents === "none" };
}
/** The one in front comes first. */
function veilsOf(node: Element, box: CSSStyleDeclaration, on?: Surface, was?: Surface["veils"]): Surface["veils"] {
  const [after, before] = [veilOf(node, "::after", box, on, was), veilOf(node, "::before", box, on, was)];
  if (after && before) return before.level > after.level ? [before, after] : [after, before];
  const one = after ?? before;
  return one && [one];
}
const signsOf = (veils: Surface["veils"]) => veils?.map(({ sign }) => sign).join();

/** The part of the screen that a shade is over. What it is placed by may lie further up than its element. */
function areaOf(veil: Veil): DOMRect {
  if (veil.isWhole) return boxOf(veil.by);
  let area = boxes.get(veil);
  if (area) return area;
  const [left, top, width, height] = veil.place;
  const isFixed = veil.position === "fixed";
  let around: Element | undefined = veil.by;
  while (around && (isFixed || (styleOf(around).position || "static") === "static") && !holds(around)) around = parentOf(around);
  if (around) {
    const box = boxOf(around);
    const { offsetWidth, offsetHeight, clientLeft, clientTop } = around as HTMLElement;
    // The box of the page has gone along already.
    const { scrollLeft, scrollTop } = around === document.scrollingElement ? { scrollLeft: 0, scrollTop: 0 } : around;
    // It becomes larger with what it is in.
    const [across, down] = [offsetWidth ? box.width / offsetWidth : 1, offsetHeight ? box.height / offsetHeight : 1];
    area = new DOMRect(box.left + (clientLeft - scrollLeft + left) * across, box.top + (clientTop - scrollTop + top) * down, width * across, height * down);
  } else area = new DOMRect(left - (isFixed ? 0 : scrollX), top - (isFixed ? 0 : scrollY), width, height);
  boxes.set(veil, area);
  return area;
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
    surface = paint(style, style.opacity === "" ? 1 : +style.opacity, around);
    const said = node.getAttribute(GROUND_ATTRIBUTE);
    surface.said = said === "light" ? 1 : said === "dark" ? 0 : around?.said;
    if (node instanceof SVGElement) {
      // A shape is hit where it is filled. A gradient or a pattern in it is not looked up.
      const fill = node instanceof SVGGraphicsElement && !/^(?:svg|g|a|switch|foreignObject)$/.test(node.localName) ? style.fill : "none";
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
      surface.veils = veilsOf(node, style, surface);
    }
  }
  surfaces.set(node, surface);
  return surface;
}

/** Of what the page says how bright it is, and which children of an element are that, or hold it. */
let told: { all: ArrayLike<Element> & Iterable<Element>; in: Map<Element, Set<Element>> } | undefined;
function toldOf(): NonNullable<typeof told> {
  if (told) return told;
  told = { all: document.querySelectorAll(`[${GROUND_ATTRIBUTE}]`), in: new Map() };
  for (let node of told.all) {
    for (let around = node.parentElement; around; node = around, around = around.parentElement) {
      const known = told.in.get(around);
      known?.add(node);
      if (known) break;
      told.in.set(around, new Set([node]));
    }
  }
  return told;
}

/** All the children that can be drawn, from the back to the front, or of a long list those at either end and those told of. */
function endsOf(node: Element): Iterable<Element> {
  // Nothing says of what is folded away in these that it is not drawn.
  if (node instanceof HTMLDetailsElement && !node.open) return Array.from(childrenOf(node)).filter((child) => child.localName === "summary");
  if (styleOf(node).contentVisibility === "hidden") return [];
  if (node.childElementCount <= MANY) return childrenOf(node);
  const [first, last]: [Element[], Element[]] = [[], []];
  for (let child = node.firstElementChild; child && first.length < ENDS; child = child.nextElementSibling) first.push(child);
  for (let child = node.lastElementChild; child && last.length < ENDS; child = child.previousElementSibling) last.unshift(child);
  return [...first, ...Array.from(toldOf().in.get(node) ?? []).filter((child) => !first.includes(child) && !last.includes(child)), ...last];
}

/** Whether the pointer goes through an element of which something can be seen. */
function isGhost(node: Element): boolean {
  const { pointerEvents, visibility, display } = styleOf(node);
  return (pointerEvents === "none" || node.hasAttribute("inert")) && visibility !== "hidden" && display !== "none";
}
const isPane = (node: Element) => node.classList.contains("mulbit-glass") || node.hasAttribute("data-mulbit-lenses");

/**
 * What no hit test finds in an element that has been hit. What has no box of its own, such as a `<picture>` around a
 * photo that lies elsewhere, is never hit either, and is looked into.
 */
function ghostsIn(node: Element): readonly Element[] {
  let found = ghosts.get(node) as Element[] | undefined;
  if (found) return found;
  ghosts.set(node, (found = []));
  if (node instanceof SVGElement) return found;
  let room = MANY;
  const search = (around: Element) => {
    for (const child of endsOf(around)) {
      if (isPane(child)) continue;
      if (around !== node && --room < 0 && !toldOf().in.get(around)?.has(child)) continue;
      const { display, visibility } = styleOf(child);
      if (display === "none" || visibility === "hidden") continue;
      if (isGhost(child)) found.push(child);
      else if (child.firstElementChild && (display === "contents" || !boxOf(child).width || !boxOf(child).height)) search(child);
    }
  };
  search(node);
  return found;
}
/** The same with what is in these again. Of what is inert nobody knows that. */
const ghostsOf = (node: Element, depth = 0): Element[] =>
  ghostsIn(node).flatMap((ghost) => [
    ghost,
    ...((depth < 4 || toldOf().in.has(ghost)) && !(ghost.hasAttribute("inert") && surfaceOf(ghost)?.said === undefined) ? ghostsOf(ghost, depth + 1) : []),
  ]);

/** What a drawing is made of, without what it only keeps to be used. Where letters are and what is used again nobody can tell. */
const SHAPES = ":is(path,rect,circle,ellipse,polygon,polyline,image):not(:is(defs,symbol,clipPath,mask,pattern,marker) *)";
/** Px. A smaller drawing is an icon, and no ground. */
const ICON = 48;
/** Of a drawing that the pointer goes through, the shapes that cover a point. */
function shapesAt(drawing: SVGSVGElement, x: number, y: number): Element[] {
  const { width, height } = boxOf(drawing);
  if (Math.min(width, height) < ICON) return [];
  let shapes = drawings.get(drawing);
  if (!shapes) {
    shapes = Array.from(drawing.querySelectorAll(SHAPES));
    // Of a large one the first are its background, and the last lie over the others.
    if (shapes.length > 2 * MANY) shapes = [...shapes.slice(0, MANY), ...shapes.slice(-MANY)];
    drawings.set(drawing, shapes);
  }
  // Those that the pointer does not go through have been hit.
  return shapes.filter((shape) => isSeenAt(shape, x, y) && isGhost(shape) && isFilledAt(shape, x, y));
}
/** Whether a point lies in a shape, which is mostly less than its box. One with a gradient is not known, and one without a colour not there. */
function isFilledAt(shape: Element, x: number, y: number): boolean {
  if (!("isPointInFill" in shape)) return true;
  const { getScreenCTM, isPointInFill } = shape as SVGGeometryElement;
  const matrix = surfaceOf(shape)?.colour && getScreenCTM.call(shape);
  return !!matrix && isPointInFill.call(shape, new DOMPoint(x, y).matrixTransform(matrix.inverse()));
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
  /** How much of that goes past what is being painted, as all that is in it fades as one. */
  private past = 0;
  private readonly open: Array<readonly [group: Group, past: number]> = [];
  /** What the element is in itself. It fades along with that, and sees only what is in there, as it is before it fades. */
  along: ReadonlySet<Group> = new Set();
  light = 0;
  vivid = 0;
  /** How much of what is seen here cannot be told. */
  blank = 0;
  pending = false;
  moving = false;
  /** The filter of what is being painted. */
  filter: Surface["filter"];
  /** The element itself can be seen here, or could be if it were not hidden. */
  found = false;
  /** It has been hit. */
  hit = false;
  /** What is written there. */
  readonly texts: Element[] = [];
  /** What the pointer goes through and has been asked for. */
  readonly ghosts = new Set<Element>();
  /** All that has had a part in it. */
  readonly met = new Set<Element>();
  /** Something in it stays behind while the page scrolls. */
  fixed = false;
  /** The brightness from here on down, as the page says it. Only the colour is still looked for. */
  said: number | undefined;
  /** There is a picture in what the page has told of. It has the colour of the background it has there, if there is one. */
  strange = false;
  /** All that is there behind the element, before anything is said of how it looks. */
  list: readonly Element[] = [];
  /** All that is there in front of it. */
  front: ReadonlySet<Element> = new Set();
  /** How much of that has been gone through until something covered the rest, and that with what the pointer goes through in it. */
  depth = 0;
  passed: readonly Element[] = [];
  readonly x: number;
  readonly y: number;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  /** What comes next is in these alone. The others have been painted by now. */
  enter(groups: readonly Group[] = []): void {
    let i = this.open.findIndex(([group], i) => group !== groups[i]);
    if (i < 0) i = this.open.length;
    else this.past = this.open.splice(i)[0]![1];
    for (const group of groups.slice(i)) {
      this.open.push([group, this.past]);
      if (!this.along.has(group)) this.past += (this.left - this.past) * (1 - group[0]);
    }
  }

  add(shade: Shade | undefined, fade = 1): void {
    if (!shade) return;
    const share = (this.left - this.past) * shade[1] * fade;
    this.light += share * (this.said ?? (this.filter ? this.filter(shade[0]) : shade[0]));
    this.vivid += share * (shade[2] ?? 0);
    this.left -= share;
  }

  hide(fade = 1): void {
    const share = (this.left - this.past) * fade;
    if (this.said === undefined) this.blank += share;
    else this.light += share * this.said;
    this.vivid += share * STRANGE;
    this.left -= share;
  }

  /** Of all that is left nobody can tell anything. */
  end(): void {
    this.enter();
    this.hide();
  }

  /** A picture, one that cannot be read, or one that will come. For its colour alone it is not read, as that can take long. */
  picture({ said }: Surface, read: () => Copy, place: (picture: Picture) => Shade | undefined, fade = 1): void {
    if (this.said !== undefined) {
      if (said === undefined) this.hide(fade);
      else this.strange = true;
      return;
    }
    const copy = read();
    if (copy) return this.add(place(copy), fade);
    if (copy === undefined) this.pending = true;
    this.hide(fade);
  }
}

function layDown(column: Column, surface: Surface, box: () => DOMRect): void {
  // It is out of what the page has told of, and that has no background.
  if (column.strange && surface.said === undefined) return column.end();
  const { colour, layers, mask, filter, groups } = surface;
  let fade = 1;
  column.enter(groups);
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
        const place = (picture: Picture) => onPicture(picture, layer.size, layer.position, !layer.repeat.startsWith("no-repeat"), x, y, area.width, area.height);
        column.picture(surface, () => copyOfUrl(layer.url!.replace(/\\(.)/g, "$1")), place, fade);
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
  drawings = new WeakMap();
  standings = new WeakMap();
  raised = new WeakMap();
  frames = new WeakMap();
  clips = new WeakMap();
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
    if (trail) trail.lasts = false;
    return true;
  };
}

/**
 * Tells of a pane whether something that lay behind it when it was looked at last has other colours by now, or another
 * place. That takes far less than to look, and finds what a rule of the page has changed from afar. What is new there is
 * only found with `asks`, at one place of the pane.
 */
export function turnedSince(asks: boolean | ((own: Element) => boolean) = false): (node: Element) => boolean {
  const known = new Map<Element, boolean>();
  // What the pointer goes through may be new as well.
  ghosts = new WeakMap();
  const isOther = (node: Element, { of }: Trail) => {
    let answer = known.get(node);
    if (answer === undefined) {
      const [was, style] = [of.get(node), styleOf(node)];
      // The shade of a card is mostly drawn by its `::after`.
      const veils = node instanceof SVGElement ? undefined : veilsOf(node, style, undefined, was?.veils);
      known.set(node, (answer = was?.sign !== signOf(style) || signsOf(was?.veils) !== signsOf(veils)));
      if (answer) forgetSurfacesOf([node]);
    }
    return answer;
  };
  return (node) => {
    const trail = trails.get(node);
    if (!trail) return false;
    const box = boxOf(node);
    // All of them are read, also after the first that is another.
    const isOld = [...trail.met].filter((each) => isOther(each, trail)).length > 0 || !isInPlace(trail, box);
    const turned = isOld || ((typeof asks === "function" ? asks(trail.own) : asks) && !isSameThere(trail, node, box.left - trail.box.left, box.top - trail.box.top));
    if (turned) trail.lasts = false;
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
  column.enter(surface.groups);
  if (surface.media === "blank") column.picture(surface, () => null, () => undefined);
  else if (surface.media) {
    const box = boxOf(node);
    const [fit, position] = surface.fit!;
    column.moving ||= column.said === undefined && surface.media !== "image" && isRunning(node as HTMLVideoElement);
    column.filter = surface.filter;
    column.picture(surface, () => (surface.media === "image" ? copyOfImage(node as HTMLImageElement) : filmOf(node as HTMLVideoElement)), (picture) =>
      onPicture(picture, fit, position, false, column.x - box.left, column.y - box.top, box.width, box.height),
    );
  }
  if (surface.colour || surface.layers) layDown(column, surface, () => boxOf(node));
}

type Named = CSSStyleDeclaration & Partial<Record<string, string>>;
const hasAny = (style: Named, names: readonly string[]) => names.some((name) => !/^(?:none|normal|auto|flat)?$/.test(style[name] ?? ""));
/** With any of these an element also holds what is placed in it, whatever is `fixed` included. */
const HOLDS = ["transform", "translate", "scale", "rotate", "filter", "perspective"];
const CLIPS = ["clipPath", "maskImage", "webkitMaskImage"];
/** With any of these an element is drawn like a positioned one, and what is in it stays on its level. */
const CLOSES = [...HOLDS, ...CLIPS, "backdropFilter", "webkitBackdropFilter", "mixBlendMode", "isolation", "transformStyle", "offsetPath", "viewTransitionName"];
/** The same when it says that these will change, though they have not yet. */
const WILL_CLOSE =
  /(?:^|, )(?:-webkit-)?(?:opacity|position|transform(?:-style)?|translate|scale|rotate|perspective|(?:backdrop-)?filter|clip-path|mask(?:-image)?|mix-blend-mode|isolation|offset(?:-path)?|contain|view-transition-name)(?:,|$)/;
const WILL_HOLD = /(?:^|, )(?:-webkit-)?(?:transform|translate|scale|rotate|perspective|filter)(?:,|$)/;
/** What is in it stays in it, for the browser need not look at it otherwise. */
const isContained = ({ contain, contentVisibility }: CSSStyleDeclaration) => /layout|paint|strict|content/.test(contain ?? "") || /auto|hidden/.test(contentVisibility ?? "");
const mayRise = (node: Element) => node.localName === "dialog" || node.hasAttribute("popover");
interface Standing {
  /** Its `z-index`, where it has one. */
  level: number | undefined;
  /** Drawn above what simply follows the text. */
  placed: boolean;
  /** What is in it stays on its level. */
  closed: boolean;
}
let standings = new WeakMap<Element, Standing>();
const FLAT: Standing = { level: undefined, placed: false, closed: false };
function standingOf(node: Element): Standing {
  // In a drawing nothing has a level, and what comes later lies over the rest.
  if ((node as Partial<SVGElement>).ownerSVGElement) return FLAT;
  let standing = standings.get(node);
  if (!standing) {
    const style = styleOf(node) as Named;
    const { position, zIndex, opacity, willChange } = style;
    const isPlaced = (position || "static") !== "static";
    let level = parseInt(zIndex, 10);
    if (!isPlaced && !Number.isNaN(level)) {
      // It counts for what lies in a grid or in a row as well.
      let around = node.parentElement;
      while (around && styleOf(around).display === "contents") around = around.parentElement;
      if (!around || !/flex|grid/.test(styleOf(around).display)) level = NaN;
    }
    // Over all of the page.
    if (mayRise(node) && node.matches(RAISED)) level = Infinity;
    const hasLevel = !Number.isNaN(level);
    const closed = hasLevel || /fixed|sticky/.test(position) || +(opacity || 1) < 1 || hasAny(style, CLOSES) || WILL_CLOSE.test(willChange ?? "") || isContained(style);
    standings.set(node, (standing = { level: hasLevel ? level : undefined, placed: isPlaced || closed, closed }));
  }
  return standing;
}
const isVeil = (thing: Thing): thing is Veil => "isWhole" in thing;
const nodeOf = (thing: Thing): Element => (isVeil(thing) ? thing.by : thing);
/** How high something is drawn in what it is in: its level, and whether it is above the text there. */
function heightOf(thing: Thing, around: Element, above = 0): readonly [level: number, placed: number] {
  const path: Element[] = [];
  for (let each: Element | null = nodeOf(thing); each && each !== around; each = each.parentElement) path.unshift(each);
  for (const each of path) {
    const { level, placed, closed } = standingOf(each);
    if (placed) above = 1;
    if (closed) return [level ?? 0, 1];
  }
  // The level of a shade counts further up as well, unless something in between keeps it to itself.
  return isVeil(thing) ? [thing.level, 1] : [0, above];
}
/** Whether one thing is drawn over another, where no hit test says so: the pointer goes through one of them. Glass is always above the text. */
function liesOver(one: Thing, other: Thing, isGlass = false): boolean {
  if (one === other) return false;
  const [node, against] = [nodeOf(one), nodeOf(other)];
  if (!isVeil(one) && node.contains(against)) return !liesOver(other, one);
  if (!isVeil(other) && against.contains(node)) {
    // On its background, unless it has been put beneath that.
    return standingOf(against).closed || heightOf(one, against)[0] >= 0;
  }
  let around: Element | null = against;
  while (around && !around.contains(node)) around = around.parentElement;
  // It is in a shadow root of its own.
  if (!around) return false;
  const [[level, placed], [otherLevel, otherPlaced]] = [heightOf(one, around), heightOf(other, around, +isGlass)];
  // Of two on one level that comes last which begins last, or a shade that ends what the other one is in.
  const isLater = isVeil(one) && node.contains(against) ? one.last : isVeil(other) && against.contains(node) ? !other.last : !!(against.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING);
  return (level - otherLevel || placed - otherPlaced || (isLater ? 1 : -1)) > 0;
}
const fromFront = <Any extends Thing>(things: Any[]) => things.sort((one, other) => (liesOver(one, other) ? -1 : 1));

/** Of what no hit test finds, that which is to be seen at this point, and behind the element. */
function presentIn(column: Column, own: Element, over: Map<Thing, boolean>, found: Iterable<Element>): Element[] {
  const present: Element[] = [];
  for (const node of found) {
    if (column.ghosts.has(node)) continue;
    column.ghosts.add(node);
    let isOver = over.get(node);
    if (isOver === undefined) over.set(node, (isOver = own.contains(node) || !surfaceOf(node) || node.closest(".mulbit-glass") !== null || liesOver(node, own, true)));
    if (isOver) continue;
    column.met.add(node);
    const isSeen = isSeenAt(node, column.x, column.y);
    if (isSeen) present.push(node);
    // It is drawn as one, and ends where its box does.
    if (node instanceof SVGSVGElement && (isSeen || styleOf(node).overflow === "visible")) present.push(...shapesAt(node, column.x, column.y));
  }
  return present;
}
/** The shades of these that are to be seen at this point, and behind the element. One that has been hit takes its place among `things` instead. */
function veilsAt(column: Column, own: Element, over: Map<Thing, boolean>, nodes: Iterable<Element>, things: Thing[] = []): Veil[] {
  const found: Veil[] = [];
  for (const node of nodes) {
    const veils = surfaceOf(node)?.veils;
    if (!veils) continue;
    const here = veils.filter((veil) => within(areaOf(veil), column.x, column.y));
    // The first that no pointer goes through has been hit in front of the glass.
    const inFront = column.front.has(node) ? here.find((veil) => !veil.passed) : undefined;
    for (const veil of here) {
      if (veil === inFront) continue;
      if (column.hit && !veil.passed) {
        // Found twice, the first is a shade, or the last if that has been put beneath the element. With nothing in between it is only found once.
        const [first, last] = [things.indexOf(node), things.lastIndexOf(node)];
        if (first < last) {
          things[liesOver(veil, node) ? first : last] = veil;
          continue;
        }
      }
      let isOver = over.get(veil);
      if (isOver === undefined) over.set(veil, (isOver = liesOver(veil, own, true)));
      if (!isOver) found.push(veil);
    }
  }
  return found;
}
function paintUnseen(column: Column, thing: Thing): void {
  if (column.left < COVERED) return;
  if (isVeil(thing)) {
    column.met.add(thing.by);
    column.fixed ||= thing.position === "fixed";
    column.said ??= thing.said;
    return layDown(column, thing, () => areaOf(thing));
  }
  const surface = surfaceOf(thing)!;
  column.met.add(thing);
  column.said ??= surface.said;
  if (thing.hasAttribute("inert") && column.said === undefined) {
    // No hit test tells what is in it. An empty layer hides nothing.
    column.enter(surface.groups);
    if (thing.firstChild || surface.colour || surface.layers || surface.media) column.hide();
    return;
  }
  paintNode(column, thing, surface);
}

type Point = readonly [x: number, y: number];
/** What a cell of a table lies on, from the front to the back: its row, the rows that belong together, and the columns. */
function rowsOf(cell: Element): Element[] {
  const row = cell.parentElement;
  const rows = row?.parentElement;
  const columns: Element[] = [];
  for (let part = rows?.parentElement?.firstElementChild; part && /^(?:caption|colgroup)$/.test(part.localName); part = part.nextElementSibling) {
    if (part.localName === "colgroup") columns.unshift(...childrenOf(part), part);
  }
  return [row, rows, ...columns].filter((each) => !!each && /^(?:tr|t(?:body|head|foot)|col(?:group)?)$/.test(each.localName)) as Element[];
}
/** Everything at a point, from the front to the back, and into open shadow roots. */
function pile(scope: Document | ShadowRoot, x: number, y: number): Element[] {
  const found = scope.elementsFromPoint(x, y);
  return found.flatMap((node, i) => {
    const { shadowRoot: root, localName } = node;
    // No browser tells of the rows, unless they are laid out as something else.
    if (localName === "td" || localName === "th") return [node, ...rowsOf(node).filter((each) => !found.includes(each, i) && within(boxOf(each), x, y))];
    if (!root || root === scope) return node;
    return [...root.elementsFromPoint(x, y).filter((inner) => inner.getRootNode() === root), node];
  });
}

/**
 * What lies there, and the pointer goes through it, in an element that ends before this point: the fixed background of
 * a page that is shorter than the window. Looked for in the outer parts of the page, where nothing else covers it.
 */
function paintStrays(column: Column, own: Element, over: Map<Thing, boolean>, list: readonly Element[]): void {
  if (!outer) {
    const parts: Element[] = [document.body];
    for (let i = 0; i < parts.length && parts.length < REACH; i++) {
      if (!(parts[i] instanceof SVGElement) && !isPane(parts[i]!)) parts.push(...endsOf(parts[i]!));
    }
    outer = Array.from(new Set([...parts.slice(1, REACH), ...toldOf().all]), (node) => [node, boxOf(node)] as const);
  }
  const strays = new Set<Element>();
  // What has the point in its box, and no hit test finds it.
  const meet = (node: Element, box: DOMRect) => {
    if (!within(box, column.x, column.y) || column.ghosts.has(node) || list.includes(node)) return;
    if (!isGhost(node) || isOutOfReach(node, list, column.x, column.y)) return;
    const surface = surfaceOf(node);
    // Of what is inert only its own background is there for sure. It may be a drawer that is closed.
    if (surface && (!node.hasAttribute("inert") || surface.said !== undefined || surface.colour || surface.layers)) for (const each of [node, ...ghostsOf(node)]) strays.add(each);
  };
  for (const [node, box] of outer) meet(node, box);
  const present = presentIn(column, own, over, strays);
  for (const thing of fromFront<Thing>([...present, ...veilsAt(column, own, over, present)])) paintUnseen(column, thing);
}

/** What lies at the very back, as large as the page. */
let canvas: number | undefined;
function bottom(column: Column): void {
  const node = pageNode();
  const surface = node && surfaceOf(node)!;
  if (surface) layDown(column, surface, () => boxOf(document.documentElement));
  if (column.strange) column.end();
  if (canvas === undefined) {
    const { colorScheme } = getComputedStyle(document.documentElement);
    // Of a page that knows both, the reader's system chooses one.
    const dark = colorScheme.includes("dark") && (!colorScheme.includes("light") || matchMedia("(prefers-color-scheme: dark)").matches);
    canvas = dark ? 0.07 : 1;
  }
  column.filter = undefined;
  column.enter();
  column.add([canvas, 1]);
}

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
/** Whether an element that no hit test finds is out of reach at a point: what it lies in is there and has not been found either. */
function isOutOfReach(own: Element, list: readonly Element[], x: number, y: number): boolean {
  for (let around = own.parentElement; around && !list.includes(around); around = around.parentElement) {
    const { pointerEvents, visibility } = styleOf(around);
    if (within(boxOf(around), x, y) && pointerEvents !== "none" && visibility !== "hidden") return true;
  }
  return false;
}

interface Frame {
  position: string;
  /** It scrolls, or hides what hangs out of it: to the sides, and above and below. */
  across: boolean;
  down: boolean;
  /** Nothing further up cuts it off. */
  loose: boolean;
  /** What is `fixed` in it is so within it, and not on the screen. Asked for by `holds`. */
  holds?: boolean;
}
let frames = new WeakMap<Element, Frame>();
/** The next one with a `clip-path` or a mask, which may be this one. It cuts off all that is in it. */
let clips = new WeakMap<Element, Element | null>();
function frameOf(node: Element): Frame {
  let frame = frames.get(node);
  if (!frame) {
    const { position, display, overflowX, overflowY, contain, contentVisibility } = styleOf(node);
    const isPainted = /paint|strict|content/.test(contain ?? "") || contentVisibility === "auto";
    const isCut = node instanceof SVGElement ? node instanceof SVGSVGElement : !/^(?:inline|contents)$/.test(display);
    const cuts = (overflow: string) => (isPainted || /auto|scroll|hidden|clip/.test(overflow)) && isCut;
    // What is drawn over the page is out of all it is in.
    frames.set(node, (frame = { position, across: cuts(overflowX), down: cuts(overflowY), loose: mayRise(node) }));
  }
  return frame;
}
function holds(node: Element): boolean {
  const style = styleOf(node) as Named;
  return (frameOf(node).holds ??= !/^(?:inline|contents)$/.test(style.display) && (hasAny(style, HOLDS) || WILL_HOLD.test(style.willChange ?? "") || isContained(style)));
}
function clipOf(node: Element): Element | null {
  let clip = clips.get(node);
  if (clip === undefined) {
    const around = parentOf(node);
    clips.set(node, (clip = hasAny(styleOf(node) as Named, CLIPS) ? node : around ? clipOf(around) : null));
  }
  return clip;
}
/** The part of an element that is on the screen, and in all that cuts it off. In doubt it is not: then the browser is asked. */
function shownOf(node: Element): Area {
  const known = areas.get(node);
  if (known) return known;
  let { left, top, right, bottom } = boxOf(node);
  [left, top, right, bottom] = [Math.max(left, 0), Math.max(top, 0), Math.min(right, innerWidth), Math.min(bottom, innerHeight)];
  let frame = frameOf(node);
  for (let around = parentOf(node); around && around !== document.body && !frame.loose; around = parentOf(around)) {
    const next = frameOf(around);
    // It is placed by something further up, and nothing between them holds it.
    if ((frame.position === "fixed" || (frame.position === "absolute" && (next.position || "static") === "static")) && !holds(around)) continue;
    if (next.across || next.down) {
      const area = boxOf(around);
      if (next.across) [left, right] = [Math.max(left, area.left), Math.min(right, area.right)];
      if (next.down) [top, bottom] = [Math.max(top, area.top), Math.min(bottom, area.bottom)];
    }
    frame = next;
  }
  const area = { left, top, right, bottom };
  areas.set(node, area);
  return area;
}
/** Whether there is something of an element at a point that no hit test tells of. It may be in a drawer that is closed. */
function isSeenAt(node: Element, x: number, y: number): boolean {
  if (!within(boxOf(node), x, y) || !within(shownOf(node), x, y)) return false;
  for (let clip = clipOf(node); clip; ) {
    const box = boxOf(clip);
    const { clipPath } = styleOf(clip);
    if ((clipPath || "none") === "none" ? !within(box, x, y) : !isLeftBy(clipPath, x - box.left, y - box.top, box.width, box.height)) return false;
    const around = parentOf(clip);
    clip = around ? clipOf(around) : null;
  }
  return true;
}

/** What lay behind a pane when it was looked at last, and how each of that was painted then. */
interface Shown {
  trail: Trail;
  was: ReadonlyArray<Surface | null>;
  /** How bright it is there while the glass is hidden, as far as that is known. */
  rest: number | undefined;
}
/** Those that have been seen since the page has its theme. */
let onShow = new WeakMap<Element, Shown>();
export const forgetShown = (): void => void (onShow = new WeakMap());
/** How far something may be from where it was, as glass often moves or grows a little when it comes. */
const NUDGE = 48;
/** So much brighter or darker is another ground. */
const OTHER = 0.05;
/**
 * Whether glass that is hidden again still has something with it that it was seen over, or that is not drawn now either.
 * A button that hangs over the page has other things behind it by the time it comes back.
 */
const isWithTheSame = (node: Element, { trail }: Shown) =>
  trail.places.some(
    ([each, ...was]) =>
      each.isConnected && each !== document.body && each !== document.documentElement && (!boxOf(each).width || placeOf(each, boxOf(node)).every((value, i) => Math.abs(value - was[i]!) < NUDGE)),
  );
/** Whether something that was seen behind it will come together with it, such as the shade that a card has under the pointer, and cannot be asked for now. */
const isToCome = ({ trail, was }: Shown) =>
  trail.places.some(([each, , , width], i) => {
    const { fade = 0, colour, layers, media, veils } = was[i] ?? {};
    if (!width || !fade || !(colour || layers || media || veils) || !each.isConnected) return false;
    const surface = surfaceOf(each);
    return !surface?.fade || !boxOf(each).width || styleOf(each).visibility === "hidden" || (!!veils && signsOf(surface.veils) !== signsOf(veils));
  });
/** From where on a pile is behind the element. What is in it and what lies over it does not count. Undefined where it is not to be seen. */
function behind(list: readonly Element[], own: Element, x: number, y: number): number | undefined {
  const last = list.findLastIndex((each) => own.contains(each));
  if (last >= 0) return last + 1;
  if (!isPassed(styleOf(own)) || isOutOfReach(own, list, x, y)) return;
  // What is hidden together with it will be behind it when both are shown, and cannot be asked for now.
  for (let around = parentOf(own); around && styleOf(own).visibility === "hidden" && styleOf(around).visibility === "hidden"; around = parentOf(around)) {
    const surface = surfaceOf(around);
    if (surface?.colour || surface?.layers || surface?.veils || around.querySelector("img,picture,video,canvas")) return;
  }
  const first = list.findIndex((each) => !liesOver(each, own, true));
  return first < 0 ? list.length : first;
}

/** These, each with what the pointer goes through in it at a point. */
const presentAt = (list: readonly Element[], x: number, y: number) =>
  list.flatMap((node) => [node, ...ghostsOf(node).filter((ghost) => within(boxOf(ghost), x, y))]);

/** What is seen at a point: of all that is found there, from one place in it on. `over` keeps what lies over the element. */
function look([x, y]: Point, own: Element, tops: readonly Raised[], over: Map<Thing, boolean>, all: readonly Element[], start = behind(all, own, x, y), front: ReadonlySet<Element> = new Set(all.slice(0, start))): Column {
  const column = new Column(x, y);
  const holder = parentOf(own);
  column.along = new Set((holder && surfaceOf(holder))?.groups);
  if (start === undefined) return column;
  column.found = true;
  const list = (column.list = all.slice(start));
  column.front = front;
  column.hit = [...front].some((each) => own.contains(each));
  const put = <Each>(map: Map<number, Each[]>, at: number, each: Each) => map.get(at)?.push(each) ?? map.set(at, [each]);
  // What the element is in may end before this point, and all in it that hangs out of it.
  const near: Element[] = [];
  for (let each = own.parentElement; each && each !== document.body && !all.includes(each); each = each.parentElement) near.push(each);
  const ghosts = presentIn(column, own, over, [...list, ...near].flatMap((each) => ghostsOf(each)));
  const things: Thing[] = [...list];
  const veils = veilsAt(column, own, over, new Set([...list, ...near, ...ghosts, document.body]), things);
  // What no hit test finds comes before the first that it lies over.
  const unseen = new Map<number, Thing[]>();
  const isAgain = (thing: Thing, i: number) => things.indexOf(thing, i + 1) > 0;
  for (const thing of [...ghosts, ...veils]) {
    const at = things.findIndex((each, i) => !isAgain(each, i) && liesOver(thing, each));
    put(unseen, at < 0 ? list.length : at, thing);
  }
  const paintAt = (i: number) => {
    for (const thing of fromFront(unseen.get(i) ?? [])) paintUnseen(column, thing);
  };
  const waiting = new Map<number, Array<() => void>>();
  // Behind all that is in one of them comes its backdrop.
  for (const { node, backdrop, modal } of tops) {
    put(waiting, list.findLastIndex((each) => node.contains(each)), () => {
      if (backdrop) layDown(column, backdrop, () => new DOMRect(0, 0, innerWidth, innerHeight));
      if (modal) column.end();
    });
  }
  waiting.get(-1)?.forEach((each) => each());
  let i = 0;
  for (; i < list.length && column.left > COVERED; i++) {
    const thing = things[i]!;
    paintAt(i);
    if (isVeil(thing)) paintUnseen(column, thing);
    const node = isVeil(thing) || isAgain(thing, i) ? undefined : thing;
    const surface = node && surfaceOf(node);
    if (surface) {
      column.met.add(node);
      column.said ??= surface.said;
      // It does not count as ground: lines that pass by would make the brightness go up and down.
      if (surface.text && surface.fade > 0.3 && column.said === undefined) column.texts.push(node);
      // The background of what the next ones are in lies behind them. Beside its box it has only been hit for a shade that hangs out of it.
      if ((surface.colour || surface.layers || surface.media) && (!surface.veils || within(boxOf(node), x, y))) {
        let last = i;
        for (let j = i + 1; j < list.length; j++) if (node.contains(nodeOf(things[j]!)) && !liesOver(node, things[j]!)) last = j;
        if (last === i) paintNode(column, node, surface);
        else put(waiting, last, () => paintNode(column, node, surface));
      }
    }
    waiting.get(i)?.forEach((each) => each());
  }
  column.depth = i;
  column.passed = presentAt(list.slice(0, i), x, y);
  if (i === list.length) paintAt(i);
  if (column.left > COVERED) paintStrays(column, own, over, all);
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
 * by turns. `blind` is for when the browser does not tell what is where: what was there and has not moved is read anew.
 */
export function senseGround(node: Element, own: Element = node, hasty = false, blind = false): Ground | null | undefined {
  const box = boxOf(node);
  if (!box.width || !box.height) return null;
  const stayed = hasStayed(node, box, own, hasty);
  if (stayed) return stayed;
  const root = node.getRootNode();
  if (!("elementsFromPoint" in root)) return;
  const spots = Math.max(box.width, box.height) > Math.min(box.width, box.height) * 2 ? SOME : FEW;
  const flip = box.height > box.width;
  const last = trails.get(node);
  if (blind && !(last?.own === own && isInPlace(last, box))) return;
  const goesOn = hasty && last?.lasts && last.own === own && last.of === surfaces && last.columns.length === spots.length && last.box.left === box.left && last.box.top === box.top && last.box.width === box.width && last.box.height === box.height;
  const left = goesOn ? (last.left === 0 ? 1 : 0) : undefined;
  const points = new Map<number, Point>();
  const shown = shownOf(node);
  for (const [i, [u, v]] of spots.entries()) {
    const x = box.left + box.width * (flip ? v : u);
    const y = box.top + box.height * (flip ? u : v);
    if ((goesOn && i % 2 === left) || !within(shown, x, y)) continue;
    points.set(i, [x, y]);
  }
  // Only what its own clip-path leaves of it counts, unless that is nothing: then it is still to be shown.
  const { clipPath } = styleOf(own);
  if ((clipPath || "none") !== "none") {
    const area = boxOf(own);
    const cut = [...points].filter(([, [x, y]]) => !isLeftBy(clipPath, x - area.left, y - area.top, area.width, area.height));
    if (cut.length < points.size) for (const [i] of cut) points.delete(i);
  }
  if (!points.size) {
    if (goesOn) return;
    if (shown.right - shown.left < 1 || shown.bottom - shown.top < 1) return null;
    // It is just coming, and only a strip of it can be seen.
    points.set(0, [(shown.left + shown.right) / 2, (shown.top + shown.bottom) / 2]);
  }
  const around = raisedAround(own);
  const over = new Map<Thing, boolean>();
  const columns = blind
    ? last!.columns.map(({ found, x, y, list, front }) => look([x + box.left - last!.box.left, y + box.top - last!.box.top], own, around, over, list, found ? 0 : undefined, front))
    : spots.flatMap((_, i) => {
        const point = points.get(i);
        return point ? look(point, own, around, over, pile(root as Document | ShadowRoot, ...point)) : goesOn ? last.columns[i]! : [];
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
    vivid: found.reduce((sum, column) => sum + column.vivid, 0) / found.length,
    pending: found.some((column) => column.pending),
    moving: found.some((column) => column.moving),
  };
  const before = onShow.get(node);
  const isHit = columns.some(({ hit }) => hit);
  // Hidden again it stays as it was over what will come with it, and as long as nothing has changed there without it: a card may have another colour under the pointer.
  if (before && !isHit && styleOf(own).pointerEvents !== "none" && isWithTheSame(node, before) && (isToCome(before) || (before.rest !== undefined && Math.abs(before.rest - brightness) < OTHER))) return;
  const met = new Set(columns.flatMap((column) => [...column.met]));
  const trail: Trail = {
    own,
    of: surfaces,
    box,
    columns,
    left,
    met,
    places: Array.from(met, (each) => [each, ...placeOf(each, box)] as const),
    lasts: isWhole(box) && !ground.pending && !ground.moving && !columns.some((column) => column.fixed),
    scrolled: scrollX + scrollY,
    turn: 0,
    ground,
  };
  trails.set(node, trail);
  if (isHit || before) onShow.set(node, { trail, was: Array.from(met, surfaceOf), rest: !isHit ? brightness : before ? before.rest : last?.ground.brightness });
  return ground;
}
