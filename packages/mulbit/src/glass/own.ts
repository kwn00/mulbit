import { cornersOf, curvesOf, isPlain, type LensOptions, onRefresh, rimOf } from "./attach.ts";
import { drawMap, element, freshId, only, shelfOf } from "./lens.ts";
import { type Corners, type Curves, edgeAt, fitCorners, ROUND, writeMap } from "./optics.ts";
import { sizes } from "./together.ts";

/**
 * A lens for WebKit, which bends no backdrop but knows the filter of an element itself.
 *
 * What lies under a drop is no mystery: the labels of its row, or its track. Each of them bends itself where the
 * lens is just now, and is as it is everywhere else. So nothing is drawn twice, and the letters stay letters.
 *
 * WebKit wants to be told in its own way, which no specification has:
 * - In a filter of px (`userSpaceOnUse`) nothing is where it belongs. All of it is in shares of the element.
 * - And that is not its box, but all that is painted of it, down to a transparent outline and a label that has been
 *   enlarged. So it is given room on each side by shadows that are not seen, which reach further than any of that.
 *   What is cut off, by a row that scrolls or by the tiles that a page is painted in, may be missing from it or not.
 *   So the room ends where something cuts, and the element is painted on its own.
 * - A displacement then goes by the width to the side and by the height up and down. The map puts that right.
 * - What a filter gave is kept for as long as it has the same name, so it has another one in every frame.
 * - Without its picture, which is decoded at leisure, a filter leaves nothing at all of the element. So the picture is
 *   in another filter first, which nothing wears.
 * - It sets aside as much around the element as the filter could bend from there, and adds that up along every way from
 *   the result to a displacement. What is set aside may be 4096 px of the screen wide and high. Beyond that all comes
 *   out larger than it is, beside its place. So the ways are few (`waysOf`), and what is still too much bends less.
 */

/** Something that is seen under the lens. */
export interface Part {
  node: HTMLElement;
  /** When it is the `::before` that bends itself: the custom properties that this has as its `filter`, `box-shadow` and `will-change`. */
  before?: readonly [filter: string, shadow: string, change: string];
  /** Where its box is on the screen. @default that of the node */
  box?: () => Box;
  /** An opaque copy of what is behind the lens, which goes where that goes and has its shape: what cuts it off on the way does not count. */
  alone?: boolean;
}

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Tells the lens to look where it is, in every frame, and how much of it is there, from 0 to 1. At 0 it is gone. */
export type OwnLens = ((there: number) => void) & { end(): void };

/** Texels per px, as long as there are no more than this many. */
const FINE = 2;
const MOST = 160_000;
/** Px around a part in which it is still drawn: a lens sticks out over it, and so may a badge or a ring. */
const ROOM = 16;
/** Room on each side of a box, clockwise from the top. */
const shadowOf = ([up, right, down, left]: readonly number[]) => `0 ${-up!}px transparent, ${right}px 0 transparent, 0 ${down}px transparent, ${-left!}px 0 transparent`;
/** When to give the filter another name after it has got another picture: WebKit does not say when it is there. */
const AGAIN = [40, 120, 300];
/** How long the picture is there before it is used, in ms: two frames. */
const WARM = 34;

const FLAT = { "flood-color": "rgb(128,128,0)" };
/** How much can be seen through it. */
const CLEAR = "0 0 0 -1 1";
const SOLID = "0 0 0 0 1";
/** 128 is no way at all, but comes out as this, which WebKit rounds to none. With a long way 128 would be a pixel. */
const NONE = 127;
/** Px of the screen that may be set aside on each side of a square, with a third to spare for a page that is zoomed. */
const LIMIT = 3072;
/** Px by which the map of a copy is larger than the lens, so that nothing ends at its edge. */
const OVER = 2;
const share = (value: number) => value.toFixed(5);

/** How much larger something is seen than it is laid out. The layout only tells whole px, and a part of one is no scale. */
const scaleOf = (seen: number, laid: number) => (!laid || Math.abs(seen - laid) < 1 ? 1 : seen / laid);

