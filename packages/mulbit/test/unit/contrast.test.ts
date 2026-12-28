import path from "node:path";
import { expect, it } from "vitest";
import { readTokens } from "../../scripts/lib/tokens.ts";
import { DIMMER, LIGHTER, STRONGER } from "../../src/glass/adapt.ts";
import { DARK, LIGHT } from "../../src/glass/ground.ts";
import { clearerTone, type Tone, type ToneName, toneOf, TONES } from "../../src/glass/tones.ts";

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
 * Blurring and bending only mix the colours of a page, so what is readable on every colour is readable on
 * every page. The tones are not straight lines, so it is not enough to look at the corners of the cube.
 */
const STEPS = Array.from({ length: 12 }, (_, i) => Math.round((i * 255) / 11));
const PAGE: Rgb[] = STEPS.flatMap((r) => STEPS.flatMap((g) => STEPS.map((b): Rgb => [r, g, b])));

const number = (id: string, mode: string) => Number.parseFloat(tokens.get(id)!.resolved[mode]!);

/** What `brightness() saturate()` makes of a colour, and each of them cuts off what is too much. */
function filtered(page: Rgb, material: string, theme: Theme): Rgb {
  const amount = ["brand", "critical", "neutral"].includes(material) ? "tinted" : material;
  const k = number(`material.brightness.${material === "neutral" ? "neutral" : amount}`, theme);
  const s = number(`material.saturate.${amount}`, "default");
  const cut = (value: number) => Math.min(255, Math.max(0, value));
  const [r, g, b] = page.map((channel) => cut(channel * k)) as Rgb;
  const grey = 0.213 * r + 0.715 * g + 0.072 * b;
  return [r, g, b].map((channel) => cut(grey + (channel - grey) * s)) as Rgb;
}

/** The colour of a pane over a page of one colour, in browsers that run SVG filters and in the others. */
const PATHS = {
  tone(material: string, theme: Theme, page: Rgb): Rgb {
    const tone: Tone = TONES[material as ToneName][theme];
    const part = (rgb: Rgb) => rgb.map((channel) => channel / 255) as Rgb;
    const tint = tone.kind === "ramp" ? part(read(`color.bg.${tone.tint.match(/bg-(\w+)-solid/)![1]}-solid`, theme).rgb) : undefined;
    return toneOf(tone, part(page), tint).map((channel) => channel * 255) as Rgb;
  },
  css: (material: string, theme: Theme, page: Rgb): Rgb => over(read(`material.tint.${material}`, theme), filtered(page, material, theme)),
} as const;
type Path = keyof typeof PATHS;

const THEMES: Theme[] = ["light", "dark"];
const WAYS = (Object.keys(PATHS) as Path[]).flatMap((path) => THEMES.map((theme) => [path, theme] as const));

/**
 * What a pane of that theme can lie over at rest. A small one turns when it lies over anything else, as soon as it
 * has seen it (`src/glass/adapt.ts`).
 */
const keeps = (theme: Theme) => ([r, g, b]: Rgb): boolean => {
  const brightness = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return theme === "light" ? brightness >= DARK : brightness <= LIGHT;
};

const least = (text: Rgb, under: (page: Rgb) => Rgb, pages: readonly Rgb[] = PAGE): number => {
  let worst = Infinity;
  for (const page of pages) worst = Math.min(worst, ratio(text, under(page)));
  return worst;
};

const COLOURED = ["brand", "informative", "positive", "warning", "critical"];
/**
 * What glass promises to letters while nobody presses it. `anything` holds without a script and for panes of any
 * size, `its own ground` for what looks at the ground and turns with it.
 */
type Ground = "anything" | "its own ground";
const onGlass: Array<[material: string, text: string, least: number, ground: Ground]> = [
  ...["thin", "regular", "thick"].map((material): [string, string, number, Ground] => [material, "color.fg.on-glass", 4.5, "anything"]),
  ["regular", "color.fg.on-glass-muted", 3, "anything"],
  ["thick", "color.fg.on-glass-muted", 4.5, "anything"],
  ...COLOURED.flatMap((tone): Array<[string, string, number, Ground]> => [
    ["regular", `color.fg.${tone}-contrast`, 3, "its own ground"],
    ["thick", `color.fg.${tone}-contrast`, 4.5, "anything"],
  ]),
  ["brand", "color.fg.on-brand-solid", 4.5, "anything"],
  ["critical", "color.fg.on-critical-solid", 4.5, "anything"],
  ["neutral", "color.fg.on-neutral-solid", 4.5, "anything"],
];

