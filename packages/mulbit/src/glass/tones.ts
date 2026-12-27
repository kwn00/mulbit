/**
 * What glass makes of the light that comes through it.
 *
 * It does not lay one colour over everything, as a translucent background does. How much it adds or takes
 * away depends on how bright the spot behind it is: in light glass the dark is lifted until black letters
 * can be read on it and the bright passes almost as it is, and dark glass does the same the other way round.
 * That is what keeps the colours behind it alive. The numbers are for sRGB from 0 to 1.
 */
export type Tone =
  /** `gain * colour + add(brightness)`: light glass. */
  | { kind: "lift"; saturate: number; gain: number; add: readonly number[] }
  /** `gain(brightness) * colour + add`, and only then more vivid, which keeps deep colours free of grey: dark glass. */
  | { kind: "dim"; saturate: number; gain: readonly number[]; add: number }
  /** `share(brightness) * tint`: coloured glass, darker over what is dark. `tint` is a CSS colour. */
  | { kind: "ramp"; tint: string; share: readonly number[] };

export type Rgb = readonly [number, number, number];
export type Scheme = "light" | "dark";

const lift = (saturate: number, gain: number, ...add: number[]): Tone => ({ kind: "lift", saturate, gain, add });
const dim = (saturate: number, add: number, ...gain: number[]): Tone => ({ kind: "dim", saturate, gain, add });
const ramp = (tint: string): Tone => ({ kind: "ramp", tint: `var(--mulbit-color-bg-${tint}-solid)`, share: [0.62, 0.71, 0.78, 0.84, 0.89, 0.93, 0.97, 1] });
const both = (tone: Tone) => ({ light: tone, dark: tone });

// Black is lifted as far as black letters need it. From a quarter of the brightness up nothing is added to what real glass does.
const LIGHT = lift(1.12, 0.85, 0.46, 0.338, 0.326, 0.308, 0.306, 0.306, 0.25, 0.13);
const DARK = dim(1.15, 0.07, 0.74, 0.74, 0.665, 0.65, 0.55, 0.445, 0.415, 0.385);

/** One for each material and scheme. `test/unit/contrast.test.ts` holds them to what can be read on them. */
export const TONES = {
  thin: { light: LIGHT, dark: DARK },
  regular: { light: LIGHT, dark: DARK },
  thick: {
    light: lift(1.2, 0.54, 0.715, 0.65, 0.61, 0.59, 0.54, 0.48, 0.45, 0.42),
    dark: dim(1.2, 0.075, 0.59, 0.58, 0.48, 0.465, 0.395, 0.315, 0.295, 0.275),
  },
  clear: both(lift(1, 1, 0.09, 0.11, 0.1, 0.09, 0.085, 0.07, 0.045, 0)),
  brand: both(ramp("brand")),
  critical: both(ramp("critical")),
  neutral: {
    light: dim(1.15, 0.045, 0.34, 0.33, 0.31, 0.28, 0.24, 0.2, 0.165, 0.14),
    dark: lift(1.1, 0.2, 0.79, 0.79, 0.79, 0.79, 0.79, 0.79, 0.78, 0.77),
  },
} as const satisfies Record<string, Record<Scheme, Tone>>;

export type ToneName = keyof typeof TONES;

/** How much of the brightness comes from red, green and blue. */
export const LUMA: Rgb = [0.2126, 0.7152, 0.0722];
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Reads a table the way `feFunc type="table"` does. */
function lookUp(table: readonly number[], at: number): number {
  const place = clamp(at) * (table.length - 1);
  const below = Math.min(table.length - 2, Math.floor(place));
  return table[below]! + (table[below + 1]! - table[below]!) * (place - below);
}

