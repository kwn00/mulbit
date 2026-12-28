import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const CHROME = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
const SAFARI = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";
const FIREFOX = "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0";
const CHROME_ON_IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0.0.0 Mobile/15E148 Safari/604.1";

const browser = (agent: string, filters = true) => {
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue(agent);
  vi.stubGlobal("CSS", { supports: () => filters });
};
/** The lenses. Each has a second filter for the light on its rim, and the tones stand in groups of their own. */
const filters = () => Array.from(document.querySelectorAll("[data-mulbit-lenses] > filter")).filter(({ id }) => /-\d+$/.test(id));
const shape = (width: number, more = {}) => ({ width, height: 48, corners: [24, 24, 24, 24] as const, bezel: 14, bend: 36, dispersion: 0, ...more });

const drawn = vi.fn();
beforeEach(() => {
  // The modules remember their filters and what the browser can do.
  vi.resetModules();
  document.body.replaceChildren();
  drawn.mockClear();
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    createImageData: (width: number, height: number) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) }),
    putImageData: drawn,
  } as unknown as null);
  vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:image/png;base64,AA==");
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("supportsLens", () => {
  it.each([
    ["Chrome", CHROME, true, true],
    ["Edge", `${CHROME} Edg/140.0.0.0`, true, true],
    ["Chrome without the property", CHROME, false, false],
    ["Safari", SAFARI, true, false],
    ["Firefox", FIREFOX, true, false],
    ["Chrome on iOS", CHROME_ON_IOS, true, false],
  ])("%s", async (_, agent, property, answer) => {
    browser(agent, property);
    const { supportsLens } = await import("../../src/glass/support.ts");
    expect(supportsLens()).toBe(answer);
  });

  it("asks once", async () => {
    browser(CHROME);
    const { supportsLens } = await import("../../src/glass/support.ts");
    expect(supportsLens()).toBe(true);
    browser(SAFARI);
    expect(supportsLens()).toBe(true);
  });
});

