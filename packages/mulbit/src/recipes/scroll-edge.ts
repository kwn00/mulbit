import { vars } from "../generated/vars.ts";
import { defineSlotRecipe, type StyleObject } from "../recipe/define.ts";
import { whenPlain } from "./utils/index.ts";

const { color, duration, easing, material } = vars;

const PAGE = `var(--mulbit-scroll-edge, ${color.bg.layerDefault})`;
/** Towards the edge of the screen. Every distance below is counted from the end that lies in the page. */
const TO = "var(--mulbit-edge-to)";

/** How much of the page's colour lies over what passes beneath, in percent by the distance from that end. */
export const FOG = [[0, 0], [4, 1], [9, 5], [14, 10], [20, 17], [25, 24], [31, 31], [36, 36], [42, 43], [47, 48], [53, 55], [58, 62], [63, 68], [69, 74], [77, 80], [85, 84], [95, 87], [110, 89]] as const;
/** The same for the shade over dark content. It is even almost to the end of the bar. */
export const DIM = [[0, 0], [8, 3], [14, 10], [20, 24], [25, 37], [36, 53], [42, 64], [47, 74], [55, 88], [64, 97], [70, 100]] as const;

const fade = (steps: ReadonlyArray<readonly [at: number, share: number]>) =>
  `linear-gradient(${TO}, ${steps.map(([at, share]) => `rgb(0 0 0 / ${share}%) ${at}px`).join(", ")})`;

/** What is under it is sharp up to where the blur begins. Each layer blurs what those before it have left. */
const blur = (amount: string, from: number, to: number): StyleObject => ({
  backdropFilter: `blur(${amount})`,
  mask: `linear-gradient(${TO}, transparent ${from}px, #000 ${to}px)`,
});

/** On beneath the glass of a sidebar that the bar stands beside. There may be one on either side, each with its width. */
const beneath = (side: "start" | "end") => `calc(var(--mulbit-sidebar-${side}, 0px) * -1)`;
const cover: StyleObject = { content: '""', position: "absolute", inset: 0 };
const turn = `opacity ${duration.d8} ${easing.standard}`;
const line = (stroke: string) => `0 var(--mulbit-edge-line) 0 ${stroke}`;

/** Where nothing may shine through, a band of the page itself with a line where it ends. */
const band: StyleObject = {
  _before: { display: "none" },
  _after: { opacity: 1, background: PAGE, mask: "none", boxShadow: line(color.stroke.neutralMuted) },
};
const plain: StyleObject = {
  ...whenPlain(band),
  _forcedColors: {
    _before: { display: "none" },
    _after: { opacity: 1, background: "Canvas", mask: "none", border: "0 solid CanvasText", borderBlockWidth: "var(--mulbit-edge-border)" },
  },
};
const short: StyleObject = { ...whenPlain({ "--mulbit-edge-reach": "0px" }), _forcedColors: { "--mulbit-edge-reach": "0px" } };

export default defineSlotRecipe({
  name: "scroll-edge",
  description: "떠 있는 바 아래로 지나가는 내용을 흐리고 페이지의 색으로 묻습니다.",
  slots: ["root", "layer", "veil"],
  base: {
    // No opacity, mask or filter on the root: its layers would lose sight of the page.
    root: {
      position: "absolute",
      insetInline: 0,
      zIndex: -1,
      pointerEvents: "none",
      "&[data-beside~=start]": { insetInlineStart: beneath("start") },
      "&[data-beside~=end]": { insetInlineEnd: beneath("end") },
    },
    layer: {
      ...cover,
      opacity: "var(--mulbit-scrolled, 0)",
      ...whenPlain({ display: "none" }),
      _forcedColors: { display: "none" },
    },
    veil: {
      ...cover,
      // A bar on which nothing is written needs none of it before the page has scrolled, and says so with the last one.
      opacity: "max(var(--mulbit-scrolled, 0), var(--mulbit-edge-least, 0) * var(--mulbit-edge-rest, 1))",
      transition: `--mulbit-edge-least ${duration.d8} ${easing.standard}`,
      "[data-over-bright] > &": { "--mulbit-edge-least": material.dissolve.overBright },
      // The band is there from the start over what is not like the page: a dark picture in the light theme, a bright one in the dark.
      "[data-band-over-dark] > &": { "--mulbit-edge-least": `calc(1 - ${material.dissolve.overDark})` },
      "[data-band-over-bright] > &": { "--mulbit-edge-least": material.dissolve.overDark },
      _after: cover,
    },
  },
  variants: {
    side: {
      top: {
        root: { "--mulbit-edge-to": "to top", "--mulbit-edge-line": "1px", "--mulbit-edge-border": "0 1px", top: 0, bottom: "calc(var(--mulbit-edge-reach) * -1)" },
      },
      bottom: {
        root: { "--mulbit-edge-to": "to bottom", "--mulbit-edge-line": "-1px", "--mulbit-edge-border": "1px 0", bottom: 0, top: "calc(var(--mulbit-edge-reach) * -1)" },
      },
    },
    variant: {
      soft: {
        // How far it reaches out over the bar, into the page.
        root: { "--mulbit-edge-reach": "calc(36px + var(--mulbit-edge-further, 0px))", ...short },
        layer: {
          "&:nth-child(1)": blur("1.5px", 8, 36),
          "&:nth-child(2)": blur("2px", 34, 58),
          "&:nth-child(3)": { ...blur("4px", 52, 88), "[data-over-dark] > &": { opacity: 0 } },
        },
        veil: {
          _after: { background: PAGE, mask: fade(FOG), transition: turn },
          // Dark content is not covered with the bright page, but dimmed.
          _before: { ...cover, background: material.dissolve.dim, mask: fade(DIM), opacity: 0, transition: turn },
          "[data-over-dark] > &": {
            _after: { opacity: material.dissolve.overDark },
            _before: { opacity: `calc(1 - ${material.dissolve.overDark})` },
          },
          ...plain,
        },
      },
      hard: {
        root: { "--mulbit-edge-reach": "0px" },
        layer: { "&:nth-child(1)": { backdropFilter: "blur(16px)" }, "&:nth-child(n + 2)": { display: "none" } },
        veil: {
          _after: {
            background: PAGE,
            "@supports (color: color-mix(in srgb, red 50%, blue))": { background: `color-mix(in srgb, ${PAGE} 94%, transparent)` },
            boxShadow: line(color.stroke.neutralWeak),
          },
          ...plain,
        },
      },
    },
  },
  defaultVariants: { side: "top", variant: "soft" },
});
