import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { type DropBody, LIFTED, paintDrop } from "../../src/utils/drop-body.ts";
import { createDrop, type DropFrame } from "../../src/utils/liquid-drop.ts";

let calls: FrameRequestCallback[] = [];
let now = 0;
/** Lets frames of a sixtieth of a second pass until nobody asks for one any more. */
const frames = (most = 600) => {
  let count = 0;
  while (calls.length && count < most) {
    now += 1000 / 60;
    count++;
    for (const call of calls.splice(0)) call(now);
  }
  return count;
};
beforeEach(() => {
  calls = [];
  now = 0;
  vi.stubGlobal("requestAnimationFrame", (call: FrameRequestCallback) => calls.push(call));
  vi.spyOn(performance, "now").mockImplementation(() => now);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const dropped = () => {
  const seen: Array<DropFrame | null> = [];
  const drop = createDrop({ stretch: 0.2, pace: 300, paint: (frame) => seen.push(frame) });
  const moved = () => seen.filter((frame) => frame !== null);
  return { drop, seen, moved };
};

it("is where the page puts it at first, and does nothing", () => {
  const { drop, seen } = dropped();
  drop.place(40, true);
  expect(frames()).toBe(0);
  expect(seen).toEqual([]);
  expect(drop.home).toBe(40);
});

it("swims to another place as a lens, a little past it, and comes to rest", () => {
  const { drop, seen, moved } = dropped();
  drop.place(0, false);
  drop.place(100, true);
  expect(frames()).toBeLessThan(90);
  expect(seen.at(-1)).toBeNull();
  const xs = moved().map((frame) => frame.x);
  expect(xs[0]).toBeLessThan(15);
  expect(Math.max(...xs)).toBeGreaterThan(100);
  expect(Math.max(...xs)).toBeLessThan(110);
  expect(Math.max(...moved().map((frame) => frame.lift))).toBeGreaterThan(0.8);
  // Drawn out on the way, and squeezed where it stops.
  expect(Math.max(...moved().map((frame) => frame.wide))).toBeGreaterThan(1.05);
  expect(Math.min(...moved().map((frame) => frame.wide))).toBeLessThan(1);
});

it("goes on at its speed when it is let go with it, and no further than where it is put", () => {
  const { drop, seen, moved } = dropped();
  drop.place(0, false);
  drop.hold();
  for (let x = 8; x <= 80; x += 8) {
    drop.place(x, false);
    frames(1);
  }
  const from = moved().length;
  drop.letGo(true);
  drop.place(130, true);
  // The page has it there already, and it is not seen there for a moment.
  expect(moved().at(-1)!.x).toBeCloseTo(80);
  frames();
  const xs = moved().slice(from).map((frame) => frame.x);
  expect(xs[1]! - xs[0]!).toBeGreaterThan(5);
  expect(xs.every((x, i) => i === 0 || x >= xs[i - 1]!)).toBe(true);
  expect(xs.at(-1)).toBeLessThanOrEqual(130);
  expect(xs[24]).toBeGreaterThan(127);
  expect(seen.at(-1)).toBeNull();
});

it("stays lifted while it is held, and asks for no frames while nothing moves", () => {
  const { drop, seen } = dropped();
  drop.place(0, false);
  drop.hold();
  expect(frames()).toBeLessThan(60);
  expect(seen.at(-1)!.lift).toBeCloseTo(1, 1);
  drop.letGo();
  frames();
  expect(seen.at(-1)).toBeNull();
});

it("follows the finger, and goes home when it is let go", () => {
  const { drop, seen, moved } = dropped();
  drop.place(0, false);
  drop.hold();
  frames();
  drop.follow(30);
  frames();
  expect(seen.at(-1)!.x).toBeCloseTo(30, 0);
  drop.letGo();
  frames();
  expect(seen.at(-1)).toBeNull();
  expect(moved().at(-1)!.x).toBeCloseTo(0, 0);
});

it("is squeezed against an end", () => {
  const { drop, seen } = dropped();
  drop.place(0, false);
  drop.hold();
  drop.push(-80);
  frames();
  expect(seen.at(-1)!.wide).toBeLessThan(0.9);
  expect(seen.at(-1)!.high).toBeGreaterThan(1.05);
  expect(seen.at(-1)!.x).toBeLessThan(0);
});

it("can be sent elsewhere half way without a jump", () => {
  const { drop, moved } = dropped();
  drop.place(0, false);
  drop.place(100, true);
  frames(6);
  const before = moved().at(-1)!.x;
  drop.place(0, true);
  frames(1);
  expect(Math.abs(moved().at(-1)!.x - before)).toBeLessThan(20);
  frames();
});

it("neither swims nor stretches with reduced motion, but is a lens while it is held", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  const { drop, seen, moved } = dropped();
  drop.place(0, false);
  drop.place(100, true);
  frames();
  expect(moved()).toEqual([]);
  expect(seen).toEqual([null]);
  drop.hold();
  drop.follow(60);
  drop.push(50);
  frames();
  expect(seen.at(-1)).toMatchObject({ x: 60, lift: 1, wide: 1, high: 1 });
});

it("draws the solid drop and the lens in the same place, and leaves nothing behind", () => {
  const host = document.createElement("div");
  const body: DropBody = { host, rest: [40, 20], lens: [60, 30], track: { width: 100, height: 24, sunk: [3, 3] } };
  const read = (name: string) => host.style.getPropertyValue(`--mulbit-drop-${name}`);
  paintDrop(body, { x: 50, offset: 5, lift: 1, up: true, wide: 1, high: 1 });
  expect(host).toHaveAttribute(LIFTED, "up");
  expect(read("fill")).toBe("translate(5px) scale(1.5, 1.5)");
  expect(read("lens")).toBe("translate(5px) scale(1, 1)");
  expect(read("veil")).toBe("0");
  expect(read("out")).toContain("evenodd");
  expect(read("sunk")).toBe("scale(0.94, 0.75)");
  // Drawn out it gets flatter, on a screen with one pixel per px as well.
  paintDrop(body, { x: 50, offset: 5, lift: 1, up: true, wide: 1.25, high: 0.8 });
  expect(read("lens")).toBe("translate(5px) scale(1.25, 0.8)");
  // The reader wants no glass: it stays solid.
  paintDrop({ ...body, lens: [0, 0] }, { x: 50, offset: 5, lift: 1, up: true, wide: 1, high: 1 });
  expect(read("veil")).toBe("1");
  paintDrop(body, null);
  expect(host.getAttribute("style") ?? "").toBe("");
  expect(host).not.toHaveAttribute(LIFTED);
});

it("is drawn out in its height on the way down a list, and gives way by as many px in its width", () => {
  const host = document.createElement("div");
  paintDrop({ axis: "y", host, rest: [200, 40], lens: [0, 0] }, { x: 60, offset: -30, lift: 0, up: true, wide: 1.2, high: 0.8 });
  // 40 * .2 = 8px less, of 200.
  expect(host.style.getPropertyValue("--mulbit-drop-fill")).toBe("translateY(-30px) scale(0.96, 1.2)");
});
