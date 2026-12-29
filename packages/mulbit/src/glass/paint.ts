/** Reads what CSS says is painted: colours, gradients and pictures, as brightness, and how far they are from grey. */

/** How bright a spot is, how much of what lies under it it covers, and how far it is from grey, all from 0 to 1. */
export type Shade = readonly [light: number, alpha: number, vivid?: number];

const LUMA = [0.2126, 0.7152, 0.0722] as const;
const CLEAR: Shade = [0, 0];
const lightOf = (red: number, green: number, blue: number) => red * LUMA[0] + green * LUMA[1] + blue * LUMA[2];
const vividOf = (red: number, green: number, blue: number) => (Math.max(red, green, blue) - Math.min(red, green, blue)) / 255;

/** Longest side of the small copy that is kept of a picture. */
const CELLS = 24;

type Brush = CanvasRenderingContext2D;
const brushes: { read?: Brush | null; shrink?: Brush | null } = {};
/** One canvas is only read from. The other shrinks what already lies on the graphics card before it is read. */
function brushFor(kind: "read" | "shrink"): Brush | null {
  if (brushes[kind] === undefined) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = CELLS;
    brushes[kind] = canvas.getContext("2d", kind === "read" ? { willReadFrequently: true } : undefined);
  }
  return brushes[kind]!;
}

const shades = new Map<string, Shade | undefined>();
const PLAIN = /^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)$/;

/** The brightness of any colour the browser knows. `undefined` when it cannot be told. */
export function shadeOf(colour: string): Shade | undefined {
  if (colour === "transparent" || colour === "") return CLEAR;
  const plain = PLAIN.exec(colour);
  if (plain) {
    const [red, green, blue] = [+plain[1]!, +plain[2]!, +plain[3]!];
    return [lightOf(red, green, blue) / 255, plain[4] === undefined ? 1 : +plain[4], vividOf(red, green, blue)];
  }
  if (shades.has(colour)) return shades.get(colour);
  let shade: Shade | undefined;
  const brush = brushFor("read");
  if (brush) {
    brush.clearRect(0, 0, 1, 1);
    brush.fillStyle = "#0000";
    brush.fillStyle = colour;
    brush.fillRect(0, 0, 1, 1);
    const [red, green, blue, alpha] = brush.getImageData(0, 0, 1, 1).data;
    shade = [lightOf(red!, green!, blue!) / 255, alpha! / 255, vividOf(red!, green!, blue!)];
  }
  if (shades.size > 400) shades.clear();
  shades.set(colour, shade);
  return shade;
}