it.each(WAYS.flatMap((way) => onGlass.map((row) => [...way, ...row] as const)))(
  "%s, %s: %s glass carries %s at %s:1 over %s",
  (path, theme, material, text, needed, ground) => {
    const pages = ground === "anything" ? PAGE : PAGE.filter(keeps(theme));
    expect(least(read(text, theme).rgb, (page) => PATHS[path](material, theme, page), pages)).toBeGreaterThanOrEqual(needed);
  },
);

it.each(WAYS)("%s, %s: the chosen segment of a row on thick glass is readable", (path, theme) => {
  const row = (page: Rgb) => over(read("color.bg.on-glass-weak", theme), PATHS[path]("thick", theme, page));
  expect(least(read("color.fg.on-glass", theme).rgb, (page) => over(read("material.drop.mark-on-glass", theme), row(page)))).toBeGreaterThanOrEqual(4.5);
});

it.each(WAYS)("%s, %s: the chosen item of a bar is readable on its mark, whatever lies under the bar", (path, theme) => {
  for (const mark of ["material.drop.mark-on-pane", "color.bg.on-glass-selected"]) {
    expect(least(read("color.fg.on-glass", theme).rgb, (page) => over(read(mark, theme), PATHS[path]("regular", theme, page)))).toBeGreaterThanOrEqual(4.5);
  }
});

/** The bars, and the sidebar. */
const MARKS = [
  ["regular", "material.drop.mark-on-pane", "material.drop.mark-edge"],
  ["regular", "color.bg.on-glass-selected", "material.drop.mark-edge"],
  ["thick", "color.bg.on-glass-selected", "color.stroke.on-glass-selected"],
] as const;
it.each(WAYS.flatMap((way) => MARKS.map((mark) => [...way, ...mark] as const)))("%s, %s: on %s glass the edge of %s is seen, whatever lies under the bar", (path, theme, material, fill, edge) => {
  for (const page of PAGE) {
    const glass = PATHS[path](material, theme, page);
    const mark = over(read(fill, theme), glass);
    const brightness = (0.2126 * page[0] + 0.7152 * page[1] + 0.0722 * page[2]) / 255;
    const vivid = (Math.max(...page) - Math.min(...page)) / 255;
    // On the strongest colours there are, the grey is seen by not being one as well.
    expect(ratio(over(read(edge, theme), mark), glass)).toBeGreaterThanOrEqual(vivid > 0.8 ? 1.3 : 1.4);
    // Where it has none, over a page like any other, the shade alone is enough, and quiet.
    if (theme === "light" && brightness >= DIMMER[0]) expect(ratio(mark, glass)).toBeGreaterThanOrEqual(1.12);
    if (theme === "dark" && brightness <= LIGHTER[0] && vivid <= STRONGER[0]) expect(ratio(mark, glass)).toBeGreaterThanOrEqual(1.25);
  }
});

const FLAT = ["color.bg.on-glass-weak", "color.bg.on-glass-weak-pressed", "color.bg.on-glass-raised"];
it.each(WAYS.flatMap((way) => FLAT.map((fill) => [...way, fill] as const)))("%s, %s: text on %s stays readable on thick glass, and large text on regular glass", (path, theme, fill) => {
  for (const [material, needed] of [["regular", 3], ["thick", 4.5]] as const) {
    expect(least(read("color.fg.on-glass", theme).rgb, (page) => over(read(fill, theme), PATHS[path](material, theme, page)))).toBeGreaterThanOrEqual(needed);
  }
});

it.each(WAYS)("%s, %s: media text on clear glass is readable with the dim behind it", (path, theme) => {
  const dimmed = over(read("material.dim", theme), [255, 255, 255]);
  // Large text and icons: the dim is a compromise between the photo and the words.
  expect(ratio(read("color.fg.on-media", theme).rgb, PATHS[path]("clear", theme, dimmed))).toBeGreaterThanOrEqual(3);
});

