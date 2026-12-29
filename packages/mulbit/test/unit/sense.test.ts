import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { blendCells, cellAt, copyOf, copyOfCanvas, gradientAt, isLeftBy, measure, shadeOf, split } from "../../src/glass/paint.ts";
import { forgetShown, forgetSurfaces, senseGround, startLook, stirUp, turnedSince } from "../../src/glass/sense.ts";

const box = (left: number, top: number, width: number, height: number) =>
  ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top }) as DOMRect;

/** What is painted, from the back to the front. jsdom has no layout, so every element is given its box. */
const boxes = new Map<Element, DOMRect>();
function put(parent: Element, css: string, at: DOMRect, more: Record<string, string> = {}, tag = "div"): HTMLElement {
  const node = document.createElement(tag);
  node.style.cssText = css;
  for (const key in more) node.setAttribute(key, more[key]!);
  parent.append(node);
  boxes.set(node, at);
  return node;
}
const ground = (node: Element, own?: Element) => {
  forgetSurfaces();
  startLook();
  return senseGround(node, own);
};

/** What is read of any picture. The canvases it is read with are made once and kept, and so is this. */
let pixels: ArrayLike<number> = [];
const brush = { clearRect() {}, drawImage() {}, getImageData: () => ({ data: pixels }) };

beforeEach(() => {
  pixels = new Uint8ClampedArray(24 * 24 * 4);
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(brush as unknown as null);
  document.body.replaceChildren();
  document.body.removeAttribute("style");
  boxes.clear();
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    return boxes.get(this) ?? box(0, 0, innerWidth, innerHeight);
  });
  Range.prototype.getClientRects = function (this: Range) {
    return [boxes.get(this.startContainer.parentElement!)!] as unknown as DOMRectList;
  };
  document.elementsFromPoint = (x, y) => {
    const hit = [...document.querySelectorAll("body *")].reverse().filter((node) => {
      const isIn = (each: Element | null) => {
        const at = each && boxes.get(each);
        return !!at && x >= at.left && x < at.right && y >= at.top && y < at.bottom;
      };
      const scroller = node.closest("[style*='overflow']");
      return isIn(node) && (!scroller || isIn(scroller)) && !node.closest("[style*='pointer-events: none'],[style*='visibility: hidden'],[style*='clip-path: inset(0 100%'],[inert]");
    });
    return [...hit, ...(boxes.has(document.body) && !(y < boxes.get(document.body)!.bottom) ? [] : [document.body]), document.documentElement];
  };
});
afterEach(() => {
  vi.restoreAllMocks();
  delete (document as Partial<Document>).elementsFromPoint;
});

describe("what CSS paints", () => {
  it("reads colours", () => {
    expect(shadeOf("rgb(255, 255, 255)")![0]).toBeCloseTo(1);
    expect(shadeOf("rgba(0, 0, 0, 0.25)")).toEqual([0, 0.25, 0]);
    expect(shadeOf("transparent")![1]).toBe(0);
    expect(shadeOf("rgb(0, 255, 0)")![0]).toBeGreaterThan(shadeOf("rgb(0, 0, 255)")![0]);
  });

  it("splits lists and adds up lengths", () => {
    expect(split("rgb(1, 2, 3) 0%, red calc(1px + 2px)")).toEqual(["rgb(1, 2, 3) 0%", "red calc(1px + 2px)"]);
    expect(measure("calc(100% - 12px)", 200)).toBe(188);
    expect(measure("-8px", 200)).toBe(-8);
  });

  const at = (css: string, x: number, y: number, width = 200, height = 100) => gradientAt(css, x, y, width, height)![0];
  it("follows a line of colours", () => {
    const down = "linear-gradient(rgb(0, 0, 0), rgb(255, 255, 255))";
    expect(at(down, 50, 0)).toBeCloseTo(0);
    expect(at(down, 50, 50)).toBeCloseTo(0.5);
    expect(at(down, 50, 100)).toBeCloseTo(1);
    expect(at("linear-gradient(to left, rgb(0, 0, 0), rgb(255, 255, 255))", 20, 50)).toBeCloseTo(0.9);
    expect(at("linear-gradient(90deg in oklab, rgb(0, 0, 0) 50px, rgb(255, 255, 255) 150px)", 100, 0)).toBeCloseTo(0.5);
    // The middle of a corner to corner gradient goes through the other two corners.
    expect(at("linear-gradient(to top right, rgb(0, 0, 0), rgb(255, 255, 255))", 0, 0)).toBeCloseTo(0.5);
    expect(at("repeating-linear-gradient(90deg, rgb(0, 0, 0) 0px, rgb(255, 255, 255) 20px)", 50, 0)).toBeCloseTo(0.5);
  });

  it("follows rings and turns", () => {
    expect(at("radial-gradient(circle at 0% 0%, rgb(0, 0, 0), rgb(255, 255, 255) 100px)", 50, 0)).toBeCloseTo(0.5);
    expect(at("radial-gradient(closest-side, rgb(0, 0, 0), rgb(255, 255, 255))", 150, 50)).toBeCloseTo(0.5);
    expect(at("conic-gradient(rgb(0, 0, 0), rgb(255, 255, 255))", 200, 50)).toBeCloseTo(0.25);
  });

  it("does not guess at what it does not know", () => {
    expect(gradientAt("paint(checks)", 0, 0, 10, 10)).toBeUndefined();
  });

  it("knows what a clip-path leaves", () => {
    const left = (clip: string, x: number, y: number) => isLeftBy(clip, x, y, 200, 100);
    expect([left("inset(0px)", 100, 50), left("inset(0px 0px 100%)", 100, 1), left("inset(10px 50% 0px 0px round 8px)", 90, 20), left("inset(10px 50% 0px 0px round 8px)", 110, 20)]).toEqual([true, false, true, false]);
    expect([left("circle(0% at 100% 0px)", 199, 1), left("circle(40px at 50px 50%)", 80, 60), left("circle(40px at 50px 50%)", 95, 60), left("circle()", 100, 5), left("circle()", 45, 50)]).toEqual([false, true, false, true, false]);
    expect([left("ellipse(25% 50% at 50% 50%)", 145, 50), left("ellipse(25% 50% at 50% 50%)", 155, 50)]).toEqual([true, false]);
    expect([left("polygon(0% 0%, 100% 0px, 0px 100%)", 50, 50), left("polygon(0% 0%, 100% 0px, 0px 100%)", 150, 50), left("polygon(0px 0px, 0px 0px, 0px 0px)", 0, 0)]).toEqual([true, false, false]);
    expect(left('path("M 0 0 L 9 9")', 100, 50)).toBe(true);
  });

  it("keeps the brightness of a picture and how much of a colour it has, cell by cell", () => {
    pixels = [255, 255, 255, 255, 0, 0, 0, 255, 255, 0, 0, 255];
    const copy = copyOf(document.createElement("img"), 48, 24)!;
    expect(copy).toMatchObject({ columns: 24, rows: 12 });
    expect(cellAt(copy, 0, 0)).toEqual([1, 1, 0]);
    expect(cellAt(copy, 1.5 / 24, 0)).toEqual([0, 1, 0]);
    expect(cellAt(copy, 2.5 / 24, 0)[2]).toBe(1);
    // Half way between white and black it is the one or the other, but for words, over which one cell of a wide picture may reach.
    expect([0.99, 1.01].map((x) => cellAt(copy, x / 24, 0)[0])).toEqual([1, 0]);
    blendCells(true);
    expect(cellAt(copy, 1 / 24, 0)[0]).toBeCloseTo(0.5);
    blendCells(false);
  });
});

