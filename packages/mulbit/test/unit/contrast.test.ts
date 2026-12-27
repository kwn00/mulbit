import path from "node:path";
import { expect, it } from "vitest";
import { readTokens } from "../../scripts/lib/tokens.ts";

type Rgb = [number, number, number];
type Theme = "light" | "dark";

const tokens = new Map(
  readTokens(path.join(import.meta.dirname, "../../tokens"))
    .flatMap((file) => file.tokens)
    .map((token) => [token.id, token]),
);

function read(id: string, theme: Theme): { rgb: Rgb; alpha: number } {
  const value = tokens.get(id)?.resolved[theme];
  const match = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(value ?? "");
  if (!match) throw new Error(`${id} is not a hex colour: ${value}`);
  const at = (i: number) => Number.parseInt(match[1]!.slice(i, i + 2), 16);
  return { rgb: [at(0), at(2), at(4)], alpha: match[2] ? Number.parseInt(match[2], 16) / 255 : 1 };
}

const over = (top: { rgb: Rgb; alpha: number }, below: Rgb): Rgb =>
  top.rgb.map((channel, i) => channel * top.alpha + below[i]! * (1 - top.alpha)) as Rgb;

function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((channel) => {
    const share = channel / 255;
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: Rgb, b: Rgb): number {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (high + 0.05) / (low + 0.05);
}

/**
 * Blurring and bending only mix the colours of a page. So the worst that can be behind a pane is one of
 * the corners of the colour space, or a point halfway, and what is readable on all of them is anywhere.
 */
const PAGE: Rgb[] = [0, 128, 255].flatMap((r) => [0, 128, 255].flatMap((g) => [0, 128, 255].map((b): Rgb => [r, g, b])));

const number = (id: string, mode: string) => Number.parseFloat(tokens.get(id)!.resolved[mode]!);

/** What `brightness() saturate()` makes of a colour. */
function filtered([r, g, b]: Rgb, material: string, theme: Theme): Rgb {
  const amount = ["brand", "critical", "neutral"].includes(material) ? "tinted" : material;
  const k = number(`material.brightness.${material === "neutral" ? "neutral" : amount}`, theme);
  const s = number(`material.saturate.${amount}`, "default");
  const row = (own: number, weights: Rgb) =>
    Math.min(255, Math.max(0, k * [r, g, b].reduce((sum, channel, i) => sum + channel * (weights[i]! * (1 - s) + (i === own ? s : 0)), 0)));
  const weights: Rgb = [0.213, 0.715, 0.072];
  return [row(0, weights), row(1, weights), row(2, weights)];
}

/** The colour of a pane over a page of one colour. */
const pane = (material: string, theme: Theme, page: Rgb): Rgb =>
  over(read(`material.tint.${material}`, theme), filtered(page, material, theme));

const THEMES: Theme[] = ["light", "dark"];

const onGlass: Array<[material: string, text: string, least: number]> = [
  ["thin", "color.fg.on-glass", 4.5],
  ["regular", "color.fg.on-glass", 4.5],
  ["regular", "color.fg.on-glass-muted", 4.5],
  ["thick", "color.fg.on-glass", 7],
  ["thick", "color.fg.on-glass-muted", 4.5],
  ...["brand", "informative", "positive", "warning", "critical"].flatMap((tone): Array<[string, string, number]> => [
    ["regular", `color.fg.${tone}-contrast`, 4.5],
    ["thick", `color.fg.${tone}-contrast`, 4.5],
  ]),
  ["brand", "color.fg.on-brand-solid", 4.5],
  ["critical", "color.fg.on-critical-solid", 4.5],
  ["neutral", "color.fg.on-neutral-solid", 4.5],
];

it.each(THEMES.flatMap((theme) => onGlass.map((row) => [theme, ...row] as const)))(
  "%s: %s glass carries %s at %s:1 whatever is behind it",
  (theme, material, text, least) => {
    for (const page of PAGE) expect(ratio(read(text, theme).rgb, pane(material, theme, page))).toBeGreaterThanOrEqual(least);
  },
);

const FLAT = ["color.bg.on-glass-weak", "color.bg.on-glass-weak-pressed", "color.bg.on-glass-raised"];
it.each(THEMES.flatMap((theme) => FLAT.map((fill) => [theme, fill] as const)))(
  "%s: text on %s stays readable on regular and thick glass",
  (theme, fill) => {
    for (const material of ["regular", "thick"])
      for (const page of PAGE)
        expect(ratio(read("color.fg.on-glass", theme).rgb, over(read(fill, theme), pane(material, theme, page)))).toBeGreaterThanOrEqual(4.5);
  },
);

it.each(THEMES)("%s: media text on clear glass is readable with the dim behind it", (theme) => {
  const dimmed = over(read("material.dim", theme), [255, 255, 255]);
  // Large text and icons: the dim is a compromise between the photo and the words.
  expect(ratio(read("color.fg.on-media", theme).rgb, pane("clear", theme, dimmed))).toBeGreaterThanOrEqual(3);
});

const PAGES = ["color.bg.layer-default", "color.bg.layer-floating", "color.bg.layer-basement"];
const TEXT = ["neutral", "neutral-muted", "neutral-subtle", "placeholder", "brand", "informative", "positive", "warning", "critical"];
it.each(THEMES.flatMap((theme) => TEXT.map((text) => [theme, text] as const)))("%s: fg.%s is readable on every page colour", (theme, text) => {
  for (const page of PAGES) expect(ratio(read(`color.fg.${text}`, theme).rgb, read(page, theme).rgb)).toBeGreaterThanOrEqual(4.5);
});

it.each(THEMES)("%s: what is written in an empty field is readable", (theme) => {
  for (const page of PAGES) {
    const field = over(read("color.bg.on-glass-weak", theme), read(page, theme).rgb);
    expect(ratio(read("color.fg.placeholder", theme).rgb, field)).toBeGreaterThanOrEqual(4.5);
  }
});

const TONES = ["brand", "informative", "positive", "warning", "critical"];
it.each(THEMES.flatMap((theme) => TONES.map((tone) => [theme, tone] as const)))("%s: %s fills carry their text", (theme, tone) => {
  for (const state of ["", "-pressed"]) {
    expect(ratio(read(`color.fg.on-${tone}-solid`, theme).rgb, read(`color.bg.${tone}-solid${state}`, theme).rgb)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(read(`color.fg.${tone}-contrast`, theme).rgb, read(`color.bg.${tone}-weak${state}`, theme).rgb)).toBeGreaterThanOrEqual(4.5);
  }
});

it.each(THEMES)("%s: the focus ring stands out from every page colour", (theme) => {
  for (const page of PAGES) expect(ratio(read("color.stroke.focus-ring", theme).rgb, read(page, theme).rgb)).toBeGreaterThanOrEqual(3);
});