/** The same sum as the filter does, for the tests. `tint` stands for the colour of a `ramp`. */
export function toneOf(tone: Tone, colour: Rgb, tint: Rgb = [0, 0, 0]): Rgb {
  const brightness = colour.reduce((sum, channel, i) => sum + channel * LUMA[i]!, 0);
  if (tone.kind === "ramp") return tint.map((channel) => channel * lookUp(tone.share, brightness)) as unknown as Rgb;
  if (tone.kind === "lift") return saturated(colour, tone.saturate).map((channel) => clamp(channel * tone.gain + lookUp(tone.add, brightness))) as unknown as Rgb;
  return saturated(colour.map((channel) => clamp(channel * lookUp(tone.gain, brightness) + tone.add)) as unknown as Rgb, tone.saturate);
}

/** `feColorMatrix type="saturate"`. */
function saturated(colour: Rgb, amount: number): Rgb {
  const grey = 0.213 * colour[0] + 0.715 * colour[1] + 0.072 * colour[2];
  return colour.map((channel) => clamp(grey + (channel - grey) * amount)) as unknown as Rgb;
}

/** The name of the filter for a tone. CSS picks it by the theme around the pane. */
const toneId = (name: ToneName, scheme: Scheme): string => `mulbit-tone-${name}-${scheme}`;

/** From 0, as clear as it gets, to 1, as good as solid. In the middle everything can be read on everything. */
export const TINTING = "--mulbit-glass-tinting";

/** The materials the reader can make clearer. */
export type Clearable = "thin" | "regular" | "thick";

const CLEAR_LIGHT = lift(1.12, 0.85, 0.306, 0.306, 0.306, 0.306, 0.306, 0.306, 0.25, 0.13);
const CLEAR_DARK = dim(1.15, 0.07, 0.76, 0.76, 0.74, 0.72, 0.7, 0.68, 0.66, 0.64);
/** Those at their clearest: the colours of the page come through as they are, and nobody sees to it that text can be read. */
const CLEAREST: Record<Clearable, Record<Scheme, Tone>> = {
  thin: { light: CLEAR_LIGHT, dark: CLEAR_DARK },
  regular: { light: CLEAR_LIGHT, dark: CLEAR_DARK },
  thick: {
    light: lift(1.16, 0.7, 0.45, 0.45, 0.445, 0.44, 0.43, 0.4, 0.34, 0.27),
    dark: dim(1.18, 0.075, 0.7, 0.7, 0.67, 0.63, 0.57, 0.5, 0.46, 0.43),
  },
};
/** Steps from there to the tone as it is. A filter knows no number that CSS could change. */
const CLEARER = 10;

/** How many steps clearer the glass is to be. 0 is as it is; towards the full tint a veil is laid over it in CSS. */
export const clearnessOf = (tinting: string): number => Math.max(0, Math.round((1 - 2 * (tinting.trim() === "" ? 0.5 : Number(tinting) || 0)) * CLEARER));

const clearerId = (name: Clearable, scheme: Scheme, step: number) => `${toneId(name, scheme)}-clear-${step}`;
const between = (from: number, to: number, share: number) => Math.round((from + (to - from) * share) * 1e4) / 1e4;

/** The tone `step` steps clearer, up to 10. */
export function clearerTone(name: Clearable, scheme: Scheme, step: number): Tone {
  const from: Tone = TONES[name][scheme];
  const to = CLEAREST[name][scheme];
  const share = step / CLEARER;
  const saturate = (one: { saturate: number }, other: { saturate: number }) => between(one.saturate, other.saturate, share);
  const list = (one: readonly number[], other: readonly number[]) => one.map((value, i) => between(value, other[i]!, share));
  if (from.kind === "lift" && to.kind === "lift") return { kind: "lift", saturate: saturate(from, to), gain: between(from.gain, to.gain, share), add: list(from.add, to.add) };
  if (from.kind === "dim" && to.kind === "dim") return { kind: "dim", saturate: saturate(from, to), gain: list(from.gain, to.gain), add: between(from.add, to.add, share) };
  return from;
}

/** The filters of a tone that is `step` steps clearer, one for each theme. */
export const clearerTones = (name: Clearable, step: number): Shape[] =>
  (["light", "dark"] as const).map((scheme) => filterOf(clearerId(name, scheme, step), clearerTone(name, scheme, step)));

