import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import { readTokens } from "../../scripts/lib/tokens.ts";
import { GlassSurface } from "../../src/components/glass-surface/index.ts";
import { liesOnGlass } from "../../src/glass/support.ts";
import { expectAccessible } from "./a11y.ts";

it("puts the light and the glass under the content, which is no pane itself", async () => {
  const ref = createRef<HTMLDivElement>();
  render(
    <GlassSurface ambient ref={ref} material="thick" className="mine" data-testid="pane">
      <p>물가 산책</p>
    </GlassSurface>,
  );
  const host = screen.getByTestId("pane");
  expect(ref.current).toBe(host);
  expect(host).toHaveClass("mine", "mulbit-ambience__host--shape_rounded");
  // Its own filter would hide the page from the light.
  expect(host).not.toHaveClass("mulbit-glass");
  expect(host).toHaveTextContent("물가 산책");
  const [light, pane, content] = host.children;
  expect(light).toHaveAttribute("aria-hidden", "true");
  expect(pane).toHaveClass("mulbit-glass--material_thick");
  expect(pane).toHaveAttribute("aria-hidden", "true");
  expect(content).toHaveTextContent("물가 산책");
  await expectAccessible();
});

it("is an ordinary pane without it", () => {
  render(<GlassSurface render={<a href="#lake">호수</a>} />);
  const link = screen.getByRole("link", { name: "호수" });
  expect(link).toHaveClass("mulbit-glass");
  expect(link.querySelector("[aria-hidden]")).toBeNull();
});

it("is drawn on the server", () => {
  expect(renderToString(<GlassSurface ambient>호수</GlassSurface>)).toContain("mulbit-ambience__light");
});

it("counts what lies on it as on glass, as it does in a pane", () => {
  const css = readFileSync(path.join(import.meta.dirname, "../../css/styles.css"), "utf8");
  // Whatever a recipe says of its component on glass.
  expect(css.match(/(?<!\()\.mulbit-glass \./g)).toBeNull();
  expect(css).toContain(":is(.mulbit-glass, .mulbit-on-glass) .mulbit-text--tone_neutral");

  render(
    <>
      <GlassSurface ambient data-testid="ambient">
        <GlassSurface data-testid="on" />
        <GlassSurface ambient data-testid="twice" />
      </GlassSurface>
      <GlassSurface data-testid="alone" />
    </>,
  );
  const paneOf = (name: string) => screen.getByTestId(name).querySelector(":scope > .mulbit-glass")!;
  expect(liesOnGlass(paneOf("ambient"))).toBe(false);
  expect(liesOnGlass(screen.getByTestId("alone"))).toBe(false);
  expect(liesOnGlass(screen.getByTestId("on"))).toBe(true);
  expect(liesOnGlass(paneOf("twice"))).toBe(true);
});

it("makes less of the light the more of a colour a light page has, and leaves a dark one alone", () => {
  const css = readFileSync(path.join(import.meta.dirname, "../../css/recipes/ambience.css"), "utf8");
  const tokens = readTokens(path.join(import.meta.dirname, "../../tokens")).flatMap((file) => file.tokens);
  const token = (name: string, theme: "light" | "dark") => Number(tokens.find(({ id }) => id === `material.ambience.${name}`)!.resolved[theme]);
  const vivid = (theme: "light" | "dark", much: string) => {
    const [plain, coloured] = [token("saturate-plain", theme), token("saturate-coloured", theme)];
    const rule = css.split(`[data-over]${much && `[data-coloured="${much}"]`}) {`)[1]!.split("}")[0]!;
    // In between it says which share of the way it goes.
    const share = /\* ([\d.]+)\)/.exec(rule)?.[1] ?? (rule.includes("saturate-coloured") ? 1 : 0);
    return plain + (coloured - plain) * Number(share);
  };
  const steps = ["", "little", "some", "strong"];
  const light = steps.map((step) => vivid("light", step));
  expect(light).toEqual([...light].sort((one, other) => other - one));
  // A page with a breath of colour keeps most of it, and one that has a colour does not glow.
  expect(light[1]! / light[0]!).toBeGreaterThan(0.8);
  expect(light[3]).toBeLessThanOrEqual(1.5);
  expect(new Set(steps.map((step) => vivid("dark", step)))).toEqual(new Set([vivid("dark", "")]));
});
