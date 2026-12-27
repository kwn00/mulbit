import { defineRecipe, type StyleObject } from "../recipe/define.ts";
import { vars } from "../generated/vars.ts";
import { corners } from "./utils/corners.ts";
import { FOCUS_RING_TRANSITION, focusRing } from "./utils/focus-ring.ts";
import { litFromWithin } from "./utils/lit-glass.ts";
import { oldSafari } from "./utils/old-safari.ts";

const { material, color, shadow, radius, duration, easing, scale } = vars;

const THICKNESS = "var(--mulbit-glass-thickness)";
/** How clear the reader wants it: 0, .5 is as it is, 1. */
const TINTING = "var(--mulbit-glass-tinting, .5)";

/** The blur grows with the thickness of the glass, goes down as it gets clearer, and comes with it when it appears. */
const blur = `blur(calc(var(--mulbit-glass-frost, var(--mulbit-glass-blur)) * (1 + ${THICKNESS} * var(--mulbit-glass-scatter)) * (.7 + ${TINTING} * .6) * var(--mulbit-glass-presence, 1)))`;

/**
 * Clearer than usual there is less of the tint, and beyond the middle more and more of the solid colour lies over it.
 * Coloured glass keeps its tint (`least` of 1): white letters stand on it.
 */
const tintOf = (tint: string, least = 0.53): StyleObject => ({
  "--mulbit-glass-tint": tint,
  "@supports (color: color-mix(in srgb, red 50%, blue))": {
    "--mulbit-glass-tint": `color-mix(in srgb, var(--mulbit-glass-solid) calc(max(0, ${TINTING} - .5) * 170%), color-mix(in srgb, ${tint} calc(min(1, ${least} + ${TINTING} * ${((1 - least) * 2).toFixed(2)}) * 100%), transparent))`,
  },
});

/** Less transparency: frost, through which only colours are seen. */
const frosted: StyleObject = { "--mulbit-glass-tinting": ".65", "--mulbit-glass-frost": material.blur.frosted };

/** More contrast: as good as black or white, with an edge of the other one. */
const contrasting: StyleObject = {
  "--mulbit-glass-tinting": "1",
  "--mulbit-glass-frost": material.blur.frosted,
  boxShadow: `var(--mulbit-glass-shadow), inset 0 0 0 2px var(--mulbit-glass-contrast)`,
  "&::before": { display: "none" },
};

/** The window is not in front: no shadow and no shine, and what is written on it steps back too. */
const receded: StyleObject = {
  "--mulbit-glass-shine": "saturate(.75) brightness(.95)",
  color: color.fg.onGlassMuted,
  boxShadow: `0 0 transparent, 0 0 transparent, 0 0 transparent, 0 0 transparent, 0 0 transparent, 0 0 0 .5px var(--mulbit-glass-line), inset 0 0 transparent, inset 0 0 transparent`,
  "&::before": { opacity: "calc(var(--mulbit-glass-rim-opacity) * .3)" },
};

/** Glass turned solid: no blur, no bend, a real edge. The edge is a shadow, as the outline is the focus ring's. */
const solid = {
  backdropFilter: "none",
  background: "var(--mulbit-glass-solid)",
  boxShadow: "var(--mulbit-glass-shadow), inset 0 0 0 1px var(--mulbit-glass-edge)",
  "&::before": { display: "none" },
};

/**
 * Where the browser runs SVG filters, one of them gives the glass its colour, and nothing is laid over it. The
 * light on the rim is in them too, except on a pane that is too large for a map as fine as that line.
 */
const seenThrough = (blur: keyof typeof material.blurLens, tone: keyof typeof material.tone): StyleObject => ({
  _lens: {
    "--mulbit-glass-blur": material.blurLens[blur],
    "--mulbit-glass-scatter": blur === "clear" ? "0" : "2",
    "--mulbit-glass-tone": `var(--mulbit-glass-lens) var(--mulbit-glass-tone-step, ${material.tone[tone]})`,
    ...tintOf("transparent"),
    "--mulbit-glass-shade": "transparent",
    "--mulbit-glass-inner": "transparent",
    "&:not([data-lens=bend])": { "--mulbit-glass-rim-opacity": "0" },
  },
});

const pane = (name: "clear" | "thin" | "regular" | "thick") => ({
  ...tintOf(material.tint[name]),
  "--mulbit-glass-blur": material.blur[name],
  "--mulbit-glass-brightness": `calc(${material.brightness[name]} + (1 - ${material.brightness[name]}) * max(0, 1 - ${TINTING} * 2) * .6)`,
  "--mulbit-glass-saturate": material.saturate[name],
  ...seenThrough(name, name),
  ...oldSafari(name),
});

/**
 * Glass that lies in glass sees only the pane around it and never the page, so it could bend nothing.
 * It becomes a flat fill by itself, whoever puts it there. The pane around it adds no weight to the
 * selector: without layers a component could not change what it is made of any more.
 */