/** Splits at the commas (or another sign) that are not inside brackets. */
export function split(list: string, at = ","): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < list.length; i++) {
    const sign = list[i];
    if (sign === "(") depth++;
    else if (sign === ")") depth--;
    else if (sign === at && depth === 0) {
      parts.push(list.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(list.slice(start).trim());
  return parts.filter(Boolean);
}

/** A length as computed style writes it: `12px`, `40%`, `calc(100% - 12px)`. */
export function measure(value: string, whole: number): number {
  let sum = 0;
  for (const [, sign, number, unit] of value.matchAll(/([+-]?)\s*([\d.]+)(px|%)/g)) {
    sum += (sign === "-" ? -1 : 1) * +number! * (unit === "%" ? whole / 100 : 1);
  }
  return sum;
}

const NAMED: Record<string, string> = { left: "0%", top: "0%", center: "50%", right: "100%", bottom: "100%" };
/** `at 20% top` and the like, in px. */
function placeOf(position: string, width: number, height: number): [number, number] {
  let [x = "center", y = "center"] = split(position, " ");
  if (x === "top" || x === "bottom" || y === "left" || y === "right") [x, y] = [y, x];
  return [measure(NAMED[x] ?? x, width), measure(NAMED[y] ?? y, height)];
}

const DEGREES: Record<string, number> = { deg: 1, grad: 0.9, rad: 180 / Math.PI, turn: 360 };
const angleOf = (value: string) => {
  const found = /(-?[\d.]+)(deg|grad|rad|turn)/.exec(value);
  return found ? +found[1]! * DEGREES[found[2]!]! : undefined;
};

interface Stop {
  shade: Shade;
  at: number;
}

/** The colours along a gradient that is `length` px long. `undefined` when one of them is not known. */
function stopsOf(parts: readonly string[], length: number): Stop[] | undefined {
  const stops: Array<{ shade: Shade; at: number | undefined }> = [];
  for (const part of parts) {
    const words = split(part, " ");
    const places = words.filter((word) => /^(-?[\d.]+(px|%|deg|grad|rad|turn)|calc\(.*\)|0)$/.test(word));
    const colour = words.filter((word) => !places.includes(word)).join(" ");
    // A place alone only says where the middle between two colours is.
    if (!colour) continue;
    const shade = shadeOf(colour);
    if (!shade) return;
    const spots = places.map((place) => (angleOf(place) !== undefined ? angleOf(place)! / 360 : measure(place, length) / (length || 1)));
    for (const at of spots.length ? spots : [undefined]) stops.push({ shade, at });
  }
  if (!stops.length) return;
  stops[0]!.at ??= 0;
  stops[stops.length - 1]!.at ??= 1;
  for (let i = 1, last = 0; i < stops.length; i++) {
    if (stops[i]!.at === undefined) continue;
    const from = stops[last]!.at!;
    stops[i]!.at = Math.max(from, stops[i]!.at!);
    for (let j = last + 1; j < i; j++) stops[j]!.at = from + ((stops[i]!.at! - from) * (j - last)) / (i - last);
    last = i;
  }
  return stops as Stop[];
}

function along(stops: readonly Stop[], place: number, repeats: boolean): Shade {
  const first = stops[0]!;
  const last = stops[stops.length - 1]!;
  const span = last.at - first.at;
  const at = repeats && span > 0 ? first.at + ((((place - first.at) % span) + span) % span) : place;
  if (at <= first.at) return first.shade;
  for (let i = 1; i < stops.length; i++) {
    const to = stops[i]!;
    if (at > to.at) continue;
    const from = stops[i - 1]!;
    const share = to.at === from.at ? 1 : (at - from.at) / (to.at - from.at);
    const alpha = from.shade[1] + (to.shade[1] - from.shade[1]) * share;
    const mixed = (one = 0, other = 0) => (alpha ? (one * from.shade[1] * (1 - share) + other * to.shade[1] * share) / alpha : 0);
    return [mixed(from.shade[0], to.shade[0]), alpha, mixed(from.shade[2], to.shade[2])];
  }
  return last.shade;
}

/** A spot `x`, `y` in a gradient that fills `width` by `height` px. */
export function gradientAt(css: string, x: number, y: number, width: number, height: number): Shade | undefined {
  const found = /^(repeating-)?(linear|radial|conic)-gradient\((.*)\)$/s.exec(css);
  if (!found) return;
  const [, repeats, kind, inner] = found;
  const parts = split(inner!);
  // What stands before the colours: a direction, a shape, a place, the space the colours are mixed in.
  const about = /^(to |at |from |in |circle|ellipse|closest|farthest|-?[\d.]+(deg|grad|rad|turn|px|%))/.test(parts[0]!)
    ? parts.shift()!.replace(/\bin [a-z\d-]+( (shorter|longer|increasing|decreasing) hue)?/, "").trim()
    : "";
  if (kind === "linear") {
    const across = about.includes("right") ? 1 : about.includes("left") ? -1 : 0;
    const up = about.includes("top") ? 1 : about.includes("bottom") ? -1 : 0;
    const angle = about.startsWith("to ")
      ? across && up
        ? Math.atan2(across * height, up * width)
        : Math.atan2(across, up)
      : ((angleOf(about) ?? 180) * Math.PI) / 180;
    const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
    const length = Math.abs(width * sin) + Math.abs(height * cos) || 1;
    const stops = stopsOf(parts, length);
    return stops && along(stops, 0.5 + ((x - width / 2) * sin - (y - height / 2) * cos) / length, !!repeats);
  }
  const [shape = "", position = "center"] = about.split(/\bat\b/).map((each) => each.trim());
  const [left, top] = placeOf(position, width, height);
  const [dx, dy] = [x - left, y - top];
  if (kind === "conic") {
    const stops = stopsOf(parts, 1);
    const turn = Math.atan2(dx, -dy) / (Math.PI * 2) - (angleOf(shape) ?? 0) / 360;
    return stops && along(stops, ((turn % 1) + 1) % 1, !!repeats);
  }
  const pick = shape.includes("closest") ? Math.min : Math.max;
  const sides = [pick(left, width - left), pick(top, height - top)] as const;
  const corner = !shape.includes("side");
  const sizes = split(shape, " ").filter((word) => /\d/.test(word));
  let radii: readonly [number, number];
  if (sizes.length) radii = [measure(sizes[0]!, width), measure(sizes[1] ?? sizes[0]!, height)];
  else if (shape.includes("circle")) {
    const reach = corner ? Math.hypot(...sides) : pick(...sides);
    radii = [reach, reach];
  } else radii = corner ? [sides[0] * Math.SQRT2, sides[1] * Math.SQRT2] : sides;
  const stops = stopsOf(parts, radii[0]);
  return stops && along(stops, Math.hypot(dx / (radii[0] || 1), dy / (radii[1] || 1)), !!repeats);
}

/** Whether a spot `x`, `y` in a box is in what a `clip-path` leaves of it. One that is not known here leaves all of it. */
export function isLeftBy(clip: string, x: number, y: number, width: number, height: number): boolean {
  const [, kind, inner = ""] = /^([a-z]+)\((.*)\)/s.exec(clip) ?? [];
  if (kind === "inset") {
    const [top = "0", right = top, bottom = top, left = right] = split(inner.split(" round ")[0]!, " ");
    return x >= measure(left, width) && x < width - measure(right, width) && y >= measure(top, height) && y < height - measure(bottom, height);
  }
  if (kind === "circle" || kind === "ellipse") {
    const [shape = "", position = "center"] = inner.split(/\bat\b/).map((each) => each.trim());
    const [left, top] = placeOf(position, width, height);
    const sides = [[left, width - left], [top, height - top]] as const;
    const sizes = split(shape, " ");
    const radius = (size = "closest-side", near: readonly number[], whole: number) =>
      size === "closest-side" ? Math.min(...near) : size === "farthest-side" ? Math.max(...near) : measure(size, whole);
    const [across, down] = kind === "circle"
      ? Array<number>(2).fill(radius(sizes[0], sides.flat(), Math.hypot(width, height) / Math.SQRT2))
      : [radius(sizes[0], sides[0], width), radius(sizes[1], sides[1], height)];
    return Math.hypot((x - left) / across!, (y - top) / down!) < 1;
  }
  if (kind !== "polygon") return true;
  const corners = split(inner).filter((each) => !/^(?:evenodd|nonzero)$/.test(each)).map((corner) => placeOf(corner, width, height));
  // How often a line from there to the right goes over an edge.
  return corners.reduce((isIn, [left, top], i) => {
    const [nextLeft, nextTop] = corners[(i + 1) % corners.length]!;
    return top > y !== nextTop > y && x < left + ((nextLeft - left) * (y - top)) / (nextTop - top) ? !isIn : isIn;
  }, false);
}

/** Numbers that are kept of each cell. */
const KEPT = 3;
/** A small copy of a picture: the brightness and the alpha of each cell, and how far it is from grey. */
export interface Picture {
  /** Its own size in px, for `cover` and `contain`. */
  width: number;
  height: number;
  columns: number;
  rows: number;
  cells: Uint8ClampedArray;
}
/** `null`: it cannot be read, such as one from another site. `undefined`: not yet. */
export type Copy = Picture | null | undefined;

type Source = HTMLImageElement | HTMLVideoElement | HTMLCanvasElement;

/** Draws a picture very small and reads that. */
export function copyOf(source: Source, width: number, height: number): Picture | null {
  if (!width || !height) return null;
  const share = CELLS / Math.max(width, height);
  const columns = Math.max(1, Math.round(width * share));
  const rows = Math.max(1, Math.round(height * share));
  const brush = brushFor("read");
  const first = source instanceof HTMLImageElement ? brush : brushFor("shrink");
  if (!brush || !first) return null;
  try {
    for (const each of new Set([first, brush])) {
      each.clearRect(0, 0, CELLS, CELLS);
      each.imageSmoothingQuality = "medium";
    }
    first.drawImage(source, 0, 0, columns, rows);
    if (first !== brush) brush.drawImage(first.canvas, 0, 0);
    const { data } = brush.getImageData(0, 0, columns, rows);
    const cells = new Uint8ClampedArray(columns * rows * KEPT);
    for (let i = 0; i < columns * rows; i++) {
      const [red, green, blue] = [data[i * 4]!, data[i * 4 + 1]!, data[i * 4 + 2]!];
      cells[i * KEPT] = lightOf(red, green, blue);
      cells[i * KEPT + 1] = data[i * 4 + 3]!;
      cells[i * KEPT + 2] = vividOf(red, green, blue) * 255;
    }
    // Of a video there may be nothing to see yet.
    if (source instanceof HTMLVideoElement && cells.every((value, i) => i % KEPT !== 1 || !value)) return null;
    return { width, height, columns, rows, cells };
  } catch {
    // It comes from another site. What it has been drawn on is spoilt for reading.
    delete brushes.read;
    delete brushes.shrink;
    return null;
  }
}

/** Whether it is drawn on in two dimensions. Asked of a canvas nobody has drawn on yet, it would be so from then on. */
function isFlat(canvas: HTMLCanvasElement): boolean {
  try {
    return canvas.getContext("2d") !== null;
  } catch {
    // Something else draws on it, such as a worker.
    return false;
  }
}

const drawn = new WeakMap<HTMLCanvasElement, Picture>();
/**
 * What is on a canvas. One that the graphics card draws on is emptied once it has been shown, and can only be read in
 * the frame it was drawn in. Then it is clear, or black if it has no alpha, and what was read last still holds.
 */
export function copyOfCanvas(canvas: HTMLCanvasElement): Picture | null {
  const copy = copyOf(canvas, canvas.width, canvas.height);
  if (!copy) return null;
  const last = drawn.get(canvas);
  const { cells } = copy;
  const isEmpty = cells.every((value, i) => value === (i % KEPT === 1 ? cells[1] : 0));
  if (isEmpty && !((cells[1] || last) && isFlat(canvas))) return last ?? null;
  drawn.set(canvas, copy);
  return copy;
}

let blends = false;
/**
 * With `true` a place in a picture is read between the middles of the cells around it, else it is the cell it lies in. For
 * words, as across a wide window a cell is larger than a title.
 */
export const blendCells = (now: boolean) => {
  blends = now;
};
/** What a picture has at a share of its width and height. */
export function cellAt({ columns, rows, cells }: Picture, x: number, y: number): Shade {
  let across = Math.min(columns - 1, Math.max(0, x * columns - 0.5));
  let down = Math.min(rows - 1, Math.max(0, y * rows - 0.5));
  if (!blends) [across, down] = [Math.round(across), Math.round(down)];
  let [light, vivid, solid, all] = [0, 0, 0, 0];
  for (const row of [Math.floor(down), Math.ceil(down)]) {
    for (const column of [Math.floor(across), Math.ceil(across)]) {
      const i = (row * columns + column) * KEPT;
      const near = (1 - Math.abs(across - column)) * (1 - Math.abs(down - row));
      // One that is clear has no colour of its own.
      const share = (near * cells[i + 1]!) / 255;
      light += share * cells[i]!;
      vivid += share * cells[i + 2]!;
      solid += share;
      all += near;
    }
  }
  return solid ? [light / solid / 255, solid / all, vivid / solid / 255] : [0, 0, 0];
}

const copies = new Map<string, Picture | null>();
const loading = new Map<string, HTMLImageElement>();
/** Pictures that are waiting to be read. */
const waiting = new Map<string, HTMLImageElement>();
let loaded: () => void = () => {};
/** `call` is called when a picture that was not there yet can be looked up. */
export const whenLoaded = (call: () => void) => {
  loaded = call;
};
let hurry = false;
/** To read a picture the browser has to unpack it, which takes a few frames. With `true` it is done at once, else when there is nothing else to do. */
export const readAtOnce = (now: boolean) => {
  hurry = now;
};

const isForeign = (url: string) => {
  try {
    const { protocol, origin } = new URL(url, document.baseURI);
    return protocol !== "data:" && protocol !== "blob:" && origin !== location.origin;
  } catch {
    return true;
  }
};

function keep(url: string, image: HTMLImageElement): Picture | null {
  // A drawing without a size of its own is as large as the box it is in.
  const copy = copyOf(image, image.naturalWidth || 300, image.naturalHeight || 150);
  if (copies.size > 200) copies.delete(copies.keys().next().value!);
  copies.set(url, copy);
  loading.delete(url);
  return copy;
}

function readNext(): void {
  const [next] = waiting;
  if (!next) return;
  waiting.delete(next[0]);
  if (!copies.has(next[0])) keep(...next);
  if (waiting.size) later();
  loaded();
}
/** In idle time, but on a page that never rests soon enough: the pane over it has the wrong theme for as long. */
const later = () => (typeof requestIdleCallback === "function" ? requestIdleCallback(readNext, { timeout: 120 }) : setTimeout(readNext, 60));

function ask(url: string, image: HTMLImageElement): Copy {
  if (hurry) return keep(url, image);
  if (!waiting.size) later();
  waiting.set(url, image);
  return undefined;
}

/** The small copy of an `<img>`, made once for each address. */
export function copyOfImage(image: HTMLImageElement): Copy {
  const url = image.currentSrc || image.src;
  if (!url) return null;
  const known = copies.get(url);
  if (known !== undefined) return known;
  // Without `crossorigin` a picture from another site cannot be read, so it need not be tried.
  if (!image.crossOrigin && isForeign(url)) return null;
  return image.complete ? (image.naturalWidth || image.width ? ask(url, image) : null) : undefined;
}

/** The small copy of a picture in CSS. It is in the browser's cache already. */
export function copyOfUrl(url: string): Copy {
  const known = copies.get(url);
  if (known !== undefined) return known;
  if (isForeign(url)) return null;
  let image = loading.get(url);
  if (!image) {
    image = new Image();
    image.onload = image.onerror = () => loaded();
    image.src = url;
    loading.set(url, image);
  }
  if (!image.complete) return undefined;
  if (image.naturalWidth) return ask(url, image);
  loading.delete(url);
  copies.set(url, null);
  return null;
}