describe("createLens", () => {
  it("makes a filter as large as the pane, which bends by the map that was drawn", async () => {
    const { createLens } = await import("../../src/glass/lens.ts");
    const lens = createLens(shape(200))!;
    const [filter] = filters();
    expect(lens.filter).toBe(`url(#${filter!.id})`);
    expect(filter).toHaveAttribute("width", "200");
    expect(filter).toHaveAttribute("height", "48");
    expect(filter).toHaveAttribute("color-interpolation-filters", "sRGB");
    // The map holds half of it to each side.
    expect(Number(filter!.querySelector("feDisplacementMap")!.getAttribute("scale"))).toBe(72);
    expect(lens.rim).toBe(`url(#${filter!.id}-rim)`);
    expect(document.getElementById(`${filter!.id}-rim`)).toHaveAttribute("width", "200");
    expect(document.querySelector("[data-mulbit-lenses]")).toHaveAttribute("aria-hidden", "true");
  });

  it("shares a filter between panes of the same shape, until the last of them is gone", async () => {
    const { createLens } = await import("../../src/glass/lens.ts");
    const one = createLens(shape(200))!;
    const two = createLens(shape(200))!;
    const other = createLens(shape(201))!;
    expect(two.filter).toBe(one.filter);
    expect(other.filter).not.toBe(one.filter);
    expect(filters()).toHaveLength(2);
    expect(drawn).toHaveBeenCalledTimes(2);
  });

  it("keeps a few unused filters for the next pane, and sweeps the oldest", async () => {
    const { createLens } = await import("../../src/glass/lens.ts");
    const held = createLens(shape(100))!;
    const first = createLens(shape(300))!.filter;
    for (let i = 0; i < 40; i++) createLens(shape(301 + i))!.release();
    // The two that are in use, and 24 that are not.
    expect(filters()).toHaveLength(26);
    expect(document.getElementById(held.filter.slice(5, -1))).not.toBeNull();
    expect(document.getElementById(first.slice(5, -1))).not.toBeNull();
    const before = drawn.mock.calls.length;
    createLens(shape(340))!.release();
    expect(drawn).toHaveBeenCalledTimes(before);
    createLens(shape(301))!.release();
    expect(drawn).toHaveBeenCalledTimes(before + 1);
  });

  it("does not count a second release", async () => {
    const { createLens } = await import("../../src/glass/lens.ts");
    const one = createLens(shape(200))!;
    const two = createLens(shape(200))!;
    one.release();
    one.release();
    for (let i = 0; i < 30; i++) createLens(shape(300 + i))!.release();
    expect(document.getElementById(two.filter.slice(5, -1))).not.toBeNull();
    two.release();
    for (let i = 0; i < 30; i++) createLens(shape(400 + i))!.release();
    expect(document.getElementById(two.filter.slice(5, -1))).toBeNull();
  });

  it("bends each colour on its own when they are to split", async () => {
    const { createLens } = await import("../../src/glass/lens.ts");
    createLens(shape(200, { dispersion: 0.06 }));
    const scales = Array.from(filters()[0]!.querySelectorAll("feDisplacementMap"), (node) => Number(node.getAttribute("scale")));
    expect(scales).toHaveLength(3);
    expect(scales[0]!).toBeLessThan(scales[1]!);
    expect(scales[1]!).toBeLessThan(scales[2]!);
  });

  it("draws smaller maps for large panes, and smaller ones still while they move", async () => {
    const { createLens } = await import("../../src/glass/lens.ts");
    const texels = () => {
      const { width, height } = drawn.mock.lastCall![0] as ImageData;
      return width * height;
    };
    // Two for each px, as the light on the rim is a fine line.
    createLens(shape(200));
    expect(texels()).toBe(400 * 96);
    createLens(shape(700, { height: 560 }));
    expect(texels()).toBeLessThan(251_000);
    createLens(shape(700, { height: 561 }), true);
    expect(texels()).toBeLessThan(12_600);
  });

  it("leaves the light to the recipe where its map would be too coarse for a line", async () => {
    const { createLens } = await import("../../src/glass/lens.ts");
    const lens = createLens(shape(700, { height: 560 }))!;
    expect(lens.rim).toBe("");
    expect(document.getElementById(`${lens.filter.slice(5, -1)}-rim`)).toBeNull();
  });

  it("bends nothing on a pane as large as a page, and leaves it the tone of the others", async () => {
    const { createLens } = await import("../../src/glass/lens.ts");
    const lens = createLens(shape(1200, { height: 800 }))!;
    expect([lens.filter, lens.rim]).toEqual(["", ""]);
    expect(filters()).toHaveLength(0);
    expect(document.getElementById("mulbit-tone-thick-light")).not.toBeNull();
  });

  it("has less light on its rim when asked", async () => {
    const { createLens } = await import("../../src/glass/lens.ts");
    const through = (rim: string) => document.getElementById(rim.slice(5, -1))!.querySelector("feColorMatrix")!.getAttribute("values")!.split(" ")[17];
    expect(through(createLens(shape(200))!.rim)).toBe("1");
    expect(through(createLens(shape(200, { light: 0.4 }))!.rim)).toBe("0.4");
  });

  it("gives one pane a lens of its own, whose strength changes without the others", async () => {
    const { createLens } = await import("../../src/glass/lens.ts");
    const shared = createLens(shape(200, { light: 0.5 }))!;
    const loose = shared.loosen();
    const scale = (url: string) => Number(document.getElementById(url.slice(5, -1))!.querySelector("feDisplacementMap")!.getAttribute("scale"));
    const light = (url: string) => Number(document.getElementById(url.slice(5, -1))!.querySelector("feColorMatrix")!.getAttribute("values")!.split(" ")[17]);
    expect(loose.filter).not.toBe(shared.filter);
    // No map is drawn for it.
    expect(drawn).toHaveBeenCalledOnce();
    loose.set(0);
    expect([scale(loose.filter), light(loose.rim)]).toEqual([0, 0]);
    loose.set(0.5);
    expect([scale(loose.filter), light(loose.rim)]).toEqual([36, 0.25]);
    expect([scale(shared.filter), light(shared.rim)]).toEqual([72, 0.5]);
    loose.release();
    expect(document.getElementById(loose.filter.slice(5, -1))).toBeNull();
    expect(document.getElementById(loose.rim.slice(5, -1))).toBeNull();
    expect(filters()).toHaveLength(1);
  });

  it("knows corners of another curve from round ones", async () => {
    const { createLens } = await import("../../src/glass/lens.ts");
    const round = createLens(shape(200))!;
    expect(createLens(shape(200, { curves: [2, 2, 2, 2] }))!.filter).toBe(round.filter);
    expect(createLens(shape(200, { curves: [2.9, 2.9, 2.9, 2.9] }))!.filter).not.toBe(round.filter);
  });

  it("draws a small pane once, whether it moves or not, and a pill once, however large its radius", async () => {
    const { createLens } = await import("../../src/glass/lens.ts");
    const still = createLens(shape(200))!;
    expect(createLens(shape(200), true)!.filter).toBe(still.filter);
    expect(createLens(shape(200, { corners: [9999, 9999, 9999, 9999] }))!.filter).toBe(still.filter);
    expect(drawn).toHaveBeenCalledOnce();
  });

  it("pulls the lens of a pane on the move to its next size, and draws another when that is too far", async () => {
    const { createLens } = await import("../../src/glass/lens.ts");
    const lens = createLens(shape(200, { height: 160 }), true)!;
    const filter = document.getElementById(lens.filter.slice(5, -1))!;
    expect(lens.rim).toBe("");
    const round = [24, 24, 24, 24] as const;
    expect(lens.stretch!(230, 190, round)).toBe(true);
    expect(filter).toHaveAttribute("width", "230");
    expect(filter.querySelector("feImage")).toHaveAttribute("height", "190");
    expect(lens.stretch!(260, 190, round)).toBe(false);
    expect(lens.stretch!(230, 120, round)).toBe(false);
    expect(lens.stretch!(230, 190, [60, 60, 60, 60])).toBe(false);
    expect(filter).toHaveAttribute("width", "230");
    expect(drawn).toHaveBeenCalledOnce();
    lens.release();
    expect(filter.isConnected).toBe(false);
    // One at rest is shared, so nobody may pull it.
    expect(createLens(shape(200))!.stretch).toBeUndefined();
  });

  it("puts the filter where the pane can find it: a shadow root has its own", async () => {
    const { createLens } = await import("../../src/glass/lens.ts");
    const host = document.createElement("div");
    document.body.append(host);
    const root = host.attachShadow({ mode: "open" });
    const outside = createLens(shape(200))!;
    const inside = createLens(shape(200), false, root)!;
    expect(root.getElementById(inside.filter.slice(5, -1))).not.toBeNull();
    expect(document.getElementById(outside.filter.slice(5, -1))).not.toBeNull();
    expect(filters()).toHaveLength(1);
  });

  it("takes no name that another copy of the package has given away", async () => {
    const first = (await import("../../src/glass/lens.ts")).createLens(shape(200))!;
    vi.resetModules();
    const second = (await import("../../src/glass/lens.ts")).createLens(shape(300))!;
    expect(second.filter).not.toBe(first.filter);
    expect(filters()).toHaveLength(2);
  });

  it("comes back when the page has replaced its body", async () => {
    const { createLens } = await import("../../src/glass/lens.ts");
    const kept = createLens(shape(200))!;
    document.body.replaceChildren();
    expect(document.getElementById(kept.filter.slice(5, -1))).toBeNull();
    createLens(shape(300));
    expect(document.getElementById(kept.filter.slice(5, -1))).not.toBeNull();
    expect(document.querySelectorAll("[data-mulbit-lenses]")).toHaveLength(1);
  });

  it("gives nothing for a pane of no size, or without a canvas", async () => {
    const { createLens } = await import("../../src/glass/lens.ts");
    expect(createLens(shape(0))).toBeNull();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    expect(createLens(shape(200))).toBeNull();
    expect(filters()).toHaveLength(0);
  });
});