const nested = <Material extends string>(name: Material, fill: string, more: StyleObject = {}) => ({
  material: name,
  css: {
    // A pane that is a layer under what lies on it is in the same element, and is not meant.
    ":where(.mulbit-glass) &, :where(.mulbit-on-glass) &:where(:not(.mulbit-ambience__pane))": {
      "--mulbit-glass-tint": fill,
      "--mulbit-glass-shadow": shadow.none,
      "--mulbit-glass-depth": shadow.none,
      "--mulbit-glass-inner": "transparent",
      "--mulbit-glass-rim-opacity": ".35",
      backdropFilter: "none",
      ...more,
    },
  },
});

/**
 * The glass sees what it lies over (`src/glass/adapt.ts`). A page full of text calls for much more shadow than an even
 * light ground, but a caption or two for hardly more. The number of shadows is the same everywhere, or one could not
 * run into the other.
 */
const over: StyleObject = {
  "&:where([data-over])": {
    "--mulbit-glass-shadow": `0 0 transparent, 0 14px 34px 3px rgb(0 0 0 / calc(${material.shade.overPlain} + var(--mulbit-glass-text, 0) * var(--mulbit-glass-text, 0) * ${material.shade.overText}))`,
    "&:where([data-calm])": { "--mulbit-glass-halo": `0 6px 10px -2px ${material.glow.below}` },
  },
};

/**
 * Letters on coloured glass have a breath of its colour: the tint with as much white light added as it takes
 * to read them on the glass at its brightest.
 */
const inkOf = (fill: string, light: number): StyleObject => {
  // No brighter than white: a screen with more colours than sRGB would show what is beyond that as a colour of its own.
  const channels = ["r", "g", "b"].map((channel) => `min(255, ${channel} + ${light})`).join(" ");
  return { "@supports (color: rgb(from red r g b))": { color: `rgb(from ${fill} ${channels})` } };
};

const tinted = (name: "brand" | "critical" | "neutral", ink: string, fill: string, more: StyleObject = {}) => ({
  ...tintOf(material.tint[name], 1),
  "--mulbit-glass-blur": material.blur.tinted,
  "--mulbit-glass-brightness": material.brightness[name === "neutral" ? "neutral" : "tinted"],
  "--mulbit-glass-saturate": material.saturate.tinted,
  "--mulbit-glass-solid": fill,
  "--mulbit-glass-edge": "transparent",
  "--mulbit-glass-rim-opacity": ".75",
  "--mulbit-glass-inner": "#ffffff14",
  "--mulbit-lit-color": "#ffffff33",
  color: ink,
  ...more,
  ...seenThrough("tinted", name),
  ...oldSafari(name === "neutral" ? "neutral" : "tinted"),
});

/**
 * The pane every glass component is made of. The filter is on the element itself and not on a layer
 * inside it, because an element that fades cuts what is in it off from the page behind.
 *
 * `::before` belongs to the glass (its lit rim). `::after` is free for the component.
 */
