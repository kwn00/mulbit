import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** How a pane comes and goes, and what it does when its window is not in front. */
const pane = (attributes: Record<string, string> = {}) => {
  const node = document.createElement("div");
  for (const name in attributes) node.setAttribute(name, attributes[name]!);
  document.body.append(node);
  return node;
};
const calm = (matches: boolean) => vi.spyOn(window, "matchMedia").mockImplementation((query) => ({ matches: matches && query.includes("motion"), addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList);

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance", "setTimeout", "clearTimeout"] });
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.body.replaceChildren();
  document.documentElement.removeAttribute("data-mulbit-window");
});

describe("appear", () => {
  const watch = async (node: HTMLElement, now = false) => {
    const { appear } = await import("../../src/glass/appear.ts");
    const seen: number[] = [];
    const appearance = appear(node, now, (presence) => seen.push(presence))!;
    return { appearance, seen };
  };

  it("is there at once when nothing says that it comes", async () => {
    const { appearance, seen } = await watch(pane());
    vi.advanceTimersByTime(1000);
    expect(appearance.presence).toBe(1);
    expect(seen).toEqual([]);
  });

  it("bends more and more once Base UI lets it come", async () => {
    const node = pane({ "data-starting-style": "" });
    const { appearance, seen } = await watch(node);
    expect(seen).toEqual([0]);
    vi.advanceTimersByTime(500);
    expect(appearance.presence).toBe(0);
    node.removeAttribute("data-starting-style");
    appearance.look();
    vi.advanceTimersByTime(200);
    const halfway = appearance.presence;
    expect(halfway).toBeGreaterThan(0);
    expect(halfway).toBeLessThan(1);
    vi.advanceTimersByTime(600);
    expect(appearance.presence).toBe(1);
    seen.slice(1).forEach((value, i) => expect(value).toBeGreaterThanOrEqual(seen[i]!));
    const frames = seen.length;
    vi.advanceTimersByTime(1000);
    expect(seen).toHaveLength(frames);
  });

  it("goes the other way round, and turns round halfway without a jump", async () => {
    const node = pane();
    const { appearance, seen } = await watch(node);
    node.setAttribute("data-ending-style", "");
    appearance.look();
    vi.advanceTimersByTime(130);
    const halfway = appearance.presence;
    expect(halfway).toBeLessThan(0.9);
    expect(halfway).toBeGreaterThan(0.1);
    node.removeAttribute("data-ending-style");
    appearance.look();
    vi.advanceTimersByTime(40);
    expect(Math.min(...seen)).toBeGreaterThanOrEqual(halfway - 0.05);
    vi.advanceTimersByTime(600);
    expect(appearance.presence).toBe(1);
    node.setAttribute("data-ending-style", "");
    appearance.look();
    vi.advanceTimersByTime(600);
    expect(appearance.presence).toBe(0);
  });

  it("comes without being told to when asked", async () => {
    const { appearance, seen } = await watch(pane(), true);
    expect(seen).toEqual([0]);
    vi.advanceTimersByTime(700);
    expect(appearance.presence).toBe(1);
  });

  it("does not move with reduced motion, nor when it grows out of another pane", async () => {
    calm(true);
    const still = await watch(pane({ "data-starting-style": "" }), true);
    expect(still.appearance.presence).toBe(1);
    calm(false);
    const growing = await watch(pane({ "data-starting-style": "", "data-popping": "" }));
    expect(growing.appearance.presence).toBe(1);
  });

  it("stops with the pane", async () => {
    const { appearance, seen } = await watch(pane(), true);
    vi.advanceTimersByTime(60);
    appearance.end();
    const frames = seen.length;
    vi.advanceTimersByTime(500);
    expect(seen).toHaveLength(frames);
  });
});

describe("watchWindow", () => {
  const said = () => document.documentElement.getAttribute("data-mulbit-window");
  const leave = (focus: boolean) => {
    vi.spyOn(document, "hasFocus").mockReturnValue(focus);
    window.dispatchEvent(new Event("blur"));
    vi.advanceTimersByTime(10);
  };

  it("says so on the page while another window is in front", async () => {
    const { watchWindow } = await import("../../src/glass/recede.ts");
    const listen = vi.spyOn(window, "addEventListener");
    watchWindow(pane());
    watchWindow(pane());
    // Once for all of them.
    expect(listen.mock.calls.filter(([type]) => type === "blur")).toHaveLength(1);
    expect(said()).toBeNull();
    // The focus went into a frame of this page.
    leave(true);
    expect(said()).toBeNull();
    leave(false);
    expect(said()).toBe("inactive");
    window.dispatchEvent(new Event("focus"));
    expect(said()).toBe("active");
  });

  it("leaves it alone where the page has switched it off", async () => {
    const { watchWindow } = await import("../../src/glass/recede.ts");
    document.documentElement.setAttribute("data-mulbit-window", "off");
    watchWindow(pane());
    leave(false);
    expect(said()).toBe("off");
  });
});
