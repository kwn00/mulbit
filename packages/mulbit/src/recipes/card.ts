import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { corners } from "./utils/corners.ts";
import { FOCUS_RING_TRANSITION, focusRing, text } from "./utils/index.ts";

const { color, dimension, duration, easing, lineHeight, radius, scale, shadow } = vars;

const padding = (room: string, corner: string, gap: string) => ({
  root: { "--mulbit-card-padding": room, "--mulbit-card-radius": corner, gap },
});
/** A corner of a picture in it, in the same shape as the card's. */
const corner = (radius: string) => `calc(${radius} * var(--mulbit-corner-reach))`;
const SHAPE = "var(--mulbit-corner-shape)";
/** A card is large, so it gives way half as much as a button does. */
const sink = `calc((1 + ${scale.pressSink}) / 2)`;

export default defineSlotRecipe({
  name: "card",
  description: "한 가지 대상에 대한 내용과 행동을 하나로 묶는 면입니다.",
  slots: ["root", "header", "heading", "title", "description", "trailing", "body", "footer", "media"],
  base: {
    root: {
      position: "relative",
      display: "flex",
      flexDirection: "column",
      minWidth: 0,
      padding: "var(--mulbit-card-padding)",
      border: 0,
      ...corners("var(--mulbit-card-radius)"),
      "&:is(a,button)": {
        ...focusRing(),
        appearance: "none",
        width: "100%",
        margin: 0,
        font: "inherit",
        fontFamily: vars.fontFamily.sans,
        color: color.fg.neutral,
        textAlign: "start",
        textDecoration: "none",
        cursor: "pointer",
        userSelect: "none",
        transition: `scale ${duration.press} ${easing.standard}, ${FOCUS_RING_TRANSITION}`,
        // Hovering and pressing tint everything in it, pictures too.
        _after: {
          content: '""',
          position: "absolute",
          inset: 0,
          zIndex: 1,
          borderRadius: "inherit",
          cornerShape: "inherit",
          pointerEvents: "none",
          background: color.bg.transparent,
          transition: `background-color ${duration.color} ${easing.standard}`,
        },
        _hover: { _after: { background: color.bg.transparentPressed } },
        _active: { scale: sink, _after: { background: color.bg.transparentPressed } },
        _disabled: { cursor: "not-allowed" },
      },
    },
    header: { display: "flex", alignItems: "flex-start", gap: dimension.x3 },
    heading: {
      display: "flex",
      flexDirection: "column",
      flex: "1 1 0",
      gap: dimension.x1,
      minWidth: 0,
      // The longest word of the title stays whole, and a badge beside it ends in an ellipsis before that. The width is nothing but
      // the limit of this minimum, or a title that is an address would leave the badge no room.
      "&:has(+ * > .mulbit-badge__root)": { minWidth: "auto", width: "min(45%, 4.5em)" },
    },
    title: { margin: 0, ...text("t6", "semibold"), wordBreak: "keep-all", overflowWrap: "break-word", textWrap: "pretty" },
    description: {
      margin: 0,
      ...text("t4"),
      color: color.fg.neutralMuted,
      wordBreak: "keep-all",
      overflowWrap: "break-word",
      textWrap: "pretty",
      _onGlass: { color: color.fg.onGlassMuted },
    },
    // As high as the first line of the title: whatever stands in it is centred on that line and moves nothing.
    trailing: {
      display: "flex",
      alignItems: "center",
      gap: dimension.x1,
      flexShrink: 0,
      height: lineHeight.t6,
      // Only a badge gets narrower. Buttons take what they need.
      "&:has(> .mulbit-badge__root), & > .mulbit-badge__root": { flexShrink: 1, minWidth: 0 },
    },
    // It takes the room that is left, so that the footers of cards in a row line up.
    body: { flex: "1 1 auto", minWidth: 0, ...text("t5"), wordBreak: "keep-all", overflowWrap: "break-word" },
    footer: { display: "flex", alignItems: "center", flexWrap: "wrap", gap: dimension.x2, marginBlockStart: "auto" },
    media: {
      "--mulbit-card-media-inset": "0px",
      position: "relative",
      flexShrink: 0,
      overflow: "hidden",
      aspectRatio: "var(--mulbit-card-media-ratio)",
      borderRadius: corner(`max(${radius.r3}, var(--mulbit-card-radius) - var(--mulbit-card-padding))`),
      cornerShape: SHAPE,
      _after: {
        content: '""',
        position: "absolute",
        inset: 0,
        borderRadius: "inherit",
        cornerShape: "inherit",
        boxShadow: `inset 0 0 0 1px ${color.stroke.neutralSubtle}`,
        pointerEvents: "none",
      },
      "& > :is(img,video,picture), & > picture > img": { display: "block", width: "100%", height: "100%", objectFit: "cover" },
      // Straight in the card it reaches out to the edges, and its corners have the same centre as the card's.
      ".mulbit-card__root > &": {
        "--mulbit-card-media-corner": corner("(var(--mulbit-card-radius) - var(--mulbit-card-media-inset))"),
        // WebKit works out the height of a `ratio` from a width without the margins, and the least height that the content needs
        // from the whole width. The latter counts where the overflow is clipped. Only for a picture, which is out of the flow
        // there: whatever has a height of its own could make it higher than the ratio.
        "@supports (-webkit-nbsp-mode: normal)": {
          "&[style*=media-ratio]:has(> :is(img,video,picture))": { overflow: "clip", "& > :nth-child(1 of img,video,picture)": { position: "absolute", inset: 0 } },
        },
        marginInline: "calc(var(--mulbit-card-media-inset) - var(--mulbit-card-padding))",
        borderRadius: 0,
        "&:first-child": {
          marginBlockStart: "calc(var(--mulbit-card-media-inset) - var(--mulbit-card-padding))",
          borderStartStartRadius: "var(--mulbit-card-media-corner)",
          borderStartEndRadius: "var(--mulbit-card-media-corner)",
        },
        "&:last-child": {
          marginBlockEnd: "calc(var(--mulbit-card-media-inset) - var(--mulbit-card-padding))",
          borderEndStartRadius: "var(--mulbit-card-media-corner)",
          borderEndEndRadius: "var(--mulbit-card-media-corner)",
        },
      },
    },
  },
  variants: {
    variant: {
      solid: {
        root: {
          color: color.fg.neutral,
          background: color.bg.layerDefault,
          boxShadow: `${shadow.s1}, 0 0 0 1px ${color.stroke.neutralSubtle}`,
          // Neither the fill nor the shadow is painted there. Glass has an edge of its own.
          _forcedColors: { border: "1px solid CanvasText" },
          // In a pane it is a quiet field, with corners smaller than those around it.
          _onGlass: { "--mulbit-card-radius": radius.r4, background: color.bg.onGlassWeak, boxShadow: "none" },
        },
      },
      glass: {},
    },
    padding: {
      none: padding("0px", radius.r6, "0px"),
      medium: padding(dimension.x5, radius.r6, dimension.x4),
      large: padding(dimension.x6, radius.r7, dimension.x5),
    },
    mediaInset: {
      true: {
        media: {
          "--mulbit-card-media-inset": dimension.x2,
          ".mulbit-card__root > &": { borderRadius: "var(--mulbit-card-media-corner)" },
        },
      },
    },
  },
  // Glass floats and is rounder than what lies on the page.
  compoundVariants: [
    { variant: "glass", padding: "none", css: { root: { "--mulbit-card-radius": radius.r7 } } },
    { variant: "glass", padding: "medium", css: { root: { "--mulbit-card-radius": radius.r7 } } },
    { variant: "glass", padding: "large", css: { root: { "--mulbit-card-radius": radius.r8 } } },
  ],
  defaultVariants: { variant: "solid", padding: "medium" },
});