export default defineRecipe({
  name: "glass",
  description: "뒤를 흐리고 굴절시키는 판. 모든 유리 컴포넌트의 바탕입니다.",
  base: {
    // The lens of a pane around this one must not be inherited.
    "--mulbit-glass-lens": "",
    "--mulbit-glass-light": "",
    "--mulbit-glass-shine": "var(--mulbit-glass-light)",
    "--mulbit-glass-tone-step": "initial",
    "--mulbit-glass-frost": "initial",
    // A guess, until the pane has been measured (`src/glass/attach.ts`): 0 for a button, 1 for what fills a phone.
    "--mulbit-glass-thickness": "0",
    "--mulbit-glass-scatter": ".6",
    // Empty while no light of a touch is on it.
    "--mulbit-glass-gain": "",
    "--mulbit-glass-bloom": "0 0 transparent",
    // Light that has gone through the glass and falls out below it.
    "--mulbit-glass-halo": "0 0 transparent",
    "--mulbit-lit-color": material.glow.press,
    "--mulbit-lit-gain": ".9",
    // Light enters at the top left and leaves at the bottom right.
    "--mulbit-glass-rim": `conic-gradient(from 315deg, ${material.rim.bright}, ${material.rim.dim} 90deg, ${material.rim.bright} 180deg, ${material.rim.dim} 270deg, ${material.rim.bright})`,
    // Every browser knows these two. With a lens three SVG filters take their place.
    "--mulbit-glass-tone": "brightness(var(--mulbit-glass-brightness)) saturate(var(--mulbit-glass-saturate))",
    "--mulbit-glass-solid": color.bg.layerFloating,
    "--mulbit-glass-edge": color.stroke.neutralWeak,
    // The edge for readers who want more contrast.
    "--mulbit-glass-contrast": color.fg.onGlass,
    "--mulbit-glass-rim-opacity": "1",
    "--mulbit-glass-inner": material.glow.inner,
    "--mulbit-glass-shade": material.rim.shade,
    "--mulbit-glass-line": material.rim.line,
    "--mulbit-glass-shadow": shadow.glassControl,
    "--mulbit-glass-depth": `0 calc(${THICKNESS} * 20px) calc(${THICKNESS} * 60px) rgb(0 0 0 / calc(${THICKNESS} * ${material.depth}))`,
    position: "relative",
    isolation: "isolate",
    border: 0,
    color: color.fg.onGlass,
    background: "var(--mulbit-glass-tint)",
    // The blur comes first. After the lens it would run into its transparent edge.
    backdropFilter: `${blur} var(--mulbit-glass-gain) var(--mulbit-glass-tone) var(--mulbit-glass-shine)`,
    boxShadow: `var(--mulbit-glass-bloom), var(--mulbit-glass-halo), var(--mulbit-glass-shadow), var(--mulbit-glass-depth), 0 0 0 .5px var(--mulbit-glass-line), inset 0 0 4px var(--mulbit-glass-shade), inset 0 0 10px var(--mulbit-glass-inner)`,
    // Over pictures its edge has a dark hair around it, and over what is of one colour the light on it is enough.
    "&:where([data-over])": { "--mulbit-glass-line": "transparent" },
    "&::before": {
      content: '""',
      position: "absolute",
      inset: 0,
      zIndex: 1,
      padding: "1px",
      borderRadius: "inherit",
      cornerShape: "inherit",
      pointerEvents: "none",
      opacity: "var(--mulbit-glass-rim-opacity)",
      background: "var(--mulbit-glass-rim)",
      mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
    },
    // The attribute comes with the first change of the window. Before that nothing about the rim is to be seen changing.
    ':where([data-mulbit-window]) &:not([data-lit])::before': { transition: `opacity ${duration.enter} ${easing.standard}` },
    ...litFromWithin,
    // Neither is heavier than a media query, for the same reason as `nested`.
    ':where([data-mulbit-window="inactive"]) &': receded,
    "@media (prefers-reduced-transparency: reduce)": frosted,
    ':where([data-mulbit-transparency="reduced"]) &, &:where([data-mulbit-transparency="reduced"])': frosted,
    "@media (prefers-contrast: more)": contrasting,
    ':where([data-mulbit-contrast="more"]) &, &:where([data-mulbit-contrast="more"])': contrasting,
    "@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px)))": solid,
    ':where([data-mulbit-transparency="none"]) &, &:where([data-mulbit-transparency="none"])': solid,
    // Nothing behind a pane is filtered on paper, and white letters would stand on white.
    "@media print": solid,
    // Shadows are left out there. The rim is still a ring of the right shape, so it becomes the edge.
    _forcedColors: {
      ...solid,
      background: "Canvas",
      "&::before": { display: "block", background: "CanvasText", opacity: 1, forcedColorAdjust: "none" },
    },
  },
  variants: {
    material: {
      clear: { ...pane("clear"), "--mulbit-glass-solid": "#1c2127", "--mulbit-glass-contrast": color.fg.onMedia, "--mulbit-glass-inner": "#ffffff1f", "--mulbit-glass-line": "#00000014", "--mulbit-lit-color": "#ffffff59", "--mulbit-lit-gain": ".15", color: color.fg.onMedia },
      thin: pane("thin"),
      regular: pane("regular"),
      thick: pane("thick"),
      brand: tinted("brand", color.fg.onBrandSolid, color.bg.brandSolid, inkOf(color.bg.brandSolid, 230)),
      critical: tinted("critical", color.fg.onCriticalSolid, color.bg.criticalSolid, inkOf(color.bg.criticalSolid, 195)),
      neutral: tinted("neutral", color.fg.onNeutralSolid, color.bg.neutralSolid),
    },
    elevation: {
      flat: { "--mulbit-glass-shadow": shadow.none, "--mulbit-glass-depth": shadow.none },
      control: { "--mulbit-glass-shadow": shadow.glassControl, ...over },
      bar: { "--mulbit-glass-shadow": shadow.glassBar, ...over },
      floating: { "--mulbit-glass-shadow": shadow.glassFloating, "--mulbit-glass-thickness": ".5" },
    },
    shape: {
      none: {},
      rounded: { ...corners(radius.r6) },
      pill: { borderRadius: radius.full },
    },
    /** It answers a touch: it lights up from where it was touched, swells, and gives way (`src/glass/touch.ts`). */
    interactive: {
      true: {
        ...focusRing(),
        cursor: "pointer",
        userSelect: "none",
        transition: `scale ${duration.morph} ${easing.liquid}, ${FOCUS_RING_TRANSITION}`,
        // Until the script is there, and for glass that wears the class names alone.
        _active: { scale: scale.pressLift },
      },
    },
  },
  compoundVariants: [
    nested("clear", color.bg.onGlassWeak, { "--mulbit-glass-solid": color.bg.neutralWeak, color: color.fg.onGlass }),
    nested("thin", color.bg.onGlassRaised),
    nested("regular", color.bg.onGlassRaised),
    nested("thick", color.bg.onGlassRaised),
    nested("brand", color.bg.brandSolid),
    nested("critical", color.bg.criticalSolid),
    nested("neutral", color.bg.neutralSolid),
  ],
  defaultVariants: { material: "regular", elevation: "control", shape: "none" },
});