/** Everything around an element that cuts off what sticks out of it. */
function cuttersOf(node: Element): Element[] {
  const found: Element[] = [];
  for (let around = node.parentElement; around && around !== node.ownerDocument.body; around = around.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(around);
    if (overflowX !== "visible" || overflowY !== "visible") found.push(around);
  }
  return found;
}

/**
 * Draws the map of a lens. Around it the map is empty, and blue is where it bends anything. It ends under the painted edge
 * of a drop. That of a copy, which is cut off by its own shape, has no end, and is already even: `sides` of what it bends.
 */
function mapOf(width: number, height: number, round: Corners, curves: Curves, bezel: number, sides?: readonly [number, number]): string | null {
  const corners = fitCorners(width, height, round);
  const edge: [number, number, number] = [0, 0, 0];
  const evens = sides?.map((side) => Math.min(...sides) / side);
  return drawMap(width, height, Math.min(FINE, Math.sqrt(MOST / (width * height))), (pixels, columns, rows) => {
    writeMap(pixels, columns, rows, width, height, corners, bezel, curves);
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        edgeAt((column + 0.5) * (width / columns), (row + 0.5) * (height / rows), width, height, corners, edge, curves);
        const at = (row * columns + column) * 4;
        evens?.forEach((by, i) => (pixels[at + i] = NONE + (pixels[at + i]! - 128) * by));
        pixels[at + 2] = edge[0] < bezel ? 255 : 0;
        // Either it bends or it does not: half of it would show something from half way.
        pixels[at + 3] = sides || edge[0] > 0.5 ? 255 : 0;
      }
    }
  });
}

interface Graph {
  readonly node: SVGFilterElement;
  /** Puts the lens where it is, in px from the corner of what is painted of the element, and how large that is. */
  place(lens: Box, width: number, height: number, bend: number): void;
  show(map: string): void;
}

/** How many ways lead from the result of a graph to its displacements. */
const waysOf = (dispersion: number, dark: boolean, { alone }: Part) => (alone || !dispersion ? 1 : dark ? 6 : 7);