describe("a canvas", () => {
  /** What is read of it, and what it says when it is asked for the 2d context. */
  const canvas = (context: unknown) => {
    const node = document.createElement("canvas");
    [node.width, node.height] = [24, 24];
    const asked = vi.fn(() => context);
    node.getContext = asked as never;
    return { node, asked };
  };
  let pixel = [0, 0, 0, 0];
  const at = (node: HTMLCanvasElement) => {
    pixels = Uint8ClampedArray.from({ length: 24 * 24 * 4 }, (_, i) => pixel[i % 4]!);
    const copy = copyOfCanvas(node);
    return copy && cellAt(copy, 0.5, 0.5);
  };

  it("of the graphics card is what was read last while it is empty, and not black", () => {
    const { node } = canvas(null);
    pixel = [0, 0, 0, 255];
    expect(at(node)).toBeNull();
    pixel = [255, 255, 255, 255];
    expect(at(node)).toEqual([1, 1, 0]);
    for (pixel of [[0, 0, 0, 255], [0, 0, 0, 0]]) expect(at(node)).toEqual([1, 1, 0]);
  });

  it("in two dimensions is what it is, also black or wiped, and one nobody has drawn on is not asked", () => {
    const { node, asked } = canvas({});
    pixel = [0, 0, 0, 0];
    expect(at(node)).toBeNull();
    expect(asked).not.toHaveBeenCalled();
    pixel = [0, 0, 0, 255];
    expect(at(node)).toEqual([0, 1, 0]);
    pixel = [0, 0, 0, 0];
    expect(at(node)).toEqual([0, 0, 0]);
  });
});

