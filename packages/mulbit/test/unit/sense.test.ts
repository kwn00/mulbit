import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cellAt, copyOf, gradientAt, measure, shadeOf, split } from "../../src/glass/paint.ts";
import { forgetSurfaces, senseGround, startLook } from "../../src/glass/sense.ts";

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

beforeEach(() => {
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
      const at = boxes.get(node);
      return at && !node.closest("[style*='pointer-events: none']") && x >= at.left && x < at.right && y >= at.top && y < at.bottom;
    });
    return [...hit, document.body, document.documentElement];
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

  it("keeps the brightness of a picture, cell by cell", () => {
    const pixels = new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255]);
    const brush = { clearRect() {}, drawImage() {}, getImageData: () => ({ data: pixels }) };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(brush as unknown as null);
    const copy = copyOf(document.createElement("img"), 48, 24)!;
    expect(copy).toMatchObject({ columns: 24, rows: 12 });
    expect(cellAt(copy, 0, 0)).toEqual([1, 1]);
    expect(cellAt(copy, 1.5 / 24, 0)).toEqual([0, 1]);
  });
});

describe("senseGround", () => {
  const PANE = box(100, 100, 60, 40);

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
    pane.style.pointerEvents = "none";
    expect(ground(pane)!.brightness).toBeCloseTo(1);
  });

  it("finds what the pointer goes through", () => {
    const section = put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    put(section, "pointer-events: none; position: absolute; background-color: rgb(0, 0, 0)", box(0, 0, 500, 500));
    const pane = put(document.body, "", PANE);
    expect(ground(pane)!.brightness).toBe(0);
  });

  it("sees a shade that lies over a picture, and what a bar itself lays under the pane", () => {
    put(document.body, "background-color: rgb(255, 255, 255)", box(0, 0, 500, 500));
    const bar = put(document.body, "pointer-events: none; position: fixed", box(0, 90, 500, 80));
    put(bar, "pointer-events: none; z-index: -1; background-color: rgba(0, 0, 0, 0.6)", box(0, 90, 500, 80));
    const pane = put(bar, "", PANE);
    put(bar, "pointer-events: none; background-color: rgb(0, 0, 0)", box(0, 90, 500, 80));
    expect(ground(pane)!.brightness).toBeCloseTo(0.4);
  });

  it("sees nothing where it is off the screen or has no size", () => {
    expect(ground(put(document.body, "", box(0, -80, 60, 40)))).toBeUndefined();
    expect(ground(put(document.body, "", box(0, 0, 0, 0)))).toBeUndefined();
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

  it("asks nothing when all that lies behind a pane has come along with it", () => {
    const parts = page();
    const pane = put(document.body, "", box(100, 200, 100, 44), { class: "mulbit-glass" });
    const calls = asked();
    const first = ground(pane)!;
    expect(first.brightness).toBeCloseTo(1);
    expect(calls()).toBeGreaterThan(0);
    move([...parts, pane, document.body, document.documentElement].filter((node) => boxes.has(node)), -40);
    for (const node of [document.body, document.documentElement]) boxes.set(node, box(0, -40, innerWidth, innerHeight));
    expect(again(pane)).toBe(first);
    expect(calls()).toBe(0);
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