/** What `part` looks like through the lens. `dark` says what it lies on, which the split colours need to know. */
function graphOf(map: string, dispersion: number, dark: boolean, { alone }: Part): Graph {
  const node = element("filter", { x: 0, y: 0, width: 1, height: 1, primitiveUnits: "objectBoundingBox", "color-interpolation-filters": "sRGB" }) as SVGFilterElement;
  const add = (name: string, attributes: Record<string, string | number>) => {
    const step = element(name, attributes);
    node.append(step);
    return step;
  };
  const picture = add("feImage", { href: map, preserveAspectRatio: "none", result: "pill" });
  let even: SVGElement | undefined;
  if (!alone) {
    // The map goes on around the lens and bends nothing there. All of the element comes out of one piece: a seam would be seen.
    add("feFlood", { ...FLAT, result: "flat" });
    add("feComposite", { in: "pill", in2: "flat", operator: "over", result: "map" });
    even = add("feColorMatrix", { in: "map", result: "even" });
  }
  const bends: Array<readonly [step: SVGElement, share: number]> = [];
  const bend = (from: string, by: number, result: string) =>
    bends.push([add("feDisplacementMap", { in: from, in2: even ? "even" : "pill", xChannelSelector: "R", yChannelSelector: "G", result }), by]);
  const ofChannel = (channel: number) => 1 + (channel - 1) * dispersion;

  if (!dispersion) bend("SourceGraphic", 1, "bent");
  else if (alone) {
    // The colours are taken apart before they are bent, and joined in this order. With the map right beside it no bend
    // is then deeper than two steps below the next one, and WebKit counts the longest of the three and not their sum.
    for (let channel = 0; channel < 3; channel++) {
      add("feColorMatrix", { in: "SourceGraphic", values: only(channel), result: `ink${channel}` });
      bend(`ink${channel}`, ofChannel(channel), `bent${channel}`);
    }
    add("feBlend", { in: "bent0", in2: "bent1", mode: "screen", result: "warm" });
    add("feBlend", { in: "bent2", in2: "warm", mode: "screen", result: "bent" });
  } else {
    // Letters are cut out of nothing, and nothing has no colours to split. So they are laid on a sheet for it.
    add("feFlood", { "flood-color": dark ? "#000" : "#fff", result: "sheet" });
    for (let channel = 0; channel < 3; channel++) {
      bend("SourceGraphic", ofChannel(channel), `bent${channel}`);
      add("feComposite", { in: `bent${channel}`, in2: "sheet", operator: "over", result: `lit${channel}` });
      add("feColorMatrix", { in: `lit${channel}`, values: only(channel), result: `ink${channel}` });
    }
    add("feBlend", { in: "ink0", in2: "ink1", mode: "screen", result: "warm" });
    add("feBlend", { in: "warm", in2: "ink2", mode: "screen", result: "print" });
    // Then the sheet is taken away again, but for what hides it: as much as the one that hides most, which is what has
    // been bent or, on white, a colour, of which there is as much as is missing from white. In greys, the darkest hides most.
    const greys: Array<[from: string, row: string]> = dark ? [["bent0", CLEAR], ["bent1", CLEAR], ["bent2", CLEAR]] : [["bent1", CLEAR], ["lit0", "1 0 0 0 0"], ["lit1", "0 1 0 0 0"], ["lit2", "0 0 1 0 0"]];
    greys.forEach(([from, row], i) => {
      add("feColorMatrix", { in: from, values: `${`${row} `.repeat(3)}${SOLID}`, result: i ? "grey" : "least" });
      if (i) add("feBlend", { in: "least", in2: "grey", mode: "darken", result: "least" });
    });
    add("feColorMatrix", { in: "least", values: `${`0 0 0 0 ${dark ? 0 : 1} `.repeat(3)}1 0 0 0 0`, result: "rest" });
    add("feComposite", { in: "print", in2: "rest", operator: "arithmetic", k1: 0, k2: 1, k3: -1, k4: 0, result: "bent" });
  }
  // As in `lens.ts`: where it bends, the steps between the nearest pixels are smoothed, and nowhere else. Not with a
  // blur: whether its width is in px or in shares of the element depends on the version.
  add("feConvolveMatrix", { in: "bent", order: 3, kernelMatrix: "1 2 1 2 4 2 1 2 1", divisor: 16, edgeMode: "none", preserveAlpha: "false", result: "smooth" });
  add("feColorMatrix", { in: even ? "map" : "pill", values: "0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 1 0 0", result: "rim" });
  add("feComposite", { in: "smooth", in2: "rim", operator: "in", result: "edge" });
  add("feComposite", { in: "SourceGraphic", in2: "rim", operator: "out", result: "middle" });
  add("feComposite", { in: "edge", in2: "middle", operator: "arithmetic", k1: 0, k2: 1, k3: 1, k4: 0, result: "seen" });
  if (alone) add("feComposite", { in: "seen", in2: "SourceGraphic", operator: "in" });

  return {
    node,
    show: (next) => picture.setAttribute("href", next),
    place({ left, top, width: wide, height: high }, width, height, reach) {
      const over = alone ? OVER : 0;
      picture.setAttribute("x", share((left - over) / width));
      picture.setAttribute("y", share((top - over) / height));
      picture.setAttribute("width", share((wide + 2 * over) / width));
      picture.setAttribute("height", share((high + 2 * over) / height));
      const least = Math.min(width, height);
      const [across, down] = [least / width, least / height];
      const [x, y] = [across, down].map((by) => share((NONE - by * 128) / 255));
      even?.setAttribute("values", `${share(across)} 0 0 0 ${x} 0 ${share(down)} 0 0 ${y} 0 0 1 0 0 0 0 0 1 0`);
      for (const [step, by] of bends) step.setAttribute("scale", share((reach * 2 * by) / least));
    },
  };
}

