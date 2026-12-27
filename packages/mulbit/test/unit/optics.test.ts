import { describe, expect, it } from "vitest";
import { type Corners, edgeAt, edgeProfile, fitCorners, writeDisplacement } from "../../src/glass/optics.ts";

describe("edgeProfile", () => {
  it("bends inwards, the most at the edge and next to nothing where the pane gets flat", () => {
    const { samples, max } = edgeProfile(20, 24);
    expect(max).toBeGreaterThan(0);
    expect(Math.max(...samples)).toBeCloseTo(max, 4);
    expect(Math.min(...samples)).toBeGreaterThanOrEqual(0);
    expect(samples[0]).toBeCloseTo(max, 4);
    for (let i = 1; i < samples.length; i++) expect(samples[i]!).toBeLessThanOrEqual(samples[i - 1]!);
    expect(samples.at(-1)!).toBeLessThan(0.05);
  });

  it("bends more the further away the page is, and not at all without a change of medium", () => {
    expect(edgeProfile(20, 48).max).toBeGreaterThan(edgeProfile(20, 24).max);
    expect(edgeProfile(20, 24, 1).max).toBeCloseTo(0, 6);
  });
});

describe("fitCorners", () => {
  it("leaves alone what fits", () => {
    expect(fitCorners(200, 100, [24, 24, 8, 0])).toEqual([24, 24, 8, 0]);
    expect(fitCorners(200, 100, [0, 0, 0, 0])).toEqual([0, 0, 0, 0]);
  });

  it("makes a pill out of a radius that is much too large", () => {
    fitCorners(200, 48, [9999, 9999, 9999, 9999]).forEach((corner) => expect(corner).toBeCloseTo(24));
  });

  it("shrinks all corners by the same factor, that of the side where they are most in each other's way", () => {
    // The left side has room for 100 of 150, the top for 300 of 120.
    const fitted = fitCorners(300, 100, [100, 20, 30, 50]);
    [100, 20, 30, 50].forEach((corner, i) => expect(fitted[i]).toBeCloseTo(corner * (100 / 150)));
  });
});

describe("edgeAt", () => {
  const at = (x: number, y: number, corners: Corners = [20, 20, 20, 20]) => {
    const out: [number, number, number] = [0, 0, 0];
    edgeAt(x, y, 200, 100, corners, out);
    return out.map((value) => Math.round(value * 1000) / 1000);
  };

  it("measures to the nearest side and points out of the pane", () => {
    expect(at(5, 50)).toEqual([5, -1, 0]);
    expect(at(195, 50)).toEqual([5, 1, 0]);
    expect(at(100, 8)).toEqual([8, 0, -1]);
    expect(at(100, 92)).toEqual([8, 0, 1]);
  });

  it("measures to the arc in a corner", () => {
    const [distance, nx, ny] = at(10, 10);
    expect(distance).toBeCloseTo(20 - Math.hypot(10, 10), 2);
    expect(nx).toBeCloseTo(-Math.SQRT1_2, 2);
    expect(ny).toBeCloseTo(-Math.SQRT1_2, 2);
    expect(at(1, 1)[0]).toBeLessThan(0);
    expect(at(1, 1, [0, 0, 0, 0])[0]).toBe(1);
  });
});

