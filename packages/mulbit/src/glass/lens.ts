import { type Corners, edgeProfile, fitCorners, writeDisplacement } from "./optics.ts";

const SVG = "http://www.w3.org/2000/svg";
/** Maps are smooth, so a large pane gets by with fewer texels than it has pixels. */
const MAX_TEXELS = 65_536;
/** While a pane is changing its size every frame, its maps only have to be close. */
const MAX_TEXELS_MOVING = 12_288;
/** Filters nobody uses are kept for the next pane of that size, up to this many. */
const KEPT = 24;

export interface LensShape {
  /** Size of the pane in CSS px. */
  width: number;
  height: number;
  /** Corner radii in CSS px, clockwise from the top left. */
  corners: Corners;
  /** Width of the rounded rim in px. */
  bezel: number;
  /** Distance in px between the glass and what lies behind it: how far the rim bends it. */
  depth: number;
  /** How far the colours split at the rim, as a share of the bend. 0 is none and costs least. */
  dispersion: number;
}

export interface Lens {
  /** A CSS filter value, `url(#…)`. */
  readonly filter: string;
  release(): void;
}

interface Entry {
  readonly id: string;
  readonly node: SVGFilterElement;
  uses: number;
}

/** What a `url(#…)` is looked up in: an element finds only the filters of its own document or shadow root. */
type Scope = Document | ShadowRoot;

interface Shelf {
  readonly defs: SVGSVGElement;
  readonly entries: Map<string, Entry>;
}

const shelves = new WeakMap<Scope, Shelf>();
let canvas: HTMLCanvasElement | undefined;
let count = 0;

function shelfOf(scope: Scope): Shelf {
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
    shelf = { defs, entries: new Map() };
    shelves.set(scope, shelf);
  }
  // Again when the page has replaced its body and the filters with it.
  if (!shelf.defs.isConnected) ("body" in scope ? scope.body : scope).append(shelf.defs);
  return shelf;
}

function drawMap(shape: LensShape, bezel: number, rough: boolean) {
  canvas ??= document.createElement("canvas");
  // Kept in memory: it is read right after it is written, which is slow from a graphics card.
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  const { width, height } = shape;
  const share = Math.min(1, Math.sqrt((rough ? MAX_TEXELS_MOVING : MAX_TEXELS) / (width * height)));
  const columns = Math.max(1, Math.round(width * share));
  const rows = Math.max(1, Math.round(height * share));
  canvas.width = columns;
  canvas.height = rows;
  const profile = edgeProfile(bezel, shape.depth);
  const image = context.createImageData(columns, rows);
  writeDisplacement(image.data, columns, rows, width, height, shape.corners, bezel, profile);
  context.putImageData(image, 0, 0);
  return { href: canvas.toDataURL("image/png"), scale: profile.max * 2 };
}

function element(name: string, attributes: Record<string, string | number>): SVGElement {
  const node = document.createElementNS(SVG, name);
  for (const key in attributes) node.setAttribute(key, String(attributes[key]));
  return node;
}

/** Keeps one colour channel (0 red, 1 green, 2 blue) and the alpha. */
const only = (channel: number) =>
  [0, 1, 2]
    .map((row) => [0, 1, 2].map((column) => (row === channel && column === channel ? 1 : 0)).join(" ") + " 0 0")
    .join(" ") + " 0 0 0 1 0";

function build(id: string, shape: LensShape, rough: boolean): SVGFilterElement | null {
  const { width, height, dispersion } = shape;
  const bezel = Math.max(1, Math.min(shape.bezel, width / 2, height / 2));
  const map = drawMap(shape, bezel, rough);
  if (!map) return null;
  const node = element("filter", {
    id,
    x: 0,
    y: 0,
    width,
    height,
    filterUnits: "userSpaceOnUse",
    primitiveUnits: "userSpaceOnUse",
    // The map holds numbers, not colours: linearRGB would bend them.
    "color-interpolation-filters": "sRGB",
  }) as SVGFilterElement;
  node.append(
    element("feImage", { href: map.href, x: 0, y: 0, width, height, preserveAspectRatio: "none", result: "map" }),
  );
  const bend = (scale: number, result: string) =>
    element("feDisplacementMap", {
      in: "SourceGraphic",
      in2: "map",
      scale: scale.toFixed(2),
      xChannelSelector: "R",
      yChannelSelector: "G",
      result,
    });
  if (dispersion <= 0) {
    node.append(bend(map.scale, "bent"));
    return node;
  }
  // Each colour is bent on its own, blue the most, as in a prism.
  for (let channel = 0; channel < 3; channel++) {
    node.append(
      bend(map.scale * (1 + (channel - 1) * dispersion), `bent${channel}`),
      element("feColorMatrix", { in: `bent${channel}`, values: only(channel), result: `ink${channel}` }),
    );
  }
  node.append(
    element("feBlend", { in: "ink0", in2: "ink1", mode: "screen", result: "warm" }),
    element("feBlend", { in: "warm", in2: "ink2", mode: "screen", result: "bent" }),
    // A displacement picks the nearest pixel, which leaves steps where it bends something sharp. They are
    // smoothed there, and the flat middle stays as sharp as it is.
    element("feGaussianBlur", { in: "bent", stdDeviation: 0.5, edgeMode: "duplicate", result: "smooth" }),
    element("feColorMatrix", { in: "map", values: "1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 1 0 0", result: "rim" }),
    element("feComposite", { in: "smooth", in2: "rim", operator: "in", result: "over" }),
    element("feComposite", { in: "over", in2: "bent", operator: "over" }),
  );
  return node;
}

function sweep({ entries }: Shelf): void {
  let unused = 0;
  for (const entry of entries.values()) if (entry.uses === 0) unused++;
  for (const [key, entry] of entries) {
    if (unused <= KEPT) return;
    if (entry.uses > 0) continue;
    entry.node.remove();
    entries.delete(key);
    unused--;
  }
}

/**
 * A filter that bends what lies behind a pane of this shape. Panes of the same shape share one.
 * Call `release` when the pane is gone or has changed. Returns null where there is no canvas.
 * `scope` is the document or the shadow root that the pane is in.
 */
export function createLens(shape: LensShape, moving = false, scope: Scope = document): Lens | null {
  const { width, height, corners } = shape;
  if (width < 2 || height < 2) return null;
  const shelf = shelfOf(scope);
  const { defs, entries } = shelf;
  // A small pane is drawn just as well while it moves.
  const rough = moving && width * height > MAX_TEXELS_MOVING;
  const key = [
    width,
    height,
    ...fitCorners(width, height, corners).map((corner) => corner.toFixed(1)),
    shape.bezel,
    shape.depth,
    shape.dispersion,
    rough,
  ].join("|");
  let entry = entries.get(key);
  if (entry) {
    // Read again lately, so it is the last to be swept.
    entries.delete(key);
  } else {
    let id: string;
    // Another copy of this module may have been here before.
    do id = `mulbit-lens-${++count}`;
    while (scope.getElementById(id));
    const node = build(id, shape, rough);
    if (!node) return null;
    defs.append(node);
    entry = { id, node, uses: 0 };
  }
  entries.set(key, entry);
  entry.uses++;
  const held = entry;
  let released = false;
  return {
    filter: `url(#${held.id})`,
    release() {
      if (released) return;
      released = true;
      held.uses--;
      sweep(shelf);
    },
  };
}
