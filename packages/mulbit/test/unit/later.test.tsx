import { readFileSync } from "node:fs";
import path from "node:path";
import { render } from "@testing-library/react";
import { StrictMode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { later } from "../../src/glass/later.ts";

/** A script that is there when we say so. */
function script<Part>() {
  const asked: Array<{ come: (part: Part) => void; fail: () => void }> = [];
  const fetch = () => new Promise<Part>((come, fail) => asked.push({ come, fail: () => fail(new Error("offline")) }));
  return { asked, use: later(fetch) };
}
const soon = () => new Promise((done) => setTimeout(done));

describe("later", () => {
  it("loads once for all, and tells those that have waited that they are late", async () => {
    const { asked, use } = script<string>();
    const begins = [vi.fn(() => () => {}), vi.fn(() => () => {})];
    begins.forEach((begin) => use(begin));
    expect(asked).toHaveLength(1);
    expect(begins[0]).not.toHaveBeenCalled();
    asked[0]!.come("life");
    await soon();
    for (const begin of begins) expect(begin).toHaveBeenCalledExactlyOnceWith("life", true);
    const next = vi.fn(() => () => {});
    use(next);
    expect(next).toHaveBeenCalledExactlyOnceWith("life", false);
    expect(asked).toHaveLength(1);
  });

  it("does nothing for what is gone by then, and ends what it has begun", async () => {
    const { asked, use } = script<string>();
    const [gone, stays, end] = [vi.fn(() => () => {}), vi.fn(() => end), vi.fn()];
    use(gone)();
    const off = use(stays);
    asked[0]!.come("life");
    await soon();
    expect(gone).not.toHaveBeenCalled();
    expect(end).not.toHaveBeenCalled();
    off();
    expect(end).toHaveBeenCalledOnce();
  });

  it("goes without it when it cannot be loaded, and tries again for the next one", async () => {
    const { asked, use } = script<string>();
    const [first, second] = [vi.fn(() => () => {}), vi.fn(() => () => {})];
    use(first);
    asked[0]!.fail();
    await soon();
    expect(first).not.toHaveBeenCalled();
    use(second);
    expect(asked).toHaveLength(2);
    asked[1]!.come("life");
    await soon();
    expect(first).toHaveBeenCalledOnce();
    expect(second).toHaveBeenCalledOnce();
  });

  it("does not let one that fails hold up the others", async () => {
    const { asked, use } = script<string>();
    const errors: unknown[] = [];
    const listen = (error: unknown) => void errors.push(error);
    const others = process.listeners("uncaughtException");
    process.removeAllListeners("uncaughtException").on("uncaughtException", listen);
    const good = vi.fn(() => () => {});
    use(() => {
      throw new Error("bad");
    });
    use(good);
    asked[0]!.come("life");
    await soon();
    process.removeAllListeners("uncaughtException");
    others.forEach((other) => process.on("uncaughtException", other));
    expect(good).toHaveBeenCalledOnce();
    expect(errors).toHaveLength(1);
  });
});

describe("a pane", () => {
  const begun = { adapt: vi.fn(), touch: vi.fn(), window: vi.fn(), ended: 0 };
  const end = () => void begun.ended++;
  beforeEach(() => {
    vi.resetModules();
    begun.ended = 0;
    for (const each of [begun.adapt, begun.touch, begun.window]) each.mockReset().mockImplementation(() => end);
    vi.doMock("../../src/glass/life.ts", () => ({ attachAdaptation: begun.adapt, attachTouch: begun.touch, watchWindow: begun.window, watchGround: () => end }));
  });

  it("has its look from the first moment, and comes alive a moment later", async () => {
    const { GlassSurface } = await import("../../src/components/glass-surface/index.ts");
    const { withLife } = await import("../../src/glass/later.ts");
    const { container, unmount } = render(<GlassSurface>물</GlassSurface>);
    const pane = container.firstElementChild!;
    const before = pane.outerHTML;
    expect(before).toContain("mulbit-glass");
    expect(begun.touch).not.toHaveBeenCalled();
    await withLife.load();
    await soon();
    expect(pane.outerHTML).toBe(before);
    expect(begun.adapt).toHaveBeenCalledWith(pane, { flip: true, seen: true });
    expect(begun.touch).toHaveBeenCalledWith(pane, { gives: false });
    expect(begun.window).toHaveBeenCalledWith(pane);
    unmount();
    await soon();
    expect(begun.ended).toBe(3);
    // By now it is there, and nothing has been seen before.
    render(<GlassSurface material="clear">물</GlassSurface>);
    expect(begun.touch).toHaveBeenCalledTimes(2);
    expect(begun.adapt).toHaveBeenCalledOnce();
  });

  it("may be gone before that, also in strict mode", async () => {
    const { GlassSurface } = await import("../../src/components/glass-surface/index.ts");
    const { withLife } = await import("../../src/glass/later.ts");
    render(<GlassSurface>물</GlassSurface>, { wrapper: StrictMode }).unmount();
    render(<GlassSurface>물</GlassSurface>, { wrapper: StrictMode });
    await withLife.load();
    await soon();
    expect(begun.touch).toHaveBeenCalledOnce();
    expect(begun.ended).toBe(0);
  });
});

/** What a bundler puts into the first script of a page: everything that is reached by plain imports. */
function reached(from: string, seen = new Set<string>()): Set<string> {
  if (seen.has(from) || !/\.tsx?$/.test(from)) return seen;
  seen.add(from);
  const text = readFileSync(from, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [, words, file] of text.matchAll(/^(?:import|export)\s([^;"]*?)(?:from\s+)?"(\.[^"]+)";/gm)) {
    if (!/^type\s/.test(words!)) reached(path.join(path.dirname(from), file!), seen);
  }
  return seen;
}

describe("the first script", () => {
  const src = path.join(import.meta.dirname, "../../src");
  const all = [...reached(path.join(src, "index.ts"))].map((file) => path.relative(src, file));

  it("leaves out what glass does later", () => {
    expect(all).toContain("glass/use-glass.ts");
    expect(all).toContain("components/menu/menu.tsx");
    for (const name of ["life", "sense", "paint", "ground", "adapt", "touch", "recede"]) expect(all).not.toContain(`glass/${name}.ts`);
    expect(all).not.toContain("utils/pop-out.ts");
    // Nor this, for scroll bars that take room.
    expect(all).not.toContain("utils/veil.ts");
    // Only WebKit ever asks for this one.
    expect(all).not.toContain("glass/own.ts");
  });

  it("has no lens in it for a component that is not made of glass", () => {
    for (const name of ["switch", "slider"]) {
      const own = [...reached(path.join(src, `components/${name}/index.ts`))].map((file) => path.relative(src, file));
      expect(own).toContain("utils/liquid-drop.ts");
      expect(own).not.toContain("glass/attach.ts");
    }
  });
});