/** Bends what lies under `lens`, an empty element that is moved over it. `parts` are looked up whenever it is lifted. */
export function createOwnLens(lens: HTMLElement, options: LensOptions, parts: () => readonly Part[]): OwnLens {
  const { dispersion = 0 } = options;
  const { copy } = options;
  let map: string | undefined;
  let drawn = "";
  let shape: [Corners, Curves] = [[0, 0, 0, 0], ROUND];
  /** How much of it is there. */
  let there = 0;
  let over = false;
  let under: ReadonlyArray<{ part: Part; cutBy: readonly Element[] }> = [];
  let dark = false;
  let timers: Array<ReturnType<typeof setTimeout>> = [];
  /** Holds the picture, so that whoever asks for it has it at once. */
  let kept: SVGElement | undefined;
  /** What bends them, and for each property what the page had there and what has been written over it. */
  const worn = new Map<Part, { graph: Graph; written: Map<string, { before: string; ours: string }> }>();

  const takeOff = (part: Part) => {
    const held = worn.get(part);
    if (!held) return;
    for (const [property, { before, ours }] of held.written) {
      // The page may have written something else there meanwhile.
      if (part.node.style.getPropertyValue(property) !== ours) continue;
      if (before) part.node.style.setProperty(property, before);
      else part.node.style.removeProperty(property);
    }
    held.graph.node.remove();
    worn.delete(part);
  };
  /** `value` is told what the page wants there itself. */
  const write = (part: Part, property: string, value: (before: string) => string) => {
    const { style } = part.node;
    const { written } = worn.get(part)!;
    const known = written.get(property);
    const now = style.getPropertyValue(property);
    const before = known && now === known.ours ? known.before : now;
    style.setProperty(property, value(before));
    // Read again, as it is given back in other words.
    written.set(property, { before, ours: style.getPropertyValue(property) });
  };
  /** Draws the map for the size that the lens has now, and its corners, if it is to look at them. Until it can be used the one before is, or none. */
  const draw = (look: boolean) => {
    const [width, height] = [lens.offsetWidth, lens.offsetHeight];
    if (look) shape = [cornersOf(lens, width), curvesOf(lens)];
    const sides = copy && ([copy.offsetWidth + 2 * ROOM, copy.offsetHeight + 2 * ROOM] as const);
    const size = [width, height, ...shape.flat(), sides].join();
    if (!width || !height || (copy && !copy.offsetWidth) || size === drawn) return;
    drawn = size;
    const { bezel } = rimOf(width, height, options);
    const [corners, curves] = shape;
    const next = sides ? mapOf(width + 2 * OVER, height + 2 * OVER, corners.map((corner) => corner && corner + OVER) as unknown as Corners, curves, bezel, sides) : mapOf(width, height, corners, curves, bezel);
    if (!next) return;
    const image = new Image();
    image.src = next;
    const keep = element("filter", { id: freshId(document) });
    keep.append(element("feImage", { href: next }));
    void image.decode().then(
      async () => {
        if (over || drawn !== size) return;
        shelfOf(document).defs.append(keep);
        await new Promise((done) => setTimeout(done, WARM));
        if (over || drawn !== size) return keep.remove();
        kept?.remove();
        kept = keep;
        map = next;
        for (const { graph } of worn.values()) graph.show(next);
        timers.forEach(clearTimeout);
        bend();
        timers = AGAIN.map((ms) => setTimeout(bend, ms));
      },
      () => {},
    );
  };

  const bend = () => {
    if (!there || !map) return;
    const at = lens.getBoundingClientRect();
    // A page may change its theme by the very choice that is being made.
    const tone = getComputedStyle(lens).getPropertyValue("--mulbit-material-tone-regular").includes("dark");
    const reach = rimOf(lens.offsetWidth, lens.offsetHeight, options).bend * there;
    // All is read before anything is written.
    const places = under.map(({ part, cutBy }) => {
      const { node } = part;
      const own = node.getBoundingClientRect();
      const box = part.box?.() ?? own;
      const unit = scaleOf(own.width, node.offsetWidth);
      // How far it is seen beyond each of its sides, in its own px. Below 0 a part of itself is not seen.
      const room = [ROOM, ROOM, ROOM, ROOM];
      for (const each of cutBy) {
        const { left, top, right, bottom } = each.getBoundingClientRect();
        [box.top - top, right - box.left - box.width, bottom - box.top - box.height, box.left - left].forEach((far, side) => (room[side] = Math.min(room[side]!, Math.floor(far / unit))));
      }
      return { part, box, unit, room };
    });
    if (tone !== dark) for (const part of [...worn.keys()]) takeOff(part);
    dark = tone;
    for (const { part, box, unit, room } of places) {
      const [up, right, down, left] = room as [number, number, number, number];
      const [width, height] = [box.width / unit + left + right, box.height / unit + up + down];
      // Both sides grow in proportion, by twice what each way sets aside.
      const most = ((LIMIT / (devicePixelRatio * Math.sqrt(width * height)) - 1) * Math.min(width, height)) / (2 * waysOf(dispersion, dark, part) * (1 + Math.abs(dispersion)));
      const meets = at.left < box.left + box.width + 1 && at.left + at.width > box.left - 1 && at.top < box.top + box.height + 1 && at.top + at.height > box.top - 1;
      if (!meets || !box.width || !box.height || !part.node.isConnected || Math.min(...room, most) < 0) {
        takeOff(part);
        continue;
      }
      if (!worn.has(part)) worn.set(part, { graph: graphOf(map, dispersion, dark, part), written: new Map() });
      const { graph } = worn.get(part)!;
      const [filter, shadow, change] = part.before ?? ["filter", "box-shadow", "will-change"];
      const scope = part.node.getRootNode() as Document | ShadowRoot;
      const name = freshId(scope);
      graph.place({ left: (at.left - box.left) / unit + left, top: (at.top - box.top) / unit + up, width: at.width / unit, height: at.height / unit }, width, height, Math.min(reach, most));
      write(part, change, () => "filter");
      write(part, shadow, () => shadowOf(room));
      graph.node.id = name;
      if (!graph.node.isConnected) shelfOf(scope).defs.append(graph.node);
      // What the page does to it comes first, as the lens bends what is seen of it.
      write(part, filter, (before) => `${before === "none" ? "" : before} url(#${name})`.trim());
    }
  };

  const rest = () => {
    timers.forEach(clearTimeout);
    timers = [];
    for (const part of [...worn.keys()]) takeOff(part);
    there = 0;
  };
  draw(true);
  // Whoever holds it still does not make it look again.
  const settings = onRefresh(() => (there && isPlain(lens) ? rest : undefined));
  return Object.assign(
    (now: number) => {
      if (!now) return rest();
      const lifted = !there;
      if (lifted) {
        if (isPlain(lens)) return;
        under = parts().map((part) => ({ part, cutBy: part.alone ? [] : cuttersOf(part.node) }));
      }
      there = now;
      draw(lifted || !!copy);
      bend();
    },
    {
      end() {
        over = true;
        settings();
        kept?.remove();
        rest();
      },
    },
  );
}