describe("attachLens", () => {
  let resize: ((width: number, height: number) => void) | undefined;
  const unobserved = vi.fn();
  let size = [0, 0];
  const pane = (parent: ParentNode = document.body) => {
    const node = document.createElement("div");
    node.style.borderRadius = "24px";
    Object.defineProperties(node, { offsetWidth: { get: () => Math.round(size[0]!) }, offsetHeight: { get: () => Math.round(size[1]!) } });
    parent.append(node);
    return node;
  };
  const lensOf = (node: HTMLElement) => node.style.getPropertyValue("--mulbit-glass-lens");
  beforeEach(() => {
    resize = undefined;
    unobserved.mockClear();
    vi.stubGlobal(
      "ResizeObserver",
      class {
        nodes = new Set<Element>();
        constructor(call: (news: Array<{ target: Element; borderBoxSize: object[] }>) => void) {
          resize = (width, height) => {
            size = [width, height];
            call([...this.nodes].map((target) => ({ target, borderBoxSize: [{ inlineSize: width, blockSize: height }] })));
          };
        }
        observe(node: Element) {
          this.nodes.add(node);
        }
        unobserve = (node: Element) => {
          this.nodes.delete(node);
          unobserved(node);
        };
      },
    );
    vi.stubGlobal("IntersectionObserver", undefined);
  });

  it("bends nothing where it is not supported, and still says how thick the glass is", async () => {
    browser(SAFARI);
    const { attachLens } = await import("../../src/glass/attach.ts");
    const node = pane();
    const thickness = () => Number(node.style.getPropertyValue("--mulbit-glass-thickness"));
    const off = attachLens(node);
    resize!(200, 44);
    expect(thickness()).toBe(0);
    resize!(300, 62);
    const bar = thickness();
    expect(bar).toBeGreaterThan(0);
    // By the shorter side.
    resize!(900, 62);
    expect(thickness()).toBe(bar);
    resize!(260, 360);
    const menu = thickness();
    expect(menu).toBeGreaterThan(0.5);
    resize!(800, 700);
    expect(thickness()).toBe(1);
    expect(node).not.toHaveAttribute("data-lens");
    expect(document.querySelector("[data-mulbit-lenses]")).toBeNull();
    off();
    expect(node.style.getPropertyValue("--mulbit-glass-thickness")).toBe("");
  });

  it("has a wider rim on a larger pane, which throws the eye further", async () => {
    const { rimOf } = await import("../../src/glass/attach.ts");
    const [button, bar, menu] = [rimOf(120, 44), rimOf(364, 62), rimOf(250, 360)];
    // As on a tab bar that was measured.
    expect(bar.bezel).toBeCloseTo(18, 0);
    expect(bar.bend).toBeCloseTo(46, 0);
    expect(button.bezel).toBeLessThan(bar.bezel);
    expect(menu.bezel).toBeGreaterThan(bar.bezel * 1.4);
    expect(menu.bend).toBeGreaterThan(bar.bend * 1.4);
    expect(rimOf(200, 30).bezel).toBeLessThanOrEqual(0.29 * 30);
  });

  it("puts a lens on, keeps it fitting, and takes it off again", async () => {
    vi.useFakeTimers();
    browser(CHROME);
    const { attachLens } = await import("../../src/glass/attach.ts");
    const node = pane();
    const off = attachLens(node);
    expect(node).not.toHaveAttribute("data-lens");
    resize!(200, 48);
    const first = lensOf(node);
    expect(first).toMatch(/^url\(#mulbit-lens-\d+\)$/);
    expect(node.style.getPropertyValue("--mulbit-glass-light")).toBe(first.replace(")", "-rim)"));
    expect(node).toHaveAttribute("data-lens");
    // A size right after another is a motion: roughly at first, and well when it has come to rest.
    resize!(200, 160);
    const rough = lensOf(node);
    expect(rough).not.toBe(first);
    resize!(210, 180);
    expect(lensOf(node)).toBe(rough);
    vi.advanceTimersByTime(200);
    expect(lensOf(node)).not.toBe(rough);
    resize!(0, 0);
    expect(node).not.toHaveAttribute("data-lens");
    resize!(200, 48);
    expect(lensOf(node)).toBe(first);
    off();
    expect(node).not.toHaveAttribute("data-lens");
    expect(lensOf(node)).toBe("");
    expect(node.getAttribute("style")).toBe("border-radius: 24px;");
    expect(unobserved).toHaveBeenCalledExactlyOnceWith(node);
  });

  it("has its lens in the first picture, before an observer has told that it is on the screen", async () => {
    browser(CHROME);
    vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
    const { attachLens } = await import("../../src/glass/attach.ts");
    const [seen, far] = [pane(), pane()];
    far.getBoundingClientRect = () => new DOMRect(0, 5000, 200, 48);
    attachLens(seen);
    attachLens(far);
    resize!(200, 48);
    expect(seen).toHaveAttribute("data-lens");
    expect(far).not.toHaveAttribute("data-lens");
  });

  it("does not turn into another kind of glass as it grows very large", async () => {
    browser(CHROME);
    const { attachLens } = await import("../../src/glass/attach.ts");
    const node = pane();
    attachLens(node);
    resize!(640, 640);
    expect(node).toHaveAttribute("data-lens", "bend");
    expect(lensOf(node)).not.toBe("");
    resize!(640, 700);
    expect(node).toHaveAttribute("data-lens", "bend");
    expect(lensOf(node)).toBe("");
  });

  it("fits to a px of the screen, and not only to a px", async () => {
    browser(CHROME);
    vi.stubGlobal("devicePixelRatio", 2);
    const { attachLens } = await import("../../src/glass/attach.ts");
    const node = pane();
    attachLens(node);
    resize!(87.44, 44);
    const filter = document.getElementById(lensOf(node).slice(5, -1));
    expect(filter).toHaveAttribute("width", "87.5");
    expect(filter).toHaveAttribute("height", "44");
  });

  it("may be put on before the element is on the page", async () => {
    browser(CHROME);
    const { attachLens } = await import("../../src/glass/attach.ts");
    const outside = document.createElement("div");
    const node = pane(outside);
    attachLens(node);
    document.body.append(outside);
    resize!(200, 48);
    expect(document.getElementById(lensOf(node).slice(5, -1))).not.toBeNull();
  });

  it("does not look for other corners when glass says something about itself", async () => {
    browser(CHROME);
    const { attachLens } = await import("../../src/glass/attach.ts");
    const node = pane();
    attachLens(node);
    resize!(200, 48);
    const looks = vi.spyOn(window, "getComputedStyle");
    for (const name of ["data-lit", "data-over", "data-calm", "data-coloured", "data-mulbit-theme"]) node.setAttribute(name, "");
    await Promise.resolve();
    expect(looks).not.toHaveBeenCalled();
    node.setAttribute("data-round", "");
    await Promise.resolve();
    expect(looks).toHaveBeenCalled();
  });

  it("looks at all panes before it changes any of them", async () => {
    browser(CHROME);
    const { attachLens, refreshLenses } = await import("../../src/glass/attach.ts");
    const steps: string[] = [];
    const nodes = [pane(), pane(), pane()];
    nodes.forEach((node) => attachLens(node));
    const read = window.getComputedStyle.bind(window);
    vi.spyOn(window, "getComputedStyle").mockImplementation((node) => (steps.push("look"), read(node)));
    for (const node of nodes) {
      const write = node.style.setProperty.bind(node.style);
      vi.spyOn(node.style, "setProperty").mockImplementation((...given) => (steps.push("change"), write(...given)));
    }
    const once = () => {
      expect(steps.filter((step) => step === "look")).toHaveLength(3);
      expect(steps.lastIndexOf("look")).toBeLessThan(steps.indexOf("change"));
      steps.length = 0;
    };
    resize!(200, 48);
    once();
    refreshLenses();
    once();
    // They share one lens.
    expect(new Set(nodes.map(lensOf)).size).toBe(1);
  });

  it("notices other corners, though no size changes", async () => {
    browser(CHROME);
    const { attachLens } = await import("../../src/glass/attach.ts");
    const node = pane();
    const off = attachLens(node);
    resize!(200, 48);
    const round = lensOf(node);
    node.title = "nothing to do with corners";
    await Promise.resolve();
    expect(lensOf(node)).toBe(round);
    node.style.borderRadius = "4px";
    await Promise.resolve();
    const square = lensOf(node);
    expect(square).not.toBe(round);
    // One that takes its time tells when it has arrived.
    const landed = { borderTopLeftRadius: "9px", borderTopRightRadius: "9px", borderBottomRightRadius: "9px", borderBottomLeftRadius: "9px" };
    vi.spyOn(window, "getComputedStyle").mockReturnValue(landed as CSSStyleDeclaration);
    node.dispatchEvent(Object.assign(new Event("transitionend"), { propertyName: "border-top-left-radius" }));
    expect(lensOf(node)).not.toBe(square);
    off();
    node.style.borderRadius = "24px";
    await Promise.resolve();
    expect(lensOf(node)).toBe("");
  });

  it("finds its filter in a shadow root, and again when the page has replaced its body", async () => {
    browser(CHROME);
    const { attachLens } = await import("../../src/glass/attach.ts");
    const host = document.createElement("div");
    document.body.append(host);
    const root = host.attachShadow({ mode: "open" });
    const inside = pane(root);
    attachLens(inside);
    resize!(200, 48);
    expect(root.getElementById(lensOf(inside).slice(5, -1))).not.toBeNull();

    const kept = pane();
    attachLens(kept);
    resize!(200, 48);
    const body = document.createElement("body");
    body.append(kept);
    document.body.replaceWith(body);
    await Promise.resolve();
    expect(document.getElementById(lensOf(kept).slice(5, -1))).not.toBeNull();
  });

  it("goes when the page's policy forbids its maps, and not when the policy only reports", async () => {
    browser(CHROME);
    const { attachLens } = await import("../../src/glass/attach.ts");
    const node = pane();
    attachLens(node);
    resize!(200, 48);
    const violation = (disposition: string) =>
      document.dispatchEvent(Object.assign(new Event("securitypolicyviolation"), { disposition, effectiveDirective: "img-src", blockedURI: "data" }));
    violation("report");
    expect(node).toHaveAttribute("data-lens");
    violation("enforce");
    expect(node).not.toHaveAttribute("data-lens");
  });

  it("leaves glass in glass alone, and glass where it was asked to be plain", async () => {
    browser(CHROME);
    const { attachLens, refreshLenses } = await import("../../src/glass/attach.ts");
    const outer = pane();
    outer.className = "mulbit-glass";
    const inner = pane(outer);
    attachLens(inner);
    resize!(80, 32);
    expect(inner).not.toHaveAttribute("data-lens");

    const area = document.createElement("section");
    document.body.append(area);
    const node = pane(area);
    attachLens(node);
    resize!(200, 48);
    expect(node).toHaveAttribute("data-lens");
    area.setAttribute("data-mulbit-refraction", "off");
    refreshLenses();
    expect(node).not.toHaveAttribute("data-lens");
    area.setAttribute("data-mulbit-refraction", "on");
    refreshLenses();
    expect(node).toHaveAttribute("data-lens");
  });
});
