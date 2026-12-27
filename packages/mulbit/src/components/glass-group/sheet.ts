import { LENS_ATTRIBUTE, LENS_PROPERTY, type LensOptions, RIM_PROPERTY, thicknessOf } from "../../glass/attach.ts";
import { type Area, type Field, type Glow, pathOf, traceField, writeFieldMap } from "../../glass/field.ts";
import { withLife } from "../../glass/later.ts";
import { createDrawnLens, type Lens } from "../../glass/lens.ts";

const SVG = "http://www.w3.org/2000/svg";
/** The outline as a value for `clip-path`: for the glass, and for what is around it. */
const OUTLINE = "--mulbit-glass-group-outline";
const OUTSIDE = "--mulbit-glass-group-outside";
const THICKNESS = "--mulbit-glass-thickness";
/** Shadows reach no further than this from the glass, in px. */
const ROOM = 160;
/** Size of the squares in which the outline is looked for, in px, at rest and on the move. */
const CELL = 2;
const CELL_MOVING = 4;
/** How many texels a map has at most. The bend is smooth, the light on the rim is not. */
const TEXELS = 160_000;
const TEXELS_MOVING = 16_000;
/** Bending a whole screen costs a lot, and its rim is all that shows of it. */
const MOST = 420_000;
/** How much of the light of a touch the glass takes up. The rim filter makes what is behind it brighter by about as much. */
const TAKES = 0.3;
/** While something else changes the shadow of the glass step by step, it is read again after this many ms. */
const LOOK = 60;

export interface SheetClasses {
  sheet: string;
  shade: string;
  cast: string;
  pane: string;
  inner: string;
  rim: string;
}

function box(className: string): HTMLDivElement {
  const node = document.createElement("div");
  node.className = className;
  return node;
}

interface Shadow {
  colour: string;
  x: number;
  y: number;
  blur: number;
  spread: number;
  inset: boolean;
}

/** The parts of a computed `box-shadow` that can be seen. */
function shadowsOf(value: string): Shadow[] {
  return value
    .split(/,(?![^(]*\))/)
    .map((part) => /^(.*?)\s*(-?[\d.]+)px (-?[\d.]+)px (-?[\d.]+)px (-?[\d.]+)px( inset)?$/.exec(part.trim()))
    .filter((match) => match !== null)
    .map(([, colour, x, y, blur, spread, inset]) => ({ colour: colour!, x: Number(x), y: Number(y), blur: Number(blur), spread: Number(spread), inset: !!inset }))
    .filter(({ colour, blur, spread }) => (blur > 0 || spread > 0) && !/^transparent$|^rgba.*, 0\)$|\/ 0\)$/.test(colour));
}

/** What a sheet has to know to follow what lies behind it. */
export interface Ground {
  host: HTMLElement;
  flip: boolean;
  /** The shorter side of the largest drop. */
  size: () => number;
}

/**
 * One pane of glass with the outline of a field. The lens leaves nothing outside of that, or else a `clip-path`
 * cuts it off, and what is painted along the edges of a box does not follow the outline. So the shadows of the glass
 * recipe are read from the pane and painted again along the outline, inside and outside of it.
 */
export class Sheet {
  readonly node: HTMLDivElement;
  readonly pane: HTMLDivElement;
  readonly shade: HTMLDivElement;
  private readonly inner: HTMLDivElement;
  /** The line of the rim, and those that come from shadows without a blur. */
  private readonly lines: SVGPathElement[] = [];
  private readonly classes: SheetClasses;
  private readonly undo: Array<() => void> = [];
  private lens: Lens | null = null;
  private path = "";
  private written = "";
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(holder: HTMLElement, classes: SheetClasses, ground?: Ground) {
    this.classes = classes;
    this.node = box(classes.sheet);
    this.shade = box(classes.shade);
    this.pane = box(classes.pane);
    this.inner = box(classes.inner);
    const rim = box(classes.rim);
    const svg = document.createElementNS(SVG, "svg");
    this.lines.push(svg.appendChild(document.createElementNS(SVG, "path")));
    rim.append(svg);
    this.pane.append(this.inner, rim);
    this.node.append(this.shade, this.pane);
    holder.append(this.node);
    this.pane.addEventListener("transitionend", this.restyled);
    this.undo.push(
      () => this.pane.removeEventListener("transitionend", this.restyled),
      withLife(({ attachAdaptation, watchWindow }, seen) => {
        const ends = [watchWindow(this.pane), ground && attachAdaptation(this.pane, { ...ground, seen })];
        return () => ends.forEach((end) => end?.());
      }),
    );
    this.readShadows();
  }

