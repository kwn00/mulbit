import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const CHROME = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
const SAFARI = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";
const FIREFOX = "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0";
const CHROME_ON_IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0.0.0 Mobile/15E148 Safari/604.1";

const browser = (agent: string, filters = true) => {
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue(agent);
  vi.stubGlobal("CSS", { supports: () => filters });
};
const filters = () => document.querySelectorAll("[data-mulbit-lenses] filter");
const shape = (width: number, more = {}) => ({ width, height: 48, corners: [24, 24, 24, 24] as const, bezel: 18, depth: 24, dispersion: 0, ...more });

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
    expect(Number(filter!.querySelector("feDisplacementMap")!.getAttribute("scale"))).toBeGreaterThan(0);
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
    createLens(shape(200));
    expect(texels()).toBe(200 * 48);
    createLens(shape(1200, { height: 800 }));
    expect(texels()).toBeLessThan(66_500);
    createLens(shape(1200, { height: 800 }), true);
    expect(texels()).toBeLessThan(12_600);
  });

  it("draws a small pane once, whether it moves or not, and a pill once, however large its radius", async () => {
    const { createLens } = await import("../../src/glass/lens.ts");
    const still = createLens(shape(200))!;
    expect(createLens(shape(200), true)!.filter).toBe(still.filter);
    expect(createLens(shape(200, { corners: [9999, 9999, 9999, 9999] }))!.filter).toBe(still.filter);
    expect(drawn).toHaveBeenCalledOnce();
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
  const disconnected = vi.fn();
  let size = [0, 0];
  const pane = (parent: ParentNode = document.body) => {
    const node = document.createElement("div");
    node.style.borderRadius = "24px";
    Object.defineProperties(node, { offsetWidth: { get: () => size[0] }, offsetHeight: { get: () => size[1] } });
    parent.append(node);
    return node;
  };
  const lensOf = (node: HTMLElement) => node.style.getPropertyValue("--mulbit-glass-lens");
  beforeEach(() => {
    resize = undefined;
    disconnected.mockClear();
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(call: () => void) {
          resize = (width, height) => {
            size = [width, height];
            call();
          };
        }
        observe() {}
        disconnect = disconnected;
      },
    );
    vi.stubGlobal("IntersectionObserver", undefined);
  });

  it("does nothing where it is not supported", async () => {
    browser(SAFARI);
    const { attachLens } = await import("../../src/glass/attach.ts");
    const node = pane();
    const off = attachLens(node);
    expect(resize).toBeUndefined();
    expect(() => off()).not.toThrow();
    expect(node).not.toHaveAttribute("data-lens");
    expect(document.querySelector("[data-mulbit-lenses]")).toBeNull();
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
    expect(node).toHaveAttribute("data-lens");
    // A size right after another is a motion: roughly at first, and well when it has come to rest.
    resize!(200, 160);
    const rough = lensOf(node);
    expect(rough).not.toBe(first);
    vi.advanceTimersByTime(200);
    expect(lensOf(node)).not.toBe(rough);
    resize!(0, 0);
    expect(node).not.toHaveAttribute("data-lens");
    resize!(200, 48);
    expect(lensOf(node)).toBe(first);
    off();
    expect(node).not.toHaveAttribute("data-lens");
    expect(lensOf(node)).toBe("");
    expect(disconnected).toHaveBeenCalledOnce();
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