it("keeps to the colours of real glass where nothing has to be lifted", () => {
  const near = (material: ToneName, theme: Theme, page: Rgb, glass: Rgb, by: number) =>
    PATHS.tone(material, theme, page).forEach((channel, i) => expect(Math.abs(channel - glass[i]!), `${material} ${page}`).toBeLessThanOrEqual(by));
  near("regular", "light", [230, 195, 0], [254, 244, 78], 3);
  near("regular", "light", [230, 230, 230], [250, 250, 250], 2);
  near("regular", "light", [255, 255, 255], [250, 250, 250], 2);
  near("regular", "dark", [0, 0, 0], [18, 18, 18], 2);
  near("regular", "dark", [0, 107, 147], [0, 93, 130], 12);
  near("thick", "light", [133, 30, 48], [232, 176, 184], 12);
  near("clear", "light", [87, 144, 193], [109, 168, 214], 4);
  // A film that has been dimmed.
  near("clear", "light", [36, 36, 36], [64, 64, 64], 2);
});

/** Real light glass: `0.85 * colour + 78`, which ends at 250. */
const real = (grey: number) => Math.min(250, 0.85 * grey + 78);

it("lifts black no further than black letters need, and is as clear as real glass from a quarter of the brightness up", () => {
  for (const material of ["thin", "regular"] as const) {
    const grey = (value: number) => PATHS.tone(material, "light", [value, value, value])[0];
    expect(grey(0)).toBeGreaterThanOrEqual(116);
    expect(grey(0)).toBeLessThanOrEqual(118);
    for (let value = 64; value <= 230; value += 8) expect(Math.abs(grey(value) - real(value)), `${material} ${value}`).toBeLessThanOrEqual(8);
    // Without the filters it is a colour laid over the page, which cannot follow a bent line. It stays near it.
    expect(PATHS.css(material, "light", [0, 0, 0])[0]).toBeLessThanOrEqual(118);
    for (let value = 96; value <= 255; value += 8) expect(Math.abs(PATHS.css(material, "light", [value, value, value])[0] - real(value)), `css ${material} ${value}`).toBeLessThanOrEqual(20);
  }
});

it("gets clearer step by step, down to the black of real glass, when the reader asks for it", () => {
  for (const scheme of THEMES) {
    for (const name of ["thin", "regular", "thick"] as const) {
      expect(clearerTone(name, scheme, 0)).toEqual(TONES[name][scheme]);
      const black = [0, 5, 10].map((step) => toneOf(clearerTone(name, scheme, step), [0, 0, 0])[0]);
      const white = [0, 5, 10].map((step) => toneOf(clearerTone(name, scheme, step), [1, 1, 1])[0]);
      // Less light is added to what is dark, and less is taken from what is bright.
      expect(white[2]! - black[2]!).toBeGreaterThan(white[1]! - black[1]!);
      expect(white[1]! - black[1]!).toBeGreaterThan(white[0]! - black[0]!);
    }
  }
  expect(toneOf(clearerTone("regular", "light", 10), [0, 0, 0])[0] * 255).toBeCloseTo(78, 0);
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

it.each(THEMES.flatMap((theme) => COLOURED.map((tone) => [theme, tone] as const)))("%s: %s fills carry their text", (theme, tone) => {
  for (const state of ["", "-pressed"]) {
    expect(ratio(read(`color.fg.on-${tone}-solid`, theme).rgb, read(`color.bg.${tone}-solid${state}`, theme).rgb)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(read(`color.fg.${tone}-contrast`, theme).rgb, read(`color.bg.${tone}-weak${state}`, theme).rgb)).toBeGreaterThanOrEqual(4.5);
  }
});

it.each(THEMES)("%s: the focus ring stands out from every page colour", (theme) => {
  for (const page of PAGES) expect(ratio(read("color.stroke.focus-ring", theme).rgb, read(page, theme).rgb)).toBeGreaterThanOrEqual(3);
});
