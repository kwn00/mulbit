import { type Corners, type Curves, fitCorners, ROUND, writeMap } from "./optics.ts";
import { LUMA, type Shape, toneFilters } from "./tones.ts";

const SVG = "http://www.w3.org/2000/svg";
/** The bend is smooth, so a large pane gets by with fewer texels than it has pixels. */
const MAX_TEXELS = 250_000;
/** Texels per px where there is room for them: the light on the rim is a fine line. */
const FINE = 2;
/** Px² from which on nothing is bent. For a whole screen it costs a lot, and its rim is all that would show of it. */
const MOST = 420_000;
/** While a pane is changing its size every frame, its maps only have to be close. */
const MAX_TEXELS_MOVING = 12_288;
/** A lens is pulled up to this many times longer or shorter before it is drawn anew. */
const PULLED = 1.25;
/** Filters nobody uses are kept for the next pane of that size, up to this many. */
const KEPT = 24;

export interface LensShape {
  /** Size of the pane in CSS px. */
  width: number;
  height: number;
  /** Corner radii in CSS px, clockwise from the top left. */
  corners: Corners;
  /** How the corners are curved. Circles, when it is left out. */
  curves?: Curves | undefined;
  /** Width of the rounded rim in px. */
  bezel: number;
  /** How many px further in the very edge shows what is behind the pane. */
  bend: number;
  /** How far the colours split at the rim, as a share of the bend. 0 is none and costs least. Below 0 red bends the most instead of blue. */
  dispersion: number;
  /** Leaves the flat middle as sharp as it is, for small letters under it. Costs four passes more. @default false */
  crisp?: boolean;
  /** How much light there is on the rim, as a share of the usual. @default 1 */
  light?: number | undefined;
}

export interface Lens {
  /** A CSS filter value, `url(#…)`, that bends what is behind the pane. Empty for a pane that is too large to be bent. */
  readonly filter: string;
  /**
   * Another one, that puts the light on the rim. It comes after the tone. Empty when the map is too coarse
   * for a line as fine as that, which has to be painted then.
   */
  readonly rim: string;
  release(): void;
  /** The same lens for one pane alone, whose strength can be changed at any time. It has a `release` of its own. */
  loosen(): LooseLens;
  /**
   * Only a lens for a pane on the move has it: pulls it to another size without drawing it again. `false` when
   * that would be too far from what it has been drawn for.
   */
  stretch?(width: number, height: number, corners: Corners): boolean;
}

export interface LooseLens extends Pick<Lens, "filter" | "rim" | "release"> {
  /** From 0, which bends nothing and has no light, to 1. */
  set(strength: number): void;
}

/** What a very large pane gets. It has the tone of the others, and is as clear as they are. */
const NONE: Lens = { filter: "", rim: "", release() {}, loosen: () => ({ filter: "", rim: "", set() {}, release() {} }) };

export interface Entry {
  readonly id: string;
  readonly nodes: readonly SVGFilterElement[];
  uses: number;
}

/** What a `url(#…)` is looked up in: an element finds only the filters of its own document or shadow root. */
export type Scope = Document | ShadowRoot;

export interface Shelf {
  readonly defs: SVGSVGElement;
  readonly entries: Map<string, Entry>;
}

const shelves = new WeakMap<Scope, Shelf>();
let canvas: HTMLCanvasElement | undefined;
let count = 0;

export function shelfOf(scope: Scope): Shelf {
  let shelf = shelves.get(scope);
  if (!shelf) {
    const defs = document.createElementNS(SVG, "svg");
    defs.setAttribute("aria-hidden", "true");
    defs.setAttribute("focusable", "false");
    defs.setAttribute("width", "0");
    defs.setAttribute("height", "0");
    defs.setAttribute("data-mulbit-lenses", "");
    // `display: none` would switch the filters off.
    defs.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
    defs.append(...toneFilters().map(draw));
    shelf = { defs, entries: new Map() };
    shelves.set(scope, shelf);
  }
  // Again when the page has replaced its body and the filters with it.
  if (!shelf.defs.isConnected) ("body" in scope ? scope.body : scope).append(shelf.defs);
  return shelf;
}

/** Writes a map into RGBA pixels, `columns` wide. */
export type MapWriter = (pixels: Uint8ClampedArray, columns: number, rows: number) => void;