  /** Whatever changes the shadow of the pane, a theme or what lies behind it, is noticed by the transition it starts. */
  private readonly restyled = (event: TransitionEvent) => {
    if (event.target === this.pane && event.propertyName === "box-shadow") this.readShadows();
  };

  /** Whether there is a lens on it. */
  get bends(): boolean {
    return this.lens !== null;
  }

  readShadows(): void {
    clearTimeout(this.timer);
    if (this.pane.getAnimations?.().some((each) => each.playState === "running")) this.timer = setTimeout(() => this.readShadows(), LOOK);
    const { boxShadow } = getComputedStyle(this.pane);
    if (boxShadow === this.written) return;
    this.written = boxShadow;
    this.lines.splice(1);
    this.shade.replaceChildren();
    this.inner.replaceChildren();
    // The first of them lies on top.
    for (const { colour, x, y, blur, spread, inset } of shadowsOf(boxShadow).reverse()) {
      const parent = inset ? this.inner : this.shade;
      if (blur === 0) {
        const svg = document.createElementNS(SVG, "svg");
        svg.setAttribute("class", this.classes.cast);
        const line = document.createElementNS(SVG, "path");
        line.setAttribute("d", this.path);
        line.style.cssText = `fill:none;stroke:${colour};stroke-width:${spread * 2}px`;
        svg.append(line);
        this.lines.push(line);
        parent.append(svg);
        continue;
      }
      const cast = box(this.classes.cast);
      cast.style.cssText = `filter:blur(${blur / 2}px);transform:translate(${x}px,${y}px)`;
      const shape = box(this.classes.cast);
      shape.style.backgroundColor = colour;
      if (inset) {
        shape.setAttribute("data-outside", "");
        shape.style.boxShadow = `0 0 0 48px ${colour}`;
      }
      cast.append(shape);
      parent.append(cast);
    }
  }

  /** Draws the field. `lens` is null where the glass is to be frosted, and `side` is the shorter side of the largest drop. */
  draw(field: Field, area: Area, moving: boolean, lens: LensOptions | null, side: number, touch?: Glow): void {
    const { x, y, width, height } = area;
    const { style } = this.node;
    const outline = traceField(field, area, moving ? CELL_MOVING : CELL);
    // An empty path would be no clip at all.
    const path = pathOf(outline) || "M0 0Z";
    this.path = path;
    for (const [name, value] of Object.entries({ left: x, top: y, width, height })) style.setProperty(name, `${value}px`);
    style.setProperty(OUTLINE, `path("${path}")`);
    style.setProperty(OUTSIDE, `path(evenodd,"M${-ROOM} ${-ROOM}H${width + ROOM}V${height + ROOM}H${-ROOM}Z${path}")`);
    for (const line of this.lines) line.setAttribute("d", path);
    this.pane.style.setProperty(THICKNESS, thicknessOf(side, side).toFixed(2));
    this.bend(field, area, moving, lens, touch);
    // Without a lens the glass has other shadows.
    if (!moving) this.readShadows();
  }

  private bend(field: Field, area: Area, moving: boolean, options: LensOptions | null, touch?: Glow): void {
    const { width, height } = area;
    const size = width * height;
    const last = this.lens;
    this.lens = null;
    if (options && size <= MOST) {
      const share = moving ? Math.min(1, Math.sqrt(TEXELS_MOVING / size)) : Math.min(2, Math.sqrt(TEXELS / size));
      const { bend = 2.55, dispersion = 0, light = 1 } = options;
      const glow = touch && touch.level > 0 ? { ...touch, level: (touch.level * TAKES) / light } : undefined;
      this.lens = createDrawnLens(
        { width, height, bend: bend * field.bezel, dispersion, light, outline: this.path },
        share,
        (pixels, columns, rows) => writeFieldMap(pixels, columns, rows, area, field, glow),
        this.node.getRootNode() as Document | ShadowRoot,
      );
    }
    const { style } = this.pane;
    if (this.lens) {
      style.setProperty(LENS_PROPERTY, this.lens.filter);
      style.setProperty(RIM_PROPERTY, this.lens.rim);
    } else if (last) {
      style.removeProperty(LENS_PROPERTY);
      style.removeProperty(RIM_PROPERTY);
    }
    this.pane.toggleAttribute(LENS_ATTRIBUTE, this.lens !== null);
    last?.release();
  }

  remove(): void {
    clearTimeout(this.timer);
    this.undo.forEach((each) => each());
    this.lens?.release();
    this.lens = null;
    this.node.remove();
  }
}
