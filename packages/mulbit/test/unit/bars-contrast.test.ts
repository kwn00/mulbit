import path from "node:path";
import { expect, it } from "vitest";
import { readTokens } from "../../scripts/lib/tokens.ts";
import { BRIGHT, DEEP } from "../../src/glass/adapt.ts";
import { DARK, LIGHT } from "../../src/glass/ground.ts";
import { type Rgb, type Scheme, TONES, toneOf } from "../../src/glass/tones.ts";

/** What stands on glass in the bars and buttons in another way than plain text on a plain pane does. */
const tokens = new Map(
  readTokens(path.join(import.meta.dirname, "../../tokens"))
    .flatMap((file) => file.tokens)
    .map((token) => [token.id, token]),
);
function read(id: string, scheme: Scheme): { rgb: Rgb; alpha: number } {
  const [, hex, alpha] = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(tokens.get(id)!.resolved[scheme]!)!;
  const at = (i: number) => Number.parseInt(hex!.slice(i, i + 2), 16) / 255;
  return { rgb: [at(0), at(2), at(4)], alpha: alpha ? Number.parseInt(alpha, 16) / 255 : 1 };
}
const mix = (a: Rgb, b: Rgb, share: number): Rgb => a.map((channel, i) => channel * share + b[i]! * (1 - share)) as unknown as Rgb;
const over = ({ rgb, alpha }: { rgb: Rgb; alpha: number }, below: Rgb) => mix(rgb, below, alpha);
const luminance = (rgb: Rgb) => {
  const [r, g, b] = rgb.map((share) => (share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4)) as unknown as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: Rgb, b: Rgb) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (high + 0.05) / (low + 0.05);
};

const STEPS = Array.from({ length: 11 }, (_, i) => i / 10);
const PAGE = STEPS.flatMap((r) => STEPS.flatMap((g) => STEPS.map((b): Rgb => [r, g, b])));
const brightness = ([r, g, b]: Rgb) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
/** Darker than this a small pane is dark glass, and brighter than that it is light glass (`src/glass/ground.ts`). */
const keeps = (scheme: Scheme) => (page: Rgb) => (scheme === "light" ? brightness(page) >= DARK : brightness(page) <= LIGHT);

it.each(["light", "dark"] as const)("%s: the chosen item of the dock can be read on its shade", (scheme) => {
  const shade = read("material.drop.mark-on-pane", scheme);
  const ink = read("color.fg.on-glass", scheme).rgb;
  const on = (page: Rgb) => over(shade, toneOf(TONES.regular[scheme], page));
  // Small letters, and over any spot: a lamp in a picture of the night lies under dark glass, as all of it is dark.
  for (const page of PAGE) expect(ratio(ink, on(page))).toBeGreaterThanOrEqual(4.5);
  // The icon, as in the recipe: `--mulbit-dock-accent`.
  const accent = mix(read("color.fg.brand-contrast", scheme).rgb, ink, 0.78);
  for (const page of PAGE.filter(keeps(scheme))) expect(ratio(accent, on(page))).toBeGreaterThanOrEqual(3);
  // Both have livelier ones only while all of the ground is as bright, or as dark, as that.
  const [icon, label] = ["on-glass-brand", "brand-contrast"].map((name) => read(`color.fg.${name}`, scheme).rgb) as [Rgb, Rgb];
  for (const page of PAGE.filter((each) => (scheme === "light" ? brightness(each) >= BRIGHT[1] : brightness(each) <= DEEP[1]))) {
    expect(ratio(icon, on(page))).toBeGreaterThanOrEqual(3);
    expect(ratio(label, on(page))).toBeGreaterThanOrEqual(4.5);
  }
});

it.each([
  ["brand", 230],
  ["critical", 195],
] as const)("letters with a breath of %s can be read on glass of that colour", (tone, light) => {
  for (const scheme of ["light", "dark"] as const) {
    const fill = read(`color.bg.${tone}-solid`, scheme).rgb;
    // As in the glass recipe: the colour with so much white light added.
    const ink = fill.map((channel) => Math.min(1, channel + light / 255)) as unknown as Rgb;
    for (const page of PAGE) expect(ratio(ink, toneOf(TONES[tone][scheme], page, fill))).toBeGreaterThanOrEqual(4.5);
  }
});
