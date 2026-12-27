import { defineRecipe, type StyleObject } from "../recipe/define.ts";
import { literalFilters } from "../generated/filters.ts";
import { vars } from "../generated/vars.ts";
import { FOCUS_RING_TRANSITION, focusRing } from "./utils/focus-ring.ts";

const { material, color, shadow, radius, duration, easing, scale } = vars;

/** Glass turned solid: no blur, no bend, a real edge. The edge is a shadow, as the outline is the focus ring's. */
const solid = {
  backdropFilter: "none",
  background: "var(--mulbit-glass-solid)",
  boxShadow: "var(--mulbit-glass-shadow), inset 0 0 0 1px var(--mulbit-glass-edge)",
  "&::before": { display: "none" },
};

/**
 * Safari before 18 knows the filter only with its prefix, and there it does not read variables.
 * It gets the same values written out. View transitions came with the same version, and asking for them
 * keeps the question as it is: Lightning CSS adds the prefix to one for `backdrop-filter` itself.
 */
const oldSafari = (name: keyof typeof literalFilters) => ({
  "@supports (-webkit-backdrop-filter:blur(1px)) and (not (view-transition-name:none))": {
    "@media not (prefers-contrast: more)": {
      WebkitBackdropFilter: literalFilters[name].light,
      ':where([data-mulbit-theme="dark"]) &': { WebkitBackdropFilter: literalFilters[name].dark },
      "@media (prefers-color-scheme: dark)": {
        ':where(:root:not([data-mulbit-theme="light"])) &': { WebkitBackdropFilter: literalFilters[name].dark },
      },
    },
  },
});

const pane = (name: "clear" | "thin" | "regular" | "thick") => ({
  "--mulbit-glass-tint": material.tint[name],
  "--mulbit-glass-blur": material.blur[name],
  "--mulbit-glass-brightness": material.brightness[name],
  "--mulbit-glass-saturate": material.saturate[name],
  ...(name === "thick" ? {} : { _lens: { "--mulbit-glass-blur": material.blurLens[name] } }),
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
    ":where(.mulbit-glass) &": {
      "--mulbit-glass-tint": fill,
      "--mulbit-glass-shadow": shadow.none,
      "--mulbit-glass-inner": "transparent",
      "--mulbit-glass-rim-opacity": ".35",
      backdropFilter: "none",
      ...more,
    },
  },
});

const tinted = (name: "brand" | "critical" | "neutral", ink: string, fill: string) => ({
  "--mulbit-glass-tint": material.tint[name],
  "--mulbit-glass-blur": material.blur.tinted,
  "--mulbit-glass-brightness": material.brightness[name === "neutral" ? "neutral" : "tinted"],
  "--mulbit-glass-saturate": material.saturate.tinted,
  "--mulbit-glass-solid": fill,
  "--mulbit-glass-edge": "transparent",
  "--mulbit-glass-rim-opacity": ".55",
  "--mulbit-glass-inner": "#ffffff2e",
  color: ink,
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
    "--mulbit-glass-solid": color.bg.layerFloating,
    "--mulbit-glass-edge": color.stroke.neutralWeak,
    "--mulbit-glass-rim-opacity": "1",
    "--mulbit-glass-inner": material.glow.inner,
    "--mulbit-glass-shadow": shadow.glassControl,
    position: "relative",
    isolation: "isolate",
    border: 0,
    color: color.fg.onGlass,
    background: "var(--mulbit-glass-tint)",
    // The blur comes first. After the lens it would run into its transparent edge.
    backdropFilter:
      "blur(var(--mulbit-glass-blur)) var(--mulbit-glass-lens) brightness(var(--mulbit-glass-brightness)) saturate(var(--mulbit-glass-saturate))",
    boxShadow: `var(--mulbit-glass-shadow), 0 0 0 .5px ${material.rim.line}, inset 0 0 10px var(--mulbit-glass-inner)`,
    "&::before": {
      content: '""',
      position: "absolute",
      inset: 0,
      zIndex: 1,
      padding: "1.25px",
      borderRadius: "inherit",
      pointerEvents: "none",
      opacity: "var(--mulbit-glass-rim-opacity)",
      // Light enters at the top left and leaves at the bottom right.
      background: `conic-gradient(from 315deg, ${material.rim.bright}, ${material.rim.bright} 30deg, ${material.rim.dim} 95deg, ${material.rim.dim} 130deg, ${material.rim.bright} 185deg, ${material.rim.dim} 245deg, ${material.rim.dim} 300deg, ${material.rim.bright})`,
      mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
    },
    "@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px)))": solid,
    "@media (prefers-reduced-transparency: reduce), (prefers-contrast: more)": solid,
    // No heavier than the media query, for the same reason as `nested`.
    ':where([data-mulbit-transparency="reduced"]) &, &:where([data-mulbit-transparency="reduced"])': solid,
    // Shadows are left out there. The rim is still a ring of the right shape, so it becomes the edge.
    _forcedColors: {
      ...solid,
      background: "Canvas",
      "&::before": { display: "block", background: "CanvasText", opacity: 1, forcedColorAdjust: "none" },
    },
  },
  variants: {
    material: {
      clear: { ...pane("clear"), "--mulbit-glass-solid": "#1c2127", "--mulbit-glass-inner": "#ffffff1f", color: color.fg.onMedia },
      thin: pane("thin"),
      regular: pane("regular"),
      thick: pane("thick"),
      brand: tinted("brand", color.fg.onBrandSolid, color.bg.brandSolid),
      critical: tinted("critical", color.fg.onCriticalSolid, color.bg.criticalSolid),
      neutral: tinted("neutral", color.fg.onNeutralSolid, color.bg.neutralSolid),
    },
    elevation: {
      flat: { "--mulbit-glass-shadow": shadow.none },
      control: { "--mulbit-glass-shadow": shadow.glassControl },
      bar: { "--mulbit-glass-shadow": shadow.glassBar },
      floating: { "--mulbit-glass-shadow": shadow.glassFloating },
    },
    shape: {
      none: {},
      rounded: { borderRadius: radius.r6 },
      pill: { borderRadius: radius.full },
    },
    /** It answers a press: it swells a little and lights up where it was touched. */
    interactive: {
      true: {
        ...focusRing(),
        cursor: "pointer",
        userSelect: "none",
        // A gradient cannot fade, but a registered number can grow it out of the point that was touched.
        backgroundImage: `radial-gradient(circle at var(--mulbit-glass-x, 50%) var(--mulbit-glass-y, 50%), ${material.glow.press}, transparent calc(var(--mulbit-glass-glow) * 75%))`,
        transition: `scale ${duration.morph} ${easing.liquid}, --mulbit-glass-glow ${duration.press} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
        _active: { scale: scale.pressLift, "--mulbit-glass-glow": 1 },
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