const PANE = box(100, 100, 60, 40);
describe("senseGround", () => {
  it("sees the nearest colour that covers the rest", () => {
    put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    put(document.body, "background-color: rgb(0, 0, 0)", box(0, 0, 500, 300));
    const pane = put(document.body, "", PANE, { class: "mulbit-glass" });
    expect(ground(pane)).toMatchObject({ brightness: 0, sure: 1, text: 0, even: true });
  });

  it("looks through what is translucent, in it and around it", () => {
    put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const faded = put(document.body, "opacity: 0.5", box(0, 0, 500, 500));
    put(faded, "background-color: rgba(0, 0, 0, 0.5)", box(0, 0, 500, 500));
    const pane = put(document.body, "", PANE);
    expect(ground(pane)!.brightness).toBeCloseTo(0.75);
  });

  it("takes what has an opacity for one thing, however much lies in it", () => {
    const dark = "pointer-events: none; position: absolute; background-color: rgb(0, 0, 0)";
    const at = box(0, 0, 500, 500);
    for (const passed of ["", "pointer-events: none; "]) {
      const hero = put(document.body, "background-color: rgb(255, 255, 255)", at);
      const layer = put(hero, `${passed}position: absolute; opacity: 0.4`, at);
      const pane = put(document.body, "", PANE);
      for (let i = 0; i < 4; i++) {
        put(layer, dark, at);
        expect(ground(pane)!.brightness, `${i + 1} in it`).toBeCloseTo(0.6);
      }
      // One in it that fades as well, over what does not.
      layer.replaceChildren();
      put(layer, "position: absolute; background-color: rgb(255, 255, 255)", at);
      const inner = put(layer, "position: absolute; opacity: 0.5", at);
      for (let i = 0; i < 2; i++) put(inner, dark, at);
      expect(ground(pane)!.brightness).toBeCloseTo(0.8);
      // What lies beneath it is still looked for, however much of it is covered.
      layer.replaceChildren();
      put(layer, dark, at);
      put(hero, dark, at);
      hero.prepend(hero.lastElementChild!);
      expect(ground(pane)!.brightness).toBeCloseTo(0);
      // A background goes with it, and so does what cannot be read.
      layer.replaceChildren();
      hero.firstElementChild!.remove();
      layer.style.backgroundColor = "rgb(0, 0, 0)";
      layer.style.backgroundImage = "linear-gradient(rgb(0, 0, 0), rgb(0, 0, 0))";
      expect(ground(pane)!.brightness).toBeCloseTo(0.6);
      put(layer, "position: absolute", at, {}, "iframe");
      expect(ground(pane)!.sure).toBeCloseTo(0.6);
      document.body.replaceChildren();
    }
  });

  it("sees nothing past what it fades along with", () => {
    const at = box(0, 0, 500, 500);
    put(document.body, "background-color: rgb(255, 255, 255)", at);
    const page = put(document.body, "position: absolute; opacity: 0.5", at);
    put(page, "position: absolute; background-color: rgb(0, 0, 0)", at);
    const layer = put(page, "position: absolute; opacity: 0.5", at);
    const pane = put(layer, "position: absolute", PANE, { class: "mulbit-glass" });
    expect(ground(pane)!.brightness).toBeCloseTo(0);
    // One beside them fades by itself, and lets the dark through.
    const other = put(page, "position: absolute; opacity: 0.4", at);
    page.insertBefore(other, layer);
    put(other, "position: absolute; background-color: rgb(255, 255, 255)", at);
    expect(ground(pane)!.brightness).toBeCloseTo(0.4);
    // From outside all of it is half of what is seen.
    expect(ground(put(document.body, "position: absolute", PANE))!.brightness).toBeCloseTo(0.5 + 0.5 * 0.4);
  });

  it("falls down to the page", () => {
    document.body.style.backgroundColor = "rgb(0, 0, 0)";
    const pane = put(document.body, "", PANE);
    expect(ground(pane)!.brightness).toBe(0);
    document.body.style.backgroundColor = "";
    expect(ground(pane)!.brightness).toBeCloseTo(1);
  });

  it("knows a page with a colour from a white or a grey one", () => {
    const vivid = (css: string) => {
      const page = put(document.body, css, box(0, 0, 500, 500));
      const pane = put(document.body, "", PANE);
      const { vivid } = ground(pane)!;
      page.remove();
      pane.remove();
      return vivid;
    };
    expect(vivid("background-color: rgb(255, 255, 255)")).toBe(0);
    expect(vivid("background-color: rgb(120, 120, 120)")).toBe(0);
    expect(vivid("background-color: rgb(181, 232, 238)")).toBeCloseTo(0.22);
    expect(vivid("background-image: linear-gradient(rgb(255, 255, 255), rgb(255, 155, 255))")).toBeCloseTo(0.1, 1);
  });

  it("leaves out what is in it, other glass and what lies over it", () => {
    put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const glass = put(document.body, "background-color: rgb(0, 0, 0)", box(0, 0, 500, 500), { class: "mulbit-glass" });
    put(glass, "background-color: rgb(0, 0, 0)", box(0, 0, 500, 500));
    const pane = put(document.body, "", PANE);
    put(pane, "background-color: rgb(0, 0, 0)", PANE);
    put(document.body, "background-color: rgb(0, 0, 0)", box(0, 0, 500, 500));
    expect(ground(pane)!.brightness).toBeCloseTo(1);
  });

  it("averages what it lies over", () => {
    put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 120));
    put(document.body, "background-color: rgb(0, 0, 0)", box(0, 120, 500, 300));
    const pane = put(document.body, "", PANE);
    expect(ground(pane)!.brightness).toBeCloseTo(0.5);
    expect(ground(pane)!.even).toBe(false);
  });

  it("counts text by how much of it is under the pane", () => {
    const words = put(document.body, "color: rgb(0, 0, 0)", box(0, 0, 500, 120));
    words.textContent = "물가를 따라 걷다 보면";
    const pane = put(document.body, "", PANE);
    const seen = ground(pane)!;
    expect(seen.text).toBeCloseTo(0.5);
    // It is the ground that counts, not the letters on it.
    expect(seen).toMatchObject({ even: true, least: 1, most: 1 });
    expect(seen.brightness).toBeCloseTo(1);
  });

  it("makes less of small letters and pale ones", () => {
    const under = (css: string) => {
      const words = put(document.body, css, box(0, 0, 500, 120));
      words.textContent = "물가를 따라 걷다 보면";
      const pane = put(document.body, "", PANE);
      const { text } = ground(pane)!;
      words.remove();
      pane.remove();
      return text;
    };
    const body = under("color: rgb(0, 0, 0); font-size: 17px");
    expect(under("color: rgb(0, 0, 0); font-size: 34px")).toBeCloseTo(body);
    expect(under("color: rgb(0, 0, 0); font-size: 12px")).toBeLessThan(body * 0.75);
    expect(under("color: rgb(140, 140, 140); font-size: 17px")).toBeLessThan(body * 0.6);
  });

  it("does not claim to know a picture from another site, a frame or a canvas it cannot read", () => {
    const pane = put(document.body, "", PANE);
    const image = put(document.body, "", box(0, 0, 500, 500), { src: "https://pictures.example/sea.jpg" }, "img");
    document.body.append(pane);
    expect(ground(pane)).toMatchObject({ sure: 0, pending: false });
    image.remove();
    const frame = put(document.body, "", box(0, 0, 500, 500), {}, "iframe");
    document.body.append(pane);
    expect(ground(pane)!.sure).toBe(0);
    frame.replaceWith(put(document.body, "", box(0, 0, 500, 500), {}, "canvas"));
    document.body.append(pane);
    expect(ground(pane)).toMatchObject({ sure: 0, moving: true });
  });

  it("believes what the page says about it", () => {
    const hero = put(document.body, "", box(0, 0, 500, 500), { "data-mulbit-ground": "dark" });
    put(hero, "", box(0, 0, 500, 500), { src: "https://pictures.example/night.jpg" }, "img");
    const pane = put(document.body, "", PANE);
    expect(ground(pane)).toMatchObject({ brightness: 0, sure: 1 });
  });

  it("believes how bright the page says it is, and takes its colour from its background", () => {
    const pane = put(document.body, "", PANE);
    const water = put(document.body, "background-color: rgb(181, 232, 238)", box(0, 0, 500, 500), { "data-mulbit-ground": "light" });
    document.body.append(pane);
    expect(ground(pane)).toMatchObject({ brightness: 1, sure: 1, least: 1, most: 1 });
    expect(ground(pane)!.vivid).toBeCloseTo(0.22);
    // What it draws on that is not read, for that takes long, and has the colour of what it lies on.
    const read = vi.spyOn(HTMLCanvasElement.prototype, "getContext");
    const canvas = put(water, "", box(0, 0, 500, 500), {}, "canvas");
    expect(ground(pane)).toMatchObject({ brightness: 1, sure: 1, moving: false });
    expect(ground(pane)!.vivid).toBeCloseTo(0.22);
    // Without a background it may have any, whatever the page behind it has.
    water.style.backgroundColor = "";
    expect(ground(pane)!.vivid).toBeGreaterThan(0.13);
    expect(ground(pane)).toMatchObject({ brightness: 1, sure: 1 });
    expect(read).not.toHaveBeenCalled();
    canvas.style.backgroundColor = "rgb(255, 255, 255)";
    expect(ground(pane)!.vivid).toBe(0);
    // Where there is no picture in it, it has the colour of the page.
    canvas.remove();
    expect(ground(pane)!.vivid).toBe(0);
    water.setAttribute("data-mulbit-ground", "dark");
    expect(ground(pane)).toMatchObject({ brightness: 0, sure: 1, vivid: 0 });
  });

  it("takes a picture that it cannot read to have a colour", () => {
    put(document.body, "", box(0, 0, 500, 500), { src: "https://pictures.example/sea.jpg" }, "img");
    expect(ground(put(document.body, "", PANE))!.vivid).toBeGreaterThan(0.13);
  });

  it("sees what a filter makes of a picture, of what is in it, and in which order", () => {
    const dim = put(document.body, "filter: brightness(0.5)", box(0, 0, 500, 500));
    const inner = put(dim, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const pane = put(document.body, "", PANE);
    expect(ground(pane)!.brightness).toBeCloseTo(0.5);
    inner.style.filter = "invert(0.75) brightness(2)";
    expect(ground(pane)!.brightness).toBeCloseTo(0.25);
    dim.style.filter = "invert(1)";
    expect(ground(pane)!.brightness).toBeCloseTo(0.5);
  });

  it("does not guess while the pane is out of reach", () => {
    put(document.body, "background-color: rgb(0, 0, 0)", box(0, 0, 500, 500));
    const pane = put(document.body, "", PANE);
    const veil = put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    expect(ground(pane)!.brightness).toBe(0);
    document.elementsFromPoint = () => [veil, document.documentElement];
    expect(ground(pane)).toBeUndefined();
    // Nor does it take what lies over it for its ground, when it would not be found at any time.
    pane.style.pointerEvents = "none";
    expect(ground(pane)).toBeUndefined();
  });

  it("leaves out the part of a pane that something has cut off, with what lies beside that", () => {
    put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const row = put(document.body, "overflow: auto; background-color: rgb(0, 0, 0)", box(0, 90, 130, 80));
    const pane = put(row, "", PANE);
    expect(ground(pane)).toMatchObject({ brightness: 0, sure: 1, most: 0 });
    pane.style.pointerEvents = "none";
    expect(ground(pane)).toMatchObject({ brightness: 0, sure: 1, most: 0 });
  });

  it("knows what lies behind a pane that is hidden, so that it is right from the moment it is shown", () => {
    const card = put(document.body, "background-color: rgb(0, 0, 0)", box(0, 0, 500, 500));
    for (const hides of ["visibility: hidden", "clip-path: inset(0 100% 0 0)"]) expect(ground(put(card, hides, PANE)), hides).toMatchObject({ brightness: 0, sure: 1 });
    // It is hidden with what it is in, which no hit test finds either.
    expect(ground(put(put(card, "visibility: hidden", box(90, 90, 100, 100)), "visibility: hidden", PANE))).toMatchObject({ brightness: 0, sure: 1 });
  });

  it("leaves a pane that is hidden again as it was over the shade that came with it, until the theme or the page behind it is another", () => {
    const card = put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const shade = put(card, "background-color: rgb(0, 0, 0)", box(0, 0, 500, 500));
    const pane = put(card, "", PANE);
    const show = (isShown: boolean) => {
      pane.style.visibility = isShown ? "" : "hidden";
      shade.style.display = isShown ? "" : "none";
      boxes.set(shade, isShown ? box(0, 0, 500, 500) : box(0, 0, 0, 0));
      return ground(pane)?.brightness;
    };
    // It has never been seen, so it goes by what is there.
    expect(show(false)).toBeCloseTo(1);
    expect(show(true)).toBe(0);
    expect(show(false)).toBeUndefined();
    forgetShown();
    expect(show(false)).toBeCloseTo(1);
    // A button that hangs over the page, which has been scrolled since.
    expect(show(true)).toBe(0);
    shade.remove();
    boxes.set(card, box(0, -600, 500, 500));
    put(document.body, "background-color: rgb(255, 255, 255)", box(0, -100, 500, 900));
    expect(show(false)).toBeCloseTo(1);
  });

  it("sees what has changed behind a pane while that was hidden, and leaves it as it was over a card that has another colour with it", () => {
    const card = put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const pane = put(put(card, "", PANE), "", PANE);
    const look = (isShown: boolean, light: number) => {
      // Together with what holds it.
      for (const each of [pane, pane.parentElement!]) each.style.visibility = isShown ? "" : "hidden";
      card.style.backgroundColor = `rgb(${light}, ${light}, ${light})`;
      return ground(pane)?.brightness;
    };
    expect([look(false, 255), look(true, 255)]).toEqual([expect.closeTo(1), expect.closeTo(1)]);
    // As it was, and then a song with a dark cover.
    expect([look(false, 255), look(false, 0), look(false, 0)]).toEqual([undefined, 0, undefined]);
    expect(look(false, 255)).toBeCloseTo(1);
    // Under the pointer the card is dark, and only then can the pane be seen.
    expect([look(true, 0), look(false, 255), look(true, 0), look(false, 255)]).toEqual([0, undefined, 0, undefined]);
  });

  it("tells what lies over a pane from what is behind it, also when the pointer goes through that", () => {
    put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const header = put(document.body, "position: fixed; z-index: 2; background-color: rgb(0, 0, 0)", box(0, 0, 500, 500));
    const pane = put(document.body, "pointer-events: none", PANE);
    const scrim = put(document.body, "position: fixed; background-color: rgb(0, 0, 0)", box(0, 0, 500, 500));
    document.elementsFromPoint = () => [header, scrim, document.body.firstElementChild!, document.body, document.documentElement];
    expect(ground(pane)!.brightness).toBeCloseTo(1);
    // Raised above them, it has them behind it, and glass is drawn above what comes before it.
    pane.style.cssText += "; position: relative; z-index: 3";
    expect(ground(pane)!.brightness).toBe(0);
    pane.style.cssText = "pointer-events: none; filter: blur(1px)";
    header.style.zIndex = "";
    scrim.style.cssText = "position: fixed; z-index: -1; background-color: rgb(255, 255, 255)";
    expect(ground(pane)!.brightness).toBe(0);
  });

  it("keeps a level within what it is in, wherever CSS does", () => {
    const row = put(document.body, "", box(0, 0, 500, 500));
    const track = put(row, "", box(0, 0, 500, 500));
    const slide = put(track, "", box(0, 0, 500, 500));
    const pane = put(row, "position: absolute; pointer-events: none", PANE, { class: "mulbit-glass" });
    const under = (around: string, css = "position: relative") => {
      track.style.cssText = around;
      slide.style.cssText = `${css}; z-index: 1; background-color: rgb(0, 0, 0)`;
      return ground(pane)!.brightness < 0.5;
    };
    const closed = ["will-change: transform", "will-change: left, opacity", "contain: paint", "contain: layout", "mask-image: linear-gradient(#000, #000)", "mix-blend-mode: multiply", "isolation: isolate", "position: sticky", "position: fixed", "clip-path: inset(0px)", "filter: blur(1px)", "perspective: 200px", "transform-style: preserve-3d", "view-transition-name: track", "content-visibility: auto", "position: relative; z-index: 0", "opacity: 0.9"];
    expect(closed.filter((css) => !under(css))).toEqual([]);
    const open = ["", "will-change: left", "will-change: scroll-position", "contain: size", "position: relative", "overflow: hidden", "container-type: inline-size", "display: block"];
    expect(open.filter((css) => under(css))).toEqual([]);
    // What lies in a grid or in a row has a level without a position, and nothing else has.
    expect([under("display: grid", ""), under("display: inline-flex", ""), under("", "")]).toEqual([false, false, true]);
  });

  it("does not take what lies under a card for its ground, wherever it stands", () => {
    const page = put(document.body, "", box(0, 0, 500, 500));
    put(page, "", box(0, 0, 500, 60));
    const night = put(page, "position: absolute; pointer-events: none; background-color: rgb(0, 0, 0)", box(0, 0, 500, 500));
    const card = put(page, "position: relative; background-color: rgb(255, 255, 255)", box(50, 80, 300, 200));
    const pane = put(card, "", PANE, { class: "mulbit-glass" });
    expect(ground(pane)!.brightness).toBeCloseTo(1);
    // The card is no longer placed, and drawn before what is.
    card.style.position = "";
    expect(ground(pane)!.brightness).toBe(0);
    night.style.zIndex = "-1";
    expect(ground(pane)!.brightness).toBeCloseTo(1);
  });

  it("does not see what is folded away", () => {
    const page = put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const fold = put(page, "", box(0, 90, 500, 0));
    const photo = put(fold, "pointer-events: none; background-color: rgb(0, 0, 0)", box(0, 90, 500, 200));
    const pane = put(page, "", PANE, { class: "mulbit-glass" });
    expect(ground(pane)!.brightness).toBe(0);
    for (const css of ["overflow: hidden", "overflow: clip", "contain: paint", "content-visibility: hidden", "clip-path: inset(0px 0px 100%)", "mask-image: linear-gradient(#000, #000)"]) {
      fold.style.cssText = css;
      expect([css, ground(pane)!.brightness > 0.9]).toEqual([css, true]);
    }
    // What is placed by something further up hangs out of it, and what is fixed to the screen even more so.
    fold.style.cssText = "overflow: hidden";
    for (const [position, around, isSeen] of [["absolute", "", true], ["absolute", "position: relative", false], ["absolute", "transform: scale(1)", false], ["fixed", "position: relative", true], ["fixed", "transform: scale(1)", false], ["fixed", "clip-path: circle(0% at 100% 0px)", false]] as const) {
      photo.style.position = position;
      fold.style.cssText = `overflow: hidden; ${around}`;
      expect([position, around, ground(pane)!.brightness < 0.5]).toEqual([position, around, isSeen]);
    }
    fold.remove();
    const details = put(page, "", box(0, 90, 500, 20), {}, "details") as HTMLDetailsElement;
    page.prepend(details);
    details.append(photo);
    photo.style.position = "absolute";
    expect(ground(pane)!.brightness).toBeCloseTo(1);
    details.open = true;
    boxes.set(details, box(0, 90, 500, 220));
    expect(ground(pane)!.brightness).toBe(0);
  });

  it("finds what the page has told of among however many", () => {
    const row = put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const all = Array.from({ length: 41 }, () => put(row, "", box(0, 0, 0, 0), {}, "i"));
    const pane = put(row, "", PANE, { class: "mulbit-glass" });
    const night = "position: absolute; pointer-events: none; background-color: rgb(0, 0, 0)";
    all[20]!.replaceWith(put(row, night, box(0, 0, 500, 500), { "data-mulbit-ground": "dark" }));
    expect(ground(pane)).toMatchObject({ brightness: 0, sure: 1 });
    // The same in something without a box of its own, and in one that ends before the window does.
    row.children[20]!.remove();
    const holder = put(row, "", box(0, 0, 0, 0));
    for (let i = 0; i < 80; i++) put(holder, "", box(0, 0, 0, 0), {}, "i");
    all[30]!.replaceWith(holder);
    holder.children[40]!.append(put(row, night, box(0, 0, 500, 500), { "data-mulbit-ground": "dark" }));
    expect(ground(pane)!.brightness).toBe(0);
    row.style.backgroundColor = "";
    boxes.set(row, box(0, 0, 500, 20));
    document.body.append(pane);
    expect(ground(pane)!.brightness).toBe(0);
  });

  it("finds what the pointer goes through", () => {
    const section = put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    put(section, "pointer-events: none; position: absolute; background-color: rgb(0, 0, 0)", box(0, 0, 500, 500));
    const pane = put(document.body, "", PANE);
    expect(ground(pane)!.brightness).toBe(0);
  });

  it("sees the shade that a card has over a picture which the pointer goes through, wherever that is in it", () => {
    const sheet = document.head.appendChild(document.createElement("style"));
    const shade = (more = "") => `content:"";position:absolute;width:500px;height:500px;background-color:rgb(0,0,0);${more}`;
    const card = put(document.body, "width: 500px; height: 500px", box(0, 0, 500, 500), { class: "card" });
    const layer = put(card, "position: absolute; width: 500px; height: 500px; pointer-events: none", box(0, 0, 500, 500), { class: "layer" });
    const picture = put(layer, "position: absolute; pointer-events: none; background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const pane = put(card, "position: absolute; z-index: 1", PANE);
    const under = (rule: string) => {
      sheet.textContent = rule;
      return Math.round(ground(pane)!.brightness);
    };
    for (const name of ["card", "layer"]) {
      expect(under(`.${name}::after{${shade()}}`), name).toBe(0);
      expect(under(`.${name}::before{${shade("z-index:1")}}`), name).toBe(0);
      // This one lies beneath the picture.
      expect(under(`.${name}::before{${shade()}}`), name).toBe(1);
    }
    // Laid down once: half of the light still comes through.
    expect(ground(pane)!.brightness).toBeCloseTo(1);
    sheet.textContent = `.card::after{${shade().replace("rgb(0,0,0)", "rgba(0,0,0,0.5)")}}`;
    const { brightness } = ground(pane)!;
    expect(brightness).toBeGreaterThan(0.1);
    expect(brightness).toBeLessThan(0.8);
    // And the picture above the shade, or on the same level and after it.
    picture.style.zIndex = "1";
    layer.style.position = "static";
    expect(ground(pane)!.brightness).toBeCloseTo(1);
    expect(under(`.card::before{${shade("z-index:1")}}`)).toBe(1);
    // What the page says of a picture is not said of the shade.
    picture.style.zIndex = "";
    picture.setAttribute("data-mulbit-ground", "light");
    expect(under(`.card::after{${shade()}}`)).toBe(0);
    picture.removeAttribute("data-mulbit-ground");
    // Any shade with a place lies over a picture that has none.
    picture.style.position = "static";
    expect(under(`.card::before{${shade()}}`)).toBe(0);
    // The higher one of two comes first, unless the layer keeps its own to itself.
    layer.style.position = "absolute";
    const two = `.card::after{${shade()}}.layer::before{${shade("z-index:1").replace("rgb(0,0,0)", "rgb(255,255,255)")}}`;
    expect(under(two)).toBe(1);
    layer.style.zIndex = "0";
    expect(under(two)).toBe(0);
    sheet.remove();
  });

  /** What is behind a pane while the page has a style sheet of its own. */
  const dressed = (css: string, ask: () => void) => {
    const sheet = document.head.appendChild(document.createElement("style"));
    sheet.textContent = css;
    try {
      ask();
    } finally {
      sheet.remove();
    }
  };
  const NIGHT = 'content:"";position:absolute;background-color:rgb(0,0,0)';

  it("sees a shade over a part of its element where it is, and takes no dot and no line for one", () => {
    const card = put(document.body, "position: relative; width: 500px; height: 500px", box(0, 0, 500, 500), { class: "card" });
    put(card, "pointer-events: none; background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    put(card, "", box(0, 100, 500, 400), { class: "part" });
    const [above, below] = [put(card, "position: absolute; z-index: 1", PANE), put(card, "position: absolute; z-index: 1", box(100, 400, 100, 40))];
    const both = () => [above, below].map((pane) => Math.round(ground(pane)!.brightness));
    dressed(`.card::after{${NIGHT};left:0px;top:300px;width:500px;height:200px}`, () => expect(both()).toEqual([1, 0]));
    // It scrolls along with what is in the card, and has another place once it is moved.
    card.scrollTop = 280;
    dressed(`.card::after{${NIGHT};left:0px;top:300px;width:500px;height:200px}`, () => expect(both()).toEqual([0, 1]));
    card.scrollTop = 0;
    dressed(`.card::after{${NIGHT};width:500px;height:500px;transform:matrix(1, 0, 0, 1, 0, 300)}`, () => expect(both()).toEqual([1, 0]));
    // Over where the panes are.
    for (const size of ["left:100px;top:112px;width:12px;height:12px", "left:0px;top:110px;width:500px;height:1px"]) dressed(`.card::after{${NIGHT};${size}}`, () => expect(both()).toEqual([1, 1]));
    // It is placed by what the element is in, or by the window.
    dressed(`.part::after{${NIGHT};left:0px;top:300px;width:500px;height:200px}`, () => expect(both()).toEqual([1, 0]));
    boxes.set(card, box(0, -200, 500, 700));
    dressed(`.part::after{${NIGHT};left:0px;top:300px;width:500px;height:200px}`, () => expect(both()).toEqual([0, 1]));
    dressed(`.part::after{${NIGHT};position:fixed;left:0px;top:300px;width:500px;height:200px}`, () => expect(both()).toEqual([1, 0]));
  });

  it("sees both shades of an element, and the one that a sibling has over what comes after it", () => {
    const card = put(document.body, "position: relative; width: 500px; height: 500px", box(0, 0, 500, 500), { class: "card" });
    const side = put(card, "position: absolute; width: 500px; height: 500px", box(0, 0, 500, 500), { class: "side" });
    put(card, "position: absolute; pointer-events: none; background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const panes = [PANE, box(100, 400, 100, 40)].map((at) => put(card, "position: absolute; z-index: 3", at));
    const both = () => panes.map((pane) => Math.round(ground(pane)!.brightness));
    dressed(`.card::before{${NIGHT};z-index:1;width:500px;height:250px}.card::after{${NIGHT};top:250px;width:500px;height:250px}`, () => expect(both()).toEqual([0, 0]));
    dressed(`.side::after{${NIGHT};z-index:1;width:500px;height:500px}`, () => {
      expect(both()).toEqual([0, 0]);
      side.style.zIndex = "0";
      expect(both()).toEqual([1, 1]);
    });
  });

  it("does not see a shade that has been put beneath the background of what its element is in", () => {
    const section = put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const card = put(section, "position: relative; width: 500px; height: 500px", box(0, 0, 500, 500), { class: "card" });
    const pane = put(card, "position: absolute; z-index: 1", PANE);
    dressed(`.card::before{${NIGHT};z-index:-1;width:500px;height:500px}`, () => {
      // The browser finds the card again behind the section, for its shade.
      document.elementsFromPoint = () => [pane, card, section, card, document.body, document.documentElement];
      expect(ground(pane)!.brightness).toBeCloseTo(1);
      section.style.isolation = "isolate";
      document.elementsFromPoint = () => [pane, card, card, section, document.body, document.documentElement];
      expect(ground(pane)!.brightness).toBe(0);
    });
  });

  it("sees a shade that the pointer goes through over a photo that it does not go through", () => {
    const card = put(document.body, "position: relative; width: 500px; height: 500px", box(0, 0, 500, 500), { class: "card" });
    const photo = put(card, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const pane = put(card, "position: absolute; z-index: 1", PANE);
    dressed(`.card::before{${NIGHT};pointer-events:none;width:500px;height:500px}`, () => {
      expect(ground(pane)!.brightness).toBe(0);
      // Placed as well, the photo comes after it.
      photo.style.position = "relative";
      expect(ground(pane)!.brightness).toBeCloseTo(1);
    });
  });

  it("sees the shade of what holds the pane and lets the pointer through, unless it lies over the pane", () => {
    const hero = put(document.body, "position: relative; background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const layer = put(hero, "position: absolute; width: 500px; height: 500px; pointer-events: none", box(0, 0, 500, 500), { class: "layer" });
    const pane = put(layer, "position: absolute; z-index: 1", PANE);
    document.elementsFromPoint = () => [pane, hero, document.body, document.documentElement];
    dressed(`.layer::before{${NIGHT};width:500px;height:500px}`, () => expect(ground(pane)!.brightness).toBe(0));
    dressed(`.layer::after{${NIGHT};width:500px;height:500px;z-index:2}`, () => expect(ground(pane)!.brightness).toBeCloseTo(1));
  });

  it("sees the rows of a table, of which no hit test tells, and the cell over them", () => {
    const table = put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500), {}, "table");
    const rows = put(table, "", box(0, 0, 500, 500), {}, "tbody");
    const row = put(rows, "", box(0, 80, 500, 100), {}, "tr");
    const cell = put(row, "", box(0, 80, 500, 100), {}, "td");
    const pane = put(cell, "", PANE);
    document.elementsFromPoint = () => [pane, cell, table, document.body, document.documentElement];
    expect(ground(pane)!.brightness).toBeCloseTo(1);
    for (const each of [rows, row]) {
      each.style.backgroundColor = "rgb(0, 0, 0)";
      expect(ground(pane)!.brightness).toBe(0);
      each.style.backgroundColor = "";
    }
    row.style.backgroundColor = "rgb(0, 0, 0)";
    cell.style.backgroundColor = "rgb(255, 255, 255)";
    expect(ground(pane)!.brightness).toBeCloseTo(1);
  });

  it("does not count a shade that lies over the pane itself, however it finds out", () => {
    const sheet = document.head.appendChild(document.createElement("style"));
    sheet.textContent = '.card::after{content:"";position:absolute;width:500px;height:500px;background-color:rgb(255,255,255)}';
    const card = put(document.body, "width: 500px; height: 500px", box(0, 0, 500, 500), { class: "card" });
    put(card, "position: absolute; pointer-events: none; background-color: rgb(0, 0, 0)", box(0, 0, 500, 500));
    const pane = put(card, "", PANE);
    // The browser finds the card twice: in front of the pane, for its shade, and behind it.
    document.elementsFromPoint = () => [card, pane, card, document.body, document.documentElement];
    expect(ground(pane)!.brightness).toBe(0);
    forgetSurfaces();
    startLook();
    expect(senseGround(pane, pane, false, true)!.brightness).toBe(0);
    sheet.remove();
  });

  it("sees a shade that lies over a picture, and what a bar itself lays under the pane", () => {
    put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const bar = put(document.body, "pointer-events: none; position: fixed", box(0, 90, 500, 80));
    put(bar, "pointer-events: none; z-index: -1; background-color: rgba(0, 0, 0, 0.6)", box(0, 90, 500, 80));
    const pane = put(bar, "", PANE);
    put(bar, "pointer-events: none; position: absolute; background-color: rgb(0, 0, 0)", box(0, 90, 500, 80));
    expect(ground(pane)!.brightness).toBeCloseTo(0.4);
  });

  it("finds what the pointer goes through in an element without a box, and in a page that is shorter than the window", () => {
    const ghost = "pointer-events: none; position: absolute; background-color: rgb(0, 0, 0)";
    const card = put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const picture = put(card, "", box(0, 0, 0, 0), {}, "picture");
    const photo = put(picture, ghost, box(0, 0, 500, 500));
    const pane = put(document.body, "", PANE);
    expect(ground(pane)!.brightness).toBe(0);
    card.remove();
    boxes.set(document.body, box(0, 0, 500, 20));
    const app = put(put(document.body, "", box(0, 0, 500, 20)), "", box(0, 0, 500, 20));
    app.append(photo);
    photo.style.zIndex = "-1";
    expect(ground(pane)!.brightness).toBe(0);
    // Farther down it is what the pane is in that has it.
    const deep = [0, 1, 2].reduce((around) => put(around, "", box(0, 0, 500, 20)), app);
    deep.append(photo, pane);
    expect(ground(pane)!.brightness).toBe(0);
    // An ornament that its section cuts off is not there, and neither is a drawer that is closed.
    deep.style.cssText = "position: relative; overflow: hidden";
    document.body.append(pane);
    app.append(put(document.body, "pointer-events: none", box(0, 0, 500, 500), { inert: "" }));
    app.lastElementChild!.textContent = "메뉴";
    expect(ground(pane)).toMatchObject({ brightness: 1, sure: 1 });
    photo.style.position = "fixed";
    expect(ground(pane)!.brightness).toBe(0);
  });

  it("sees two of them in the order they are drawn in, also at the ends of a long list", () => {
    const card = put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    put(card, "pointer-events: none; position: absolute; background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    put(card, "pointer-events: none; position: absolute; background-color: rgba(0, 0, 0, 0.8)", box(0, 0, 500, 500));
    const pane = put(card, "", PANE);
    expect(ground(pane)!.brightness).toBeCloseTo(0.2);
    for (let i = 0; i < 60; i++) put(card, "", box(0, 0, 10, 10));
    expect(ground(pane)!.brightness).toBeCloseTo(0.2);
  });

  it("leaves out a gleam that lies over the pane, and not one the pane is raised above", () => {
    put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const pane = put(document.body, "position: relative", PANE);
    put(document.body, "pointer-events: none; position: absolute; background-color: rgb(0, 0, 0)", box(0, 0, 500, 500));
    expect(ground(pane)!.brightness).toBeCloseTo(1);
    pane.style.zIndex = "1";
    expect(ground(pane)!.brightness).toBe(0);
  });

  it("believes what the page says about something that is inert, and does not know the rest of it", () => {
    const main = put(document.body, "background-color: rgb(0, 0, 0)", box(0, 0, 500, 500), { inert: "" });
    main.textContent = "본문";
    const pane = put(document.body, "", PANE);
    expect(ground(pane)!.sure).toBe(0);
    main.setAttribute("data-mulbit-ground", "dark");
    expect(ground(pane)).toMatchObject({ brightness: 0, sure: 1 });
  });

  it("asks the reader's system about a page that knows light and dark", () => {
    const pane = put(document.body, "", PANE);
    const system = vi.spyOn(window, "matchMedia");
    const under = (scheme: string, dark: boolean) => {
      document.documentElement.style.setProperty("color-scheme", scheme);
      system.mockReturnValue({ matches: dark } as MediaQueryList);
      return ground(pane)!.brightness;
    };
    expect([under("light dark", false), under("light dark", true), under("dark", false), under("light", true)].map((light) => light > 0.5)).toEqual([true, false, false, true]);
    document.documentElement.style.removeProperty("color-scheme");
  });

  it("sees that the page has another colour of its own once something on <html> has changed", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: false } as MediaQueryList);
    const pane = put(document.body, "", PANE);
    document.documentElement.style.setProperty("color-scheme", "light");
    expect(ground(pane)!.brightness).toBe(1);
    document.documentElement.style.setProperty("color-scheme", "dark");
    startLook();
    expect(stirUp(new Set([document.documentElement]))?.(pane, pane)).toBe(true);
    expect(senseGround(pane)!.brightness).toBeLessThan(0.1);
    document.documentElement.style.removeProperty("color-scheme");
  });

  it("sees nothing where it is off the screen or has no size", () => {
    expect(ground(put(document.body, "", box(0, -80, 60, 40)))).toBeNull();
    expect(ground(put(document.body, "", box(0, 0, 0, 0)))).toBeNull();
  });
});