export function drawMap(width: number, height: number, share: number, writer: MapWriter): string | null {
  canvas ??= document.createElement("canvas");
  // Kept in memory: it is read right after it is written, which is slow from a graphics card.
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  const columns = Math.max(1, Math.round(width * share));
  const rows = Math.max(1, Math.round(height * share));
  canvas.width = columns;
  canvas.height = rows;
  const image = context.createImageData(columns, rows);
  writer(image.data, columns, rows);
  context.putImageData(image, 0, 0);
  return canvas.toDataURL("image/png");
}

export function element(name: string, attributes: Readonly<Record<string, string | number>>): SVGElement {
  const node = document.createElementNS(SVG, name);
  for (const key in attributes) node.setAttribute(key, String(attributes[key]));
  return node;
}

function draw([name, attributes, ...children]: Shape): SVGElement {
  const node = element(name, attributes);
  node.append(...children.map(draw));
  return node;
}

/** Keeps one colour channel (0 red, 1 green, 2 blue) and the alpha. */
export const only = (channel: number) =>
  [0, 1, 2]
    .map((row) => [0, 1, 2].map((column) => (row === channel && column === channel ? 1 : 0)).join(" ") + " 0 0")
    .join(" ") + " 0 0 0 1 0";

/** How much of what is behind it the rim gathers, and how much light it adds to that over black. Over what is bright there is less to add: yellow stays yellow. */
const GATHER = 1.4;
const SHINE = 0.65;
const LIT = [0, 1, 2].map((row) => [...LUMA.map((share, column) => (row === column ? GATHER : 0) - SHINE * share), 0, SHINE].join(" ")).join(" ") + " 0 0 0 1 0";

type Box = Pick<LensShape, "width" | "height" | "bend" | "dispersion" | "crisp" | "light"> & {
  /**
   * The outline as the data of an SVG path. Outside of it the filter leaves nothing, and the page shows. Chromium
   * forgets a `clip-path` on glass as soon as something around it cuts round corners.
   */
  outline?: string;
};

/**
 * Everything is in px of the layout, and the browser fits it to the screen. With a graphics card Chromium does that
 * under every ratio, zoom and transform, and where the window or a scroller cuts the pane off. Without one it crops
 * what is behind the pane in the wrong place as soon as the layout and the screen are not of the same scale. That
 * takes a transform that makes the pane smaller or turns it, or a device ratio that is only emulated, as in
 * pictures from a headless browser. Nothing in a filter can mend it, so nothing here tries to.
 */
