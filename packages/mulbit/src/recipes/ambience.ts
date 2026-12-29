import { vars } from "../generated/vars.ts";
import { defineSlotRecipe, type StyleObject } from "../recipe/define.ts";
import { corners, oldSafari, whenPlain } from "./utils/index.ts";

const { color, duration, easing, material, radius, shadow } = vars;

/**
 * How far round the pane the light is gathered. It is seen in less of that. A side that ends at the edge of the
 * window reaches no further than that: some browsers bring in colours from the other side otherwise.
 */
const REACH = "112px";
const reach = (side: "top" | "right" | "bottom" | "left") => `var(--mulbit-ambience-${side}, ${REACH})`;
type Steps = ReadonlyArray<readonly [at: number, share: number]>;

/** The same from either side. Places are px from the edge of the pane, those outside of it below 0. */
const across = (to: "right" | "bottom", steps: Steps) => {
  const [near, far] = to === "right" ? [reach("left"), reach("right")] : [reach("top"), reach("bottom")];
  const stop = (share: number, at: string) => `rgb(0 0 0 / ${share}%) ${at}`;
  const there = steps.map(([at, share]) => stop(share, `calc(${near} + ${at}px)`));
  const back = steps.toReversed().map(([at, share]) => stop(share, `calc(100% - ${far} - ${at}px)`));
  return `linear-gradient(to ${to}, ${[...there, ...back].join(", ")})`;
};
/** Nothing far outside, some beside the pane, and most in it. */
const FALL: Steps = [[-44, 0], [-30, 8], [-16, 27], [-3, 54], [8, 90]];
/** In the middle of the pane, far from every edge, the page itself shows through. */
const CALM: Steps = [[16, 100], [44, 60], [92, 10]];
/** Not the short form: with variables in it, Lightning CSS cannot write it out for browsers that only know the prefixed one. */
const mask: StyleObject = {
  maskImage: [across("right", FALL), across("bottom", FALL), across("right", CALM), across("bottom", CALM)].join(", "),
  maskComposite: "intersect, intersect, add, add",
};

/**
 * How vivid the light is. Beside a white or grey page it has been mixed with that and is pale. Over a picture it is not,
 * nor where the page has a colour itself, or may have one that nobody can read: that would glow. The more of one it has,
 * the less is made of it. A dark page is dark enough whatever its colour is.
 */
const VIVID = "--mulbit-ambience-vivid";
const { saturatePlain, saturateColoured } = material.ambience;
const coloured = (share: number): StyleObject => ({ [VIVID]: `calc(${saturatePlain} + (${saturateColoured} - ${saturatePlain}) * ${share})` });

const off: StyleObject = { display: "none" };
const shaded: StyleObject = { "--mulbit-glass-shadow": shadow.glassBar };

/**
 * Large panes take in the light of what is beside them. A pane sees only what is right behind it, so the light is
 * a layer of its own: larger than the pane, beneath it, and strongly blurred. What the pane shows of it is light on
 * its surface, and what reaches out from under it is colour in its shadow. A pane that lay around it would hide the
 * page from it, so the glass is a layer as well and the element that holds both is no pane.
 */
export default defineSlotRecipe({
  name: "ambience",
  description: "큰 유리에 옆의 색이 번지게 하는 빛입니다.",
  slots: ["host", "light", "pane"],
  base: {
    host: {
      position: "relative",
      isolation: "isolate",
      color: color.fg.onGlass,
      [VIVID]: material.ambience.saturate,
      "&[data-calm]": { [VIVID]: material.ambience.saturateCalm },
      "&:has(> [data-over])": { [VIVID]: saturatePlain },
      "&:has(> [data-over][data-coloured=little])": coloured(0.25),
      "&:has(> [data-over][data-coloured=some])": coloured(0.6),
      "&:has(> [data-over][data-coloured=strong])": { [VIVID]: saturateColoured },
    },
    light: {
      position: "absolute",
      inset: 0,
      zIndex: -2,
      pointerEvents: "none",
      // What reaches out of it is only painted then, and gives the page no scroll bars.
      contain: "layout",
      _before: {
        content: '""',
        position: "absolute",
        inset: (["top", "right", "bottom", "left"] as const).map((side) => `calc(${reach(side)} * -1)`).join(" "),
        backdropFilter: `blur(${material.ambience.blur}) saturate(var(${VIVID})) brightness(${material.ambience.brightness})`,
        transition: `backdrop-filter ${duration.d8} ${easing.standard}`,
        ...mask,
        ...oldSafari("ambience"),
      },
      ...whenPlain(off),
      ":where(.mulbit-glass) &": off,
      _forcedColors: off,
    },
    pane: {
      position: "absolute",
      inset: "var(--mulbit-ambience-pane, 0)",
      zIndex: -1,
      borderRadius: "inherit",
      cornerShape: "inherit",
      // The colour of what is around it takes the place of the shadow. Only over text it needs both.
      "--mulbit-glass-shadow": shadow.none,
      "--mulbit-glass-depth": shadow.none,
      '&[data-over="text"]': { "--mulbit-glass-shadow": shadow.glassBar },
      // Where there is no light, there is a shadow.
      ...whenPlain(shaded),
    },
  },
  variants: {
    shape: {
      none: {},
      rounded: { host: { ...corners(radius.r6) } },
      pill: { host: { borderRadius: radius.full } },
    },
  },
  defaultVariants: { shape: "none" },
});