describe("a pane in a box that scrolls", () => {
  it("is not asked for while it is cut off, and is known from the first strip of it", () => {
    put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const row = put(document.body, "overflow: auto; background-color: rgb(0, 0, 0)", box(0, 90, 100, 80));
    const pane = put(row, "", PANE);
    const asked = vi.spyOn(document, "elementsFromPoint");
    expect(ground(pane)).toBeNull();
    expect(asked).not.toHaveBeenCalled();
    boxes.set(pane, box(94, 100, 60, 40));
    expect(ground(pane)).toMatchObject({ brightness: 0, sure: 1 });
    // What is placed by something further up hangs out of it.
    boxes.set(pane, PANE);
    pane.style.position = "absolute";
    ground(pane);
    expect(asked.mock.calls.length).toBeGreaterThan(1);
  });
});

describe("a film", () => {
  it("is one only while it plays", () => {
    const pane = (parent: Element) => put(parent, "", PANE);
    const play = (parent: Element, paused: boolean) => {
      const node = put(parent, "", box(0, 0, 500, 500), {}, "video");
      vi.spyOn(node as HTMLVideoElement, "paused", "get").mockReturnValue(paused);
      return node;
    };
    const film = play(document.body, true);
    expect(ground(pane(document.body))!.moving).toBe(false);
    film.replaceWith(play(document.body, false));
    expect(ground(pane(document.body))!.moving).toBe(true);
  });
});

