import { describe, expect, it } from "vitest";
import { type Corners, type Curves, edgeAt, fitCorners, fold, gleam, lightAt, ROUND, writeMap } from "../../src/glass/optics.ts";

describe("fold", () => {
  it("throws the eye all the way at the edge, and not at all where the pane gets flat", () => {
    expect(fold(0)).toBe(1);
    expect(fold(1)).toBe(0);
    expect(fold(-1)).toBe(1);
    expect(fold(3)).toBe(0);
    for (let t = 0; t < 1; t += 0.05) expect(fold(t + 0.05)).toBeLessThan(fold(t));
  });

  it("folds the picture back: near the edge one looks further in than from further in", () => {
    // What a point `d` px from the edge shows, with a rim of 18 px that bends 46.
    const shown = (d: number) => d + 46 * fold(d / 18);
    expect(shown(2.2)).toBeCloseTo(26, 0);
    expect(shown(5.5)).toBeCloseTo(18, 0);
    expect(shown(18)).toBe(18);
    expect(shown(0)).toBeGreaterThan(shown(2));
    expect(shown(2)).toBeGreaterThan(shown(5));
    expect(shown(16)).toBeLessThan(shown(18));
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
  const at = (x: number, y: number, corners: Corners = [20, 20, 20, 20], curves?: Curves) => {
    const out: [number, number, number] = [0, 0, 0];
    edgeAt(x, y, 200, 100, corners, out, curves);
    return out.map((value) => Math.round(value * 1000) / 1000) as [number, number, number];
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

  it("measures to a corner that is no circle", () => {
    const smooth: Curves = [2.9, 2.9, 2.9, 2.9];
    // The middle of the curve lies at the same share of both sides.
    const middle = 40 * (1 - 0.5 ** (1 / 2.9));
    const [distance, nx, ny] = at(middle, middle, [40, 40, 40, 40], smooth);
    expect(Math.abs(distance)).toBeLessThan(0.02);
    expect(nx).toBeCloseTo(-Math.SQRT1_2, 2);
    expect(ny).toBeCloseTo(-Math.SQRT1_2, 2);
    // It is fuller than a circle of that radius.
    expect(at(middle, middle, [40, 40, 40, 40])[0]).toBeLessThan(-1);
    // Along the way in from there it is as far as one has gone.
    expect(at(middle + 5, middle + 5, [40, 40, 40, 40], smooth)[0]).toBeCloseTo(5 * Math.SQRT2, 1);
    // In the other corners it is the same one, turned round.
    expect(at(200 - middle - 5, 100 - middle - 5, [40, 40, 40, 40], smooth)).toEqual([at(middle + 5, middle + 5, [40, 40, 40, 40], smooth)[0], ...[nx, ny].map((n) => -n)].map((n) => expect.closeTo(n, 1)));
  });

  it("meets the straight sides without a step, whatever the curve", () => {
    for (const curve of [2, 2.4, 2.9, 5, 32]) {
      const curves: Curves = [curve, curve, curve, curve];
      const before = at(39.99, 6, [40, 40, 40, 40], curves);
      const after = at(40.01, 6, [40, 40, 40, 40], curves);
      before.forEach((value, i) => expect(Math.abs(value - after[i]!)).toBeLessThan(0.05));
    }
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
});

describe("the light", () => {
  it("falls in from the top left, leaves at the bottom right, and is there all the way round", () => {
    const side = Math.SQRT1_2;
    expect(gleam(-side, -side)).toBeCloseTo(gleam(side, side));
    expect(gleam(side, side)).toBeGreaterThan(gleam(0, -1));
    expect(gleam(0, -1)).toBeCloseTo(gleam(-1, 0));
    expect(gleam(0, -1)).toBeGreaterThan(gleam(side, -side));
    expect(gleam(side, -side)).toBeGreaterThan(0.2);
    expect(gleam(side, side)).toBeLessThan(1);
  });

  it("is a line along the edge, finer on a narrow rim", () => {
    expect(lightAt(0, 0, -1, 18)).toBeCloseTo(gleam(0, -1));
    expect(lightAt(2, 0, -1, 18)).toBeLessThan(0.01);
    expect(lightAt(0.6, 0, -1, 2)).toBeLessThan(lightAt(0.6, 0, -1, 18));
  });
});

describe("writeMap", () => {
  const draw = (width: number, height: number, corners: Corners, bezel: number, share = 1, curves: Curves = ROUND) => {
    const columns = Math.round(width * share);
    const rows = Math.round(height * share);
    const pixels = new Uint8ClampedArray(columns * rows * 4);
    writeMap(pixels, columns, rows, width, height, corners, bezel, curves);
    return {
      columns,
      rows,
      at: (column: number, row: number) => Array.from(pixels.subarray((row * columns + column) * 4, (row * columns + column) * 4 + 4)),
    };
  };

  it("bends nothing and lights nothing in the middle and beyond the rim", () => {
    const map = draw(120, 80, [24, 24, 24, 24], 16);
    expect(map.at(60, 40)).toEqual([128, 128, 0, 255]);
    for (let column = 17; column < 103; column++) expect(map.at(column, 40)).toEqual([128, 128, 0, 255]);
    for (let row = 17; row < 63; row++) expect(map.at(60, row)).toEqual([128, 128, 0, 255]);
  });

  it("looks further into the pane from every side, and straight in from a straight one", () => {
    const map = draw(120, 80, [24, 24, 24, 24], 16);
    // More than 128 fetches from the right or from below.
    expect(map.at(0, 40)[0]).toBeGreaterThan(200);
    expect(map.at(119, 40)[0]).toBeLessThan(56);
    expect(map.at(60, 0)[1]).toBeGreaterThan(200);
    expect(map.at(60, 79)[1]).toBeLessThan(56);
    expect(map.at(0, 40)[1]).toBe(128);
    expect(map.at(60, 0)[0]).toBe(128);
  });

  it("bends the same from both sides", () => {
    for (const curves of [ROUND, [2.9, 2.9, 2.9, 2.9]] as const) {
      const map = draw(120, 80, [24, 24, 24, 24], 16, 1, curves);
      for (let row = 0; row < map.rows; row++) {
        for (let column = 0; column < map.columns; column++) {
          const [x, y] = map.at(column, row);
          const [mirroredX, sameY] = map.at(map.columns - 1 - column, row);
          const [sameX, mirroredY] = map.at(column, map.rows - 1 - row);
          // Out of one expect: ten thousand of them take seconds.
          if (x! + mirroredX! !== 256 || sameY !== y || sameX !== x || y! + mirroredY! !== 256) expect.fail(`not symmetric at ${column}, ${row}`);
        }
      }
    }
  });

  it("is what `edgeAt` says at every texel, also in the runs that are filled at once", () => {
    const [width, height, bezel] = [90, 44, 12];
    const corners: Corners = [9999, 9999, 4, 9999];
    const map = draw(width, height, corners, bezel, 2);
    const out: [number, number, number] = [0, 0, 0];
    for (let row = 0; row < map.rows; row++) {
      for (let column = 0; column < map.columns; column++) {
        edgeAt((column + 0.5) / 2, (row + 0.5) / 2, width, height, fitCorners(width, height, corners), out);
        const amount = out[0] < bezel ? fold(Math.max(0, out[0]) / bezel) * 127 : 0;
        const [x, y] = map.at(column, row);
        if (x !== 128 - Math.round(out[1] * amount) || y !== 128 - Math.round(out[2] * amount)) expect.fail(`wrong at ${column}, ${row}`);
      }
    }
  });

  it("has its light in a line along the edge", () => {
    const map = draw(200, 48, [9999, 9999, 9999, 9999], 14, 2);
    expect(map.at(200, 0)[2]).toBeGreaterThan(120);
    expect(map.at(200, 0)[2]).toBeGreaterThan(map.at(200, 2)[2]!);
    expect(map.at(200, 6)[2]).toBe(0);
    // The bottom right is brighter than the top right.
    const corner = (row: number) => Math.max(...Array.from({ length: 40 }, (_, i) => map.at(map.columns - 1 - i, row)[2]!));
    expect(corner(map.rows - 14)).toBeGreaterThan(corner(13));
  });

  it("uses the range of a channel around its middle and stays in it", () => {
    const map = draw(200, 48, [9999, 9999, 9999, 9999], 18, 2);
    let least = 255;
    let most = 0;
    for (let row = 0; row < map.rows; row++) {
      for (let column = 0; column < map.columns; column++) {
        const [x, y, , alpha] = map.at(column, row);
        least = Math.min(least, x!, y!);
        most = Math.max(most, x!, y!);
        if (alpha !== 255) expect.fail(`see-through at ${column}, ${row}`);
      }
    }
    expect(least).toBeGreaterThanOrEqual(1);
    expect(least).toBeLessThan(36);
    expect(most).toBeGreaterThan(220);
  });

  it("holds the same picture with fewer texels", () => {
    const fine = draw(200, 100, [24, 24, 24, 24], 20);
    const coarse = draw(200, 100, [24, 24, 24, 24], 20, 0.5);
    for (const [column, row] of [[5, 25], [50, 4], [94, 25], [50, 25]] as const) {
      const from = fine.at(column * 2, row * 2);
      coarse.at(column, row).slice(0, 2).forEach((value, i) => expect(Math.abs(value - from[i]!)).toBeLessThan(12));
    }
  });
});