describe("writeDisplacement", () => {
  const draw = (width: number, height: number, corners: Corners, bezel: number, share = 1) => {
    const columns = Math.round(width * share);
    const rows = Math.round(height * share);
    const pixels = new Uint8ClampedArray(columns * rows * 4);
    writeDisplacement(pixels, columns, rows, width, height, corners, bezel, edgeProfile(bezel, 24));
    return {
      columns,
      rows,
      at: (column: number, row: number) => Array.from(pixels.subarray((row * columns + column) * 4, (row * columns + column) * 4 + 4)),
    };
  };

  it("bends nothing in the middle and nothing beyond the bezel", () => {
    const map = draw(120, 80, [24, 24, 24, 24], 16);
    expect(map.at(60, 40)).toEqual([128, 128, 0, 255]);
    for (let column = 17; column < 103; column++) expect(map.at(column, 40)).toEqual([128, 128, 0, 255]);
    for (let row = 17; row < 63; row++) expect(map.at(60, row)).toEqual([128, 128, 0, 255]);
  });

  it("looks further into the pane from every side", () => {
    const map = draw(120, 80, [24, 24, 24, 24], 16);
    // More than 128 fetches from the right or from below.
    expect(map.at(0, 40)[0]).toBeGreaterThan(220);
    expect(map.at(119, 40)[0]).toBeLessThan(36);
    expect(map.at(60, 0)[1]).toBeGreaterThan(220);
    expect(map.at(60, 79)[1]).toBeLessThan(36);
    // On a straight side it goes straight in.
    expect(map.at(0, 40)[1]).toBe(128);
    expect(map.at(60, 0)[0]).toBe(128);
  });

  it("is the same from both sides", () => {
    const map = draw(120, 80, [24, 24, 24, 24], 16);
    for (let row = 0; row < map.rows; row++) {
      for (let column = 0; column < map.columns; column++) {
        const [x, y] = map.at(column, row);
        const [mirroredX, sameY] = map.at(map.columns - 1 - column, row);
        const [sameX, mirroredY] = map.at(column, map.rows - 1 - row);
        // Out of one expect: ten thousand of them take seconds.
        if (x! + mirroredX! !== 256 || sameY !== y || sameX !== x || y! + mirroredY! !== 256) {
          expect.fail(`not symmetric at ${column}, ${row}`);
        }
      }
    }
  });

  it("uses the range of a channel around its middle and stays in it", () => {
    const map = draw(200, 48, [9999, 9999, 9999, 9999], 18);
    let least = 255;
    let most = 0;
    for (let row = 0; row < map.rows; row++) {
      for (let column = 0; column < map.columns; column++) {
        const [x, y, blue, alpha] = map.at(column, row);
        least = Math.min(least, x!, y!);
        most = Math.max(most, x!, y!);
        // Blue marks every pixel that is bent.
        if ((blue === 0 && (x !== 128 || y !== 128)) || alpha !== 255) expect.fail(`wrong pixel at ${column}, ${row}`);
      }
    }
    expect(least).toBeGreaterThanOrEqual(1);
    expect(least).toBeLessThan(6);
    expect(most).toBeGreaterThan(250);
  });

  it("holds the same picture with fewer texels", () => {
    const fine = draw(200, 100, [24, 24, 24, 24], 20);
    const coarse = draw(200, 100, [24, 24, 24, 24], 20, 0.5);
    for (const [column, row] of [[5, 25], [50, 4], [94, 25], [50, 25]] as const) {
      const from = fine.at(column * 2, row * 2);
      // The offsets. Blue is steep on purpose.
      coarse.at(column, row).slice(0, 2).forEach((value, i) => expect(Math.abs(value - from[i]!)).toBeLessThan(12));
    }
  });
});

it("follows a corner that reaches past the middle of the pane", () => {
  const out: [number, number, number] = [0, 0, 0];
  // On a radius of 100 the point lies outside the arc, although it is inside the box.
  edgeAt(60, 5, 100, 100, [100, 0, 0, 0], out);
  expect(out[0]).toBeCloseTo(100 - Math.hypot(40, 95));
  expect(out[1]).toBeLessThan(0);
  expect(out[2]).toBeLessThan(0);
});

it("goes smoothly from one corner to the next when they differ", () => {
  const out: [number, number, number] = [0, 0, 0];
  let before = Number.NaN;
  for (let y = 0.5; y < 50; y++) {
    edgeAt(3, y, 200, 50, [28, 28, 28, 6], out);
    if (!Number.isNaN(before)) expect(Math.abs(out[0] - before)).toBeLessThan(2.6);
    before = out[0];
  }
});