describe("a change in one element", () => {
  /** Whether it has to do with a pane that has been looked at before. */
  const concerns = (pane: Element, root: Element) => {
    startLook();
    return stirUp(new Set([root]))?.(pane, pane);
  };

  it("has to do with the panes it lies behind, has lain behind or holds", () => {
    const page = put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const card = put(page, "", box(90, 90, 100, 100));
    const behind = put(card, "background-color: rgb(255, 255, 255)", box(90, 90, 100, 100));
    const bar = put(page, "", box(0, 0, 10, 10));
    const pane = put(bar, "", PANE, { class: "mulbit-glass" });
    const word = put(pane, "", PANE);
    const far = put(page, "", box(300, 300, 20, 20));
    const hangs = put(far, "", box(300, 300, 20, 20));
    ground(pane);
    expect(concerns(pane, far)).toBe(false);
    expect(concerns(pane, word)).toBe(false);
    for (const root of [page, card, behind, bar, pane]) expect(concerns(pane, root)).toBe(true);
    boxes.set(hangs, box(110, 110, 20, 20));
    expect(concerns(pane, far)).toBe(true);
    // It lies there no longer, and did when the pane was looked at.
    boxes.set(behind, box(400, 400, 20, 20));
    boxes.set(card, box(400, 400, 20, 20));
    boxes.set(hangs, box(300, 300, 20, 20));
    expect(concerns(pane, card)).toBe(true);
  });

  it("is asked for other colours and another place alone, without looking for what lies there", () => {
    const [page, far] = [put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500)), put(document.body, "", box(300, 300, 20, 20))];
    const card = put(page, "", box(90, 90, 100, 100));
    const pane = put(page, "", PANE, { class: "mulbit-glass" });
    const asked = vi.spyOn(document, "elementsFromPoint");
    const turned = () => {
      startLook();
      return turnedSince()(pane);
    };
    ground(pane);
    asked.mockClear();
    far.style.backgroundColor = "rgb(0, 0, 0)";
    expect(turned()).toBe(false);
    card.style.backgroundColor = "rgb(0, 0, 0)";
    expect(turned()).toBe(true);
    expect(asked).not.toHaveBeenCalled();
    // What was known of it is forgotten, and it is not said twice.
    expect(senseGround(pane)!.brightness).toBe(0);
    expect(turned()).toBe(false);
    boxes.set(card, box(90, 300, 100, 100));
    expect(turned()).toBe(true);
    expect(senseGround(pane)!.brightness).toBeGreaterThan(0.9);
  });

  it("is asked for the shade of a card and, if that is wanted, for what is new at one place", () => {
    const sheet = document.head.appendChild(document.createElement("style"));
    const page = put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const card = put(page, "position: relative; width: 100px; height: 100px", box(90, 90, 100, 100), { class: "card" });
    const veil = put(page, "display: none; background-color: rgb(0, 0, 0)", box(0, 0, 0, 0));
    const pane = put(page, "", PANE, { class: "mulbit-glass" });
    const turned = (asks = false) => {
      startLook();
      return turnedSince(asks)(pane);
    };
    ground(pane);
    expect([turned(), turned(true)]).toEqual([false, false]);
    sheet.textContent = '.card::after{content:"";position:absolute;width:100px;height:100px;background-color:rgb(0,0,0)}';
    expect(turned()).toBe(true);
    sheet.textContent = "";
    ground(pane);
    veil.style.display = "block";
    boxes.set(veil, box(90, 90, 100, 100));
    expect([turned(), turned(true)]).toEqual([false, true]);
    // Only some of them are asked, such as those on the card that the pointer is on.
    startLook();
    expect([turnedSince((own) => own !== pane)(pane), turnedSince((own) => own === pane)(pane)]).toEqual([false, true]);
    // The pointer goes through it, and there is nothing else that tells of it.
    veil.style.cssText = "pointer-events: none; display: none; background-color: rgb(0, 0, 0)";
    expect(ground(pane)!.brightness).toBeCloseTo(1);
    veil.style.display = "block";
    expect(turned(true)).toBe(true);
    sheet.textContent = '.card::after{content:"";position:absolute;width:100px;height:100px;background-color:rgb(0,0,0)}';
    veil.remove();
    expect(ground(pane)!.brightness).toBe(0);
    sheet.textContent = "";
    // The shade has covered all that is behind it.
    expect(turned()).toBe(true);
    expect(card).toBeInTheDocument();
    sheet.remove();
  });

  it("looks for what hangs out of a drawing that does not cut it off", () => {
    const drawing = document.body.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "svg"));
    boxes.set(drawing, box(300, 300, 20, 20));
    boxes.set(drawing.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "rect")), box(100, 100, 300, 300));
    const pane = put(document.body, "", PANE, { class: "mulbit-glass" });
    for (const overflow of ["hidden", "visible"]) {
      drawing.style.overflow = overflow;
      ground(pane);
      expect(concerns(pane, drawing)).toBe(overflow === "visible");
    }
  });

  it("is seen by the next look, though what was known a moment ago is still believed", () => {
    put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const sheet = put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const pane = put(document.body, "", PANE, { class: "mulbit-glass" });
    expect(ground(pane)!.brightness).toBeCloseTo(1);
    sheet.style.backgroundColor = "rgb(0, 0, 0)";
    expect(concerns(pane, sheet)).toBe(true);
    expect(senseGround(pane)!.brightness).toBe(0);
  });

  it("is not looked into where so much is in it that every pane is looked at sooner", () => {
    const list = put(document.body, "", box(300, 300, 20, 20));
    for (let i = 0; i < 400; i++) put(list, "", box(300, 300, 20, 20));
    const pane = put(document.body, "", PANE);
    ground(pane);
    expect(concerns(pane, list)).toBeUndefined();
  });
});