function build(id: string, map: string, shape: Box, lit: boolean): SVGFilterElement[] {
  const { width, height, bend: reach, dispersion, crisp = false, light = 1, outline } = shape;
  const filter = (name: string, ...steps: SVGElement[]) => {
    const node = element("filter", {
      id: name,
      x: 0,
      y: 0,
      width,
      height,
      filterUnits: "userSpaceOnUse",
      primitiveUnits: "userSpaceOnUse",
      // The map holds numbers, not colours: linearRGB would bend them.
      "color-interpolation-filters": "sRGB",
    }) as SVGFilterElement;
    node.append(element("feImage", { href: map, x: 0, y: 0, width, height, preserveAspectRatio: "none", result: "map" }), ...steps);
    return node;
  };
  const bend = (share: number, result: string) =>
    element("feDisplacementMap", {
      in: "SourceGraphic",
      in2: "map",
      scale: (reach * 2 * share).toFixed(2),
      xChannelSelector: "R",
      yChannelSelector: "G",
      result,
    });
  const lens = filter(id);
  if (!dispersion) lens.append(bend(1, "bent"));
  // Each colour is bent on its own, blue the most, as in a prism.
  else {
    for (let channel = 0; channel < 3; channel++) {
      lens.append(
        bend(1 + (channel - 1) * dispersion, `bent${channel}`),
        element("feColorMatrix", { in: `bent${channel}`, values: only(channel), result: `ink${channel}` }),
      );
    }
    lens.append(
      element("feBlend", { in: "ink0", in2: "ink1", mode: "screen", result: "warm" }),
      element("feBlend", { in: "warm", in2: "ink2", mode: "screen", result: "bent" }),
    );
  }
  // A displacement picks the nearest pixel, which leaves steps where the picture is squeezed. They are smoothed.
  lens.append(element("feGaussianBlur", { in: "bent", stdDeviation: 0.35, result: "smooth" }));
  // At the sides of the pane nothing comes in from beyond, and the tone would make a dark line of that. What was there before shows through.
  if (!crisp) lens.append(element("feComposite", { in: "smooth", in2: "bent", operator: "over" }));
  else {
    // The middle is where the map hardly moves anything. What is smoothed is only laid over the rest.
    const steep = { type: "discrete", tableValues: `${"1 ".repeat(12)}0${" 1".repeat(12)}` };
    const where = element("feComponentTransfer", { in: "map", result: "steep" });
    where.append(element("feFuncR", steep), element("feFuncG", steep));
    lens.append(
      where,
      element("feColorMatrix", { in: "steep", values: "0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 0 0 0", result: "rim" }),
      element("feComposite", { in: "smooth", in2: "rim", operator: "in", result: "edge" }),
      element("feComposite", { in: "edge", in2: "bent", operator: "over" }),
    );
  }
  if (!lit) return [lens];
  const rim = filter(
    `${id}-rim`,
    element("feColorMatrix", { in: "map", values: lightThrough(light), result: "light" }),
    // The light takes on the colour of what it falls through.
    element("feColorMatrix", { in: "SourceGraphic", values: LIT, result: "lit" }),
    element("feComposite", { in: "lit", in2: "light", operator: "in", result: "shine" }),
    element("feComposite", { in: "shine", in2: "SourceGraphic", operator: "over", result: "whole" }),
  );
  if (outline) {
    const picture = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><path d="${outline}"/></svg>`;
    rim.append(
      element("feImage", { href: `data:image/svg+xml,${encodeURIComponent(picture)}`, x: 0, y: 0, width, height, result: "outline" }),
      element("feComposite", { in: "whole", in2: "outline", operator: "in" }),
    );
  }
  return [lens, rim];
}

function sweep({ entries }: Shelf): void {
  let unused = 0;
  for (const entry of entries.values()) if (entry.uses === 0) unused++;
  for (const [key, entry] of entries) {
    if (unused <= KEPT) return;
    if (entry.uses > 0) continue;
    entry.nodes.forEach((node) => node.remove());
    entries.delete(key);
    unused--;
  }
}

export function freshId(scope: Scope): string {
  let id: string;
  // Another copy of this module may have been here before.
  do id = `mulbit-lens-${++count}`;
  while (scope.getElementById(id));
  return id;
}

/**
 * A lens for a shape that is no rounded box: `writer` writes its map as `writeMap` does, with about `share`
 * texels per px. No other pane can use it, so it is thrown away on `release`.
 */
export function createDrawnLens(shape: Box, share: number, writer: MapWriter, scope: Scope = document): Lens | null {
  const { width, height } = shape;
  if (width < 2 || height < 2) return null;
  const map = drawMap(width, height, share, writer);
  if (!map) return null;
  const { defs } = shelfOf(scope);
  const id = freshId(scope);
  const nodes = build(id, map, shape, true);
  defs.append(...nodes);
  return { ...namesOf(id, nodes), release: () => nodes.forEach((node) => node.remove()), loosen: () => loosen(nodes, scope) };
}

const namesOf = (id: string, nodes: readonly SVGElement[]) => ({ filter: `url(#${id})`, rim: nodes.length > 1 ? `url(#${id}-rim)` : "" });

/** What `set` writes to: how far each step bends at full strength, and the step that lets the light through. */
function loosen(from: readonly SVGFilterElement[], scope: Scope): LooseLens {
  const id = freshId(scope);
  const nodes = from.map((node) => node.cloneNode(true) as SVGFilterElement);
  nodes.forEach((node, i) => (node.id = i ? `${id}-rim` : id));
  const bends = Array.from(nodes[0]!.querySelectorAll("feDisplacementMap"), (step) => [step, Number(step.getAttribute("scale"))] as const);
  const light = nodes[1]?.querySelector("feColorMatrix");
  const full = Number(light?.getAttribute("values")!.split(" ")[17]);
  shelfOf(scope).defs.append(...nodes);
  return {
    ...namesOf(id, nodes),
    set(strength) {
      for (const [step, scale] of bends) step.setAttribute("scale", (scale * strength).toFixed(2));
      light?.setAttribute("values", lightThrough(full * strength));
    },
    release: () => nodes.forEach((node) => node.remove()),
  };
}

/** The blue of the map as the alpha of white. */
const lightThrough = (strength: number) => `0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 ${strength} 0 0`;

/**
 * A filter that bends what lies behind a pane of this shape. Panes of the same shape share one.
 * Call `release` when the pane is gone or has changed. Returns null where there is no canvas.
 * `scope` is the document or the shadow root that the pane is in.
 */
export function createLens(shape: LensShape, moving = false, scope: Scope = document): Lens | null {
  const { width, height, corners, bezel, curves = ROUND } = shape;
  if (width < 2 || height < 2) return null;
  const shelf = shelfOf(scope);
  if (width * height > MOST) return NONE;
  const { defs, entries } = shelf;
  const key = [
    width,
    height,
    ...fitCorners(width, height, corners).map((corner) => corner.toFixed(1)),
    ...curves.map((curve) => curve.toFixed(2)),
    bezel.toFixed(1),
    shape.bend.toFixed(1),
    shape.dispersion,
    shape.light,
    shape.crisp,
  ].join("|");
  let entry = entries.get(key);
  if (moving && !entry) return createMovingLens(shape, scope);
  if (entry) {
    // Read again lately, so it is the last to be swept.
    entries.delete(key);
  } else {
    const share = Math.min(FINE, Math.sqrt(MAX_TEXELS / (width * height)));
    const map = drawMap(width, height, share, (pixels, columns, rows) => writeMap(pixels, columns, rows, width, height, corners, bezel, curves));
    if (!map) return null;
    const id = freshId(scope);
    const nodes = build(id, map, shape, share >= 1);
    defs.append(...nodes);
    entry = { id, nodes, uses: 0 };
  }
  entries.set(key, entry);
  entry.uses++;
  const held = entry;
  let released = false;
  return {
    ...namesOf(held.id, held.nodes),
    loosen: () => loosen(held.nodes, scope),
    release() {
      if (released) return;
      released = true;
      held.uses--;
      sweep(shelf);
    },
  };
}

/** For a pane that has another size in every frame. Its shape does not come again, so it is not kept for others. */
function createMovingLens(shape: LensShape, scope: Scope): Lens | null {
  const { width, height, bezel, curves = ROUND } = shape;
  const corners = fitCorners(width, height, shape.corners);
  // A small pane is drawn just as well while it moves.
  const small = width * height <= MAX_TEXELS_MOVING;
  const share = small ? FINE : Math.sqrt(MAX_TEXELS_MOVING / (width * height));
  const map = drawMap(width, height, share, (pixels, columns, rows) => writeMap(pixels, columns, rows, width, height, corners, bezel, curves));
  if (!map) return null;
  const id = freshId(scope);
  const nodes = build(id, map, shape, small);
  shelfOf(scope).defs.append(...nodes);
  const sized = nodes.flatMap((node) => [node, node.firstElementChild!]);
  return {
    ...namesOf(id, nodes),
    loosen: () => loosen(nodes, scope),
    release: () => nodes.forEach((node) => node.remove()),
    stretch(wide, high, others) {
      const [across, down] = [wide / width, high / height];
      if (Math.max(across, down, 1 / across, 1 / down) > PULLED) return false;
      const least = Math.min(across, down);
      const most = Math.max(across, down);
      const fitted = fitCorners(wide, high, others);
      // The corners have to have come along with the sides.
      if (!fitted.every((corner, i) => corner > corners[i]! * least * 0.85 - 1 && corner < corners[i]! * most * 1.15 + 1)) return false;
      for (const node of sized) {
        node.setAttribute("width", String(wide));
        node.setAttribute("height", String(high));
      }
      return true;
    },
  };
}

/** Puts a filter beside the lenses, unless one with its `id` is there. For filters that only a few panes ever need. */
export function putFilter(filter: Shape, scope: Scope = document): void {
  const { defs } = shelfOf(scope);
  if (!scope.getElementById(String(filter[1].id))) defs.append(draw(filter));
}