/** Bends `copy`, which lies in a pane and shows what is behind it, for as long as the reader wants to see through glass. */
export function attachCopy(pane: HTMLElement, copy: HTMLElement, options: LensOptions): () => void {
  const lens = createOwnLens(pane, options, () => [{ node: copy, alone: true }]);
  const fit = () => {
    const plain = isPlain(pane);
    copy.hidden = plain;
    lens(plain ? 0 : 1);
  };
  // Other corners tell no observer of sizes. A pane that is only moved by its style must not be bent anew.
  let corners = "";
  const look = () => {
    const now = [cornersOf(pane, pane.offsetWidth), curvesOf(pane)].join();
    if (now !== corners) fit();
    corners = now;
  };
  let written = "";
  const looks = new MutationObserver((records) => {
    if (records.every(({ attributeName }) => attributeName === "style") && pane.style.borderRadius === written) return;
    written = pane.style.borderRadius;
    look();
  });
  looks.observe(pane, { attributes: true });
  const landed = (event: TransitionEvent) => event.target === pane && event.propertyName.endsWith("radius") && look();
  pane.addEventListener("transitionend", landed);
  const undo = [sizes.observe(pane, () => fit), onRefresh(() => fit)];
  look();
  return () => {
    undo.forEach((each) => each());
    looks.disconnect();
    pane.removeEventListener("transitionend", landed);
    lens.end();
    copy.hidden = true;
  };
}
