import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { FOCUS_RING_TRANSITION, focusRing, text, touchTarget } from "./utils/index.ts";

const { color, dimension, duration, easing, radius, scale } = vars;

const SIZE = "var(--mulbit-avatar-size)";
/** The letters grow with the reader's, but no further than two of them have room for. A page that gives them a size of its own has that. */
const letters = { fontSize: `min(var(--mulbit-avatar-step), var(--mulbit-avatar-letters, ${SIZE} * .46))` };

const size = (side: string, corner: string, badge: string, step: Parameters<typeof text>[0]) => {
  const { fontSize, ...rest } = text(step, "semibold");
  const style = {
    "--mulbit-avatar-size": side,
    "--mulbit-avatar-corner": corner,
    "--mulbit-avatar-badge": badge,
    "--mulbit-avatar-step": fontSize,
    ...rest,
  };
  return { root: style, group: style };
};

/** Leaves out a circle of this radius around a point. The half pixel keeps its edge smooth. */
const hole = (reach: string, x: string, y: string) =>
  `radial-gradient(circle calc(${reach} + 2px) at ${x} ${y}, #0000 calc(100% - .5px), #000)`;
const badgeHole = (x: string) => hole("var(--mulbit-avatar-badge) / 2", x, "calc(100% - var(--mulbit-avatar-badge) / 2 + var(--mulbit-avatar-badge-shift))");
const nextHole = (x: string) => hole("var(--mulbit-avatar-size) / 2", x, "50%");

export default defineSlotRecipe({
  name: "avatar",
  description: "사람이나 모임을 나타내는 사진입니다. 사진이 없으면 글자나 아이콘을 보여줍니다.",
  slots: ["root", "frame", "image", "fallback", "badge", "group", "rest"],
  base: {
    root: {
      position: "relative",
      display: "inline-flex",
      flexShrink: 0,
      width: "var(--mulbit-avatar-size)",
      height: "var(--mulbit-avatar-size)",
      padding: 0,
      border: 0,
      borderRadius: "var(--mulbit-avatar-radius)",
      background: "none",
      color: "inherit",
      ...letters,
      verticalAlign: "middle",
      userSelect: "none",
      "&:is(a,button)": {
        ...focusRing(),
        ...touchTarget(),
        cursor: "pointer",
        textDecoration: "none",
        transition: `scale ${duration.press} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
        _active: { scale: scale.pressSink },
      },
      // In a group each lies under the next one, which is cut out of it: there is no ring that would
      // have to have the colour of what is behind.
      ".mulbit-avatar__group > &:not(:last-child)": {
        mask: nextHole("calc(var(--mulbit-avatar-size) * 1.25)"),
        "[dir=rtl] &": { mask: nextHole("calc(var(--mulbit-avatar-size) * -.25)") },
        "&:focus-visible": { mask: "none", zIndex: 1 },
      },
      ".mulbit-avatar__group > * + &": { marginInlineStart: "calc(var(--mulbit-avatar-size) * -.25)" },
    },
    frame: {
      position: "relative",
      display: "grid",
      placeItems: "center",
      width: "100%",
      height: "100%",
      overflow: "hidden",
      borderRadius: "inherit",
      color: color.fg.neutralMuted,
      background: color.bg.neutralWeak,
      _after: {
        content: '""',
        position: "absolute",
        inset: 0,
        borderRadius: "inherit",
        boxShadow: `inset 0 0 0 1px ${color.stroke.neutralSubtle}`,
        pointerEvents: "none",
        _forcedColors: { border: "1px solid CanvasText" },
      },
    },
    image: {
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      objectFit: "cover",
      transition: `opacity ${duration.d4} ${easing.standard}`,
      "&:is([data-loading],[data-error])": { opacity: 0 },
    },
    fallback: {
      display: "grid",
      placeItems: "center",
      width: "100%",
      height: "100%",
      whiteSpace: "nowrap",
      lineHeight: 1,
      "& > svg": { width: "58%", height: "58%" },
      // The next one covers a quarter of it, so it moves into the middle of what is left.
      ".mulbit-avatar__group > :not(:last-child) &": { translate: "-11% 0", "[dir=rtl] &": { translate: "11% 0" } },
    },
    badge: {
      position: "absolute",
      insetBlockEnd: "calc(var(--mulbit-avatar-badge-shift) * -1)",
      insetInlineEnd: "calc(var(--mulbit-avatar-badge-shift) * -1)",
      display: "grid",
      width: "var(--mulbit-avatar-badge)",
      height: "var(--mulbit-avatar-badge)",
      borderRadius: radius.full,
      "& > *": { display: "block", width: "100%", height: "100%", borderRadius: "inherit" },
      // Icons keep a twelfth of their box free on every side.
      "& > svg": { scale: "1.2" },
      // Often nothing but a colour.
      _forcedColors: { forcedColorAdjust: "none" },
    },
    // The next one lies over a quarter of the circle.
    group: { "--mulbit-avatar-letters": `max(11px, ${SIZE} * .375)`, ...letters, display: "inline-flex", alignItems: "center", verticalAlign: "middle", isolation: "isolate" },
    rest: {
      display: "grid",
      placeItems: "center",
      flexShrink: 0,
      lineHeight: 1,
      minWidth: "var(--mulbit-avatar-size)",
      height: "var(--mulbit-avatar-size)",
      // From three digits on it grows into a pill.
      paddingInline: ".4em",
      marginInlineStart: "calc(var(--mulbit-avatar-size) * -.25)",
      borderRadius: radius.full,
      color: color.fg.neutralMuted,
      background: color.bg.neutralWeak,
      boxShadow: `inset 0 0 0 1px ${color.stroke.neutralSubtle}`,
      fontVariantNumeric: "tabular-nums",
      _forcedColors: { border: "1px solid CanvasText" },
    },
  },
  variants: {
    size: {
      xsmall: size(dimension.x6, radius.r2, dimension.x2, "t1"),
      small: size(dimension.x8, radius.r2_5, dimension.x2_5, "t2"),
      medium: size(dimension.x10, radius.r3, dimension.x3_5, "t4"),
      large: size(dimension.x14, radius.r4, dimension.x4_5, "t6"),
      xlarge: size("80px", radius.r6, dimension.x6, "t9"),
    },
    shape: {
      circle: { root: { "--mulbit-avatar-radius": radius.full, "--mulbit-avatar-badge-shift": "0px" } },
      squircle: {
        root: {
          "--mulbit-avatar-radius": "var(--mulbit-avatar-corner)",
          "--mulbit-avatar-badge-shift": dimension.x0_5,
          // The true curve needs a longer run than a round corner to look as round.
          "@supports (corner-shape: squircle)": {
            "--mulbit-avatar-radius": "calc(var(--mulbit-avatar-corner) * 1.25)",
            cornerShape: "squircle",
          },
        },
        frame: { cornerShape: "inherit", _after: { cornerShape: "inherit" } },
      },
    },
    badged: {
      true: {
        frame: {
          mask: badgeHole("calc(100% - var(--mulbit-avatar-badge) / 2 + var(--mulbit-avatar-badge-shift))"),
          "[dir=rtl] &": { mask: badgeHole("calc(var(--mulbit-avatar-badge) / 2 - var(--mulbit-avatar-badge-shift))") },
        },
      },
    },
  },
  defaultVariants: { size: "medium", shape: "circle" },
});