describe("looking again", () => {
  const page = () => {
    const light = put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 400, 300));
    const dark = put(document.body, "background-color: rgb(0, 0, 0)", box(0, 300, 400, 300));
    return [light, dark] as const;
  };
  const move = (nodes: Iterable<Element>, by: number) => {
    for (const node of nodes) {
      const { left, top, width, height } = boxes.get(node)!;
      boxes.set(node, box(left, top + by, width, height));
    }
  };
  /** How often the browser is asked what lies at a point. */
  const asked = () => {
    const spy = vi.spyOn(document, "elementsFromPoint");
    return () => {
      const { length } = spy.mock.calls;
      spy.mockClear();
      return length;
    };
  };
  const again = (node: Element, hasty = false) => {
    startLook();
    return senseGround(node, node, hasty)!;
  };

  it("asks at one place while all that lies behind a pane comes along with it, and at all of them once they rest", () => {
    const parts = page();
    parts[0].style.backgroundColor = "";
    const pane = put(document.body, "", box(100, 200, 100, 44), { class: "mulbit-glass" });
    const calls = asked();
    const first = ground(pane)!;
    expect(first.brightness).toBeCloseTo(1);
    expect(calls()).toBeGreaterThan(0);
    for (let i = 1; i < 4; i++) {
      move([...parts, pane], -10);
      for (const node of [document.body, document.documentElement]) boxes.set(node, box(0, -10 * i, innerWidth, innerHeight));
      document.documentElement.scrollTop = 10 * i;
      expect(again(pane, true)).toBe(first);
      expect(calls()).toBe(1);
    }
    expect(again(pane)).toEqual(first);
    expect(calls()).toBeGreaterThan(1);
    expect(again(pane)).toEqual(first);
    expect(calls()).toBe(0);
    document.documentElement.scrollTop = 0;
  });

  it("asks again when the element has become longer, though nothing else has moved", () => {
    page();
    put(document.body, "background-color: rgb(0, 0, 0)", box(200, 0, 200, 300));
    const line = put(document.body, "", box(100, 100, 40, 20));
    expect(ground(line)!.brightness).toBeCloseTo(1);
    boxes.set(line, box(100, 100, 300, 20));
    expect(again(line).brightness).toBeLessThan(0.4);
  });

  it("notices what has stayed on the screen while the pane has come there, also when the pointer goes through it", () => {
    for (const through of ["", "; pointer-events: none"]) {
      document.body.replaceChildren();
      const [light, dark] = page();
      const bar = put(light, `position: sticky; background-color: rgb(0, 0, 0)${through}`, box(0, 0, 400, 100));
      const pane = put(document.body, "", box(100, 200, 100, 44), { class: "mulbit-glass" });
      expect(ground(pane)!.brightness).toBeCloseTo(1);
      const scroll = (by: number) => {
        move([light, dark, pane], by);
        for (const node of [document.body, document.documentElement]) boxes.set(node, box(0, boxes.get(light)!.top, innerWidth, innerHeight));
      };
      scroll(-170);
      expect(boxes.get(bar)!.top).toBe(0);
      expect(again(pane, true).brightness).toBe(0);
      scroll(170);
      expect(again(pane, true).brightness).toBeCloseTo(1);
      // At rest, though nobody has looked on the way.
      scroll(-170);
      expect(again(pane).brightness).toBe(0);
      for (const node of [document.body, document.documentElement]) boxes.delete(node);
    }
  });

  it("reads the new colours of what was there while the browser tells nothing, unless it has moved", () => {
    const [light, dark] = page();
    const pane = put(document.body, "", box(100, 200, 100, 44), { class: "mulbit-glass" });
    ground(pane);
    document.elementsFromPoint = () => [document.documentElement];
    light.style.backgroundColor = "rgb(0, 0, 0)";
    forgetSurfaces();
    startLook();
    expect(senseGround(pane)).toBeUndefined();
    expect(senseGround(pane, pane, false, true)!.brightness).toBe(0);
    move([light, dark], -40);
    startLook();
    expect(senseGround(pane, pane, false, true)).toBeUndefined();
  });

  it("asks again when the page passes beneath, when something in it is scrolled, and when anything has changed", () => {
    const parts = page();
    const pane = put(document.body, "", box(100, 200, 100, 44), { class: "mulbit-glass" });
    const calls = asked();
    ground(pane);
    calls();
    again(pane);
    expect(calls()).toBe(0);
    move(parts, -150);
    expect(again(pane).brightness).toBeCloseTo(0);
    expect(calls()).toBeGreaterThan(0);
    // The scroller itself stays where it is.
    parts[1].scrollTop = 20;
    again(pane);
    expect(calls()).toBeGreaterThan(0);
    again(pane);
    expect(calls()).toBe(0);
    forgetSurfaces();
    again(pane);
    expect(calls()).toBeGreaterThan(0);
  });

  it("asks again about a background that stays behind", () => {
    document.body.style.cssText = "background-image: linear-gradient(rgb(0, 0, 0), rgb(255, 255, 255)); background-attachment: fixed";
    const pane = put(document.body, "", box(100, 200, 100, 44), { class: "mulbit-glass" });
    const calls = asked();
    ground(pane);
    calls();
    again(pane);
    expect(calls()).toBeGreaterThan(0);
  });

  it("looks at every other place by turns while the page passes beneath, and then at all of them", () => {
    const parts = page();
    const pane = put(document.body, "", box(100, 200, 100, 44), { class: "mulbit-glass" });
    const calls = asked();
    ground(pane);
    const all = calls();
    move(parts, -150);
    expect(again(pane, true).brightness).toBeCloseTo(0.5);
    expect(calls()).toBe(all / 2);
    expect(again(pane, true).brightness).toBeCloseTo(0);
    expect(calls()).toBe(all / 2);
    expect(again(pane).brightness).toBeCloseTo(0);
    expect(calls()).toBe(all);
    expect(again(pane).brightness).toBeCloseTo(0);
    expect(calls()).toBe(0);
  });
});

it("looks through a form with a field that is named as what holds its children", () => {
  const form = put(document.body, "background: rgb(0, 0, 0)", box(0, 0, 400, 200), {}, "form") as HTMLFormElement;
  const field = put(form, "", box(300, 150, 40, 20), { name: "children" }, "input");
  // So it is in browsers. jsdom may not know of it.
  if (form.children !== (field as unknown)) Object.defineProperty(form, "children", { value: field });
  const pane = put(document.body, "", box(20, 20, 60, 40), { class: "mulbit-glass" });
  expect(ground(pane)!.brightness).toBeLessThan(0.1);
});