/** What picks the one for the theme around the pane. Each of the two variables is empty in the other theme, and unset in its own. */
export const pickClearer = (name: Clearable, step: number): string =>
  (["light", "dark"] as const).map((scheme) => `var(--mulbit-material-in-${scheme}, url("#${clearerId(name, scheme, step)}"))`).join(" ");

/** An SVG element as plain data: its name, its attributes and what is in it. */
export type Shape = readonly [name: string, attributes: Readonly<Record<string, string | number>>, ...children: Shape[]];

const grey = `${LUMA.join(" ")} 0 0`;
const brightness = (values: readonly number[]): Shape[] => [
  ["feColorMatrix", { in: "SourceGraphic", values: `${grey} ${grey} ${grey} 0 0 0 0 1` }],
  [
    "feComponentTransfer",
    { result: "map" },
    ...["R", "G", "B"].map((channel): Shape => [`feFunc${channel}`, { type: "table", tableValues: values.join(" ") }]),
  ],
];
const vivid = (from: string, saturate: number): Shape => ["feColorMatrix", { in: from, type: "saturate", values: saturate, result: "vivid" }];

function steps(tone: Tone): Shape[] {
  switch (tone.kind) {
    case "lift":
      return [
        ...brightness(tone.add),
        ...(tone.saturate === 1 ? [] : [vivid("SourceGraphic", tone.saturate)]),
        ["feComposite", { in: tone.saturate === 1 ? "SourceGraphic" : "vivid", in2: "map", operator: "arithmetic", k2: tone.gain, k3: 1 }],
      ];
    case "dim":
      // Alpha is cut off at 1, so `k4` only adds to the colours.
      return [...brightness(tone.gain), ["feComposite", { in: "SourceGraphic", in2: "map", operator: "arithmetic", k1: 1, k4: tone.add, result: "dim" }], vivid("dim", tone.saturate)];
    case "ramp":
      return [...brightness(tone.share), ["feFlood", { "flood-color": tone.tint, result: "tint" }], ["feComposite", { in: "map", in2: "tint", operator: "arithmetic", k1: 1 }]];
  }
}

const filterOf = (id: string, tone: Tone): Shape => [
  "filter",
  { id, x: 0, y: 0, width: 1, height: 1, "color-interpolation-filters": "sRGB" },
  ...steps(tone),
];

/**
 * All tones as SVG filters. Each stands in the theme it is made for, so that a colour a page has changed
 * for its theme is the colour of the glass too.
 */
export const toneFilters = (): Shape[] =>
  (["light", "dark"] as const).map((scheme) => [
    "g",
    { "data-mulbit-theme": scheme },
    ...(Object.keys(TONES) as ToneName[]).map((name) => filterOf(toneId(name, scheme), TONES[name][scheme])),
  ]);

/** How many filters it takes from light to dark. */
export const TONE_STEPS = 24;

/** The name of `toneBetween`. */
export const betweenId = (name: Clearable, step: number, clearer = 0): string => `mulbit-tone-${name}-${step}-of-${TONE_STEPS}${clearer ? `-clear-${clearer}` : ""}`;

/** The filter that is `step` of `TONE_STEPS` on the way from the light tone to the dark one, for a pane that turns. `clearer` as in `clearerTone`. */
export function toneBetween(name: Clearable, step: number, clearer = 0): Shape {
  const [light, dark] = [clearerTone(name, "light", clearer), clearerTone(name, "dark", clearer)];
  const share = step / TONE_STEPS;
  const named = (list: Shape[], result: string) =>
    list.map(([element, attributes, ...children], i): Shape => [element, i === list.length - 1 ? { ...attributes, result } : attributes, ...children]);
  return [
    "filter",
    { id: betweenId(name, step, clearer), x: 0, y: 0, width: 1, height: 1, "color-interpolation-filters": "sRGB" },
    ...named(steps(light), "light"),
    ...named(steps(dark), "dark"),
    ["feComposite", { in: "light", in2: "dark", operator: "arithmetic", k2: 1 - share, k3: share }],
  ];
}
