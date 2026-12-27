import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { FOCUS_RING_TRANSITION, focusRingWithin, liquidThumb, text } from "./utils/index.ts";

const { color, dimension, duration, easing, radius } = vars;

/** Only the thumb that is held turns into a lens. The other one of a range has `data-dragging` too. */
const HELD = "&[data-dragging]:focus-within";

/** Half a thumb: what the rail is longer than the way of the thumb's middle, at either end. */
const HALF = "calc(var(--mulbit-slider-thumb) / 2)";

const size = (thumb: number, height: number, rail: number) => ({
  control: { "--mulbit-slider-thumb": `${thumb}px` },
  track: { height: rail, marginBlock: (height - rail) / 2 },
  thumb: { width: thumb, height },
});

const LOOKS = `background-color ${duration.d4} ${easing.standard}, box-shadow ${duration.d4} ${easing.standard}, ${FOCUS_RING_TRANSITION}`;
const LIQUID = `scale ${duration.morph} ${easing.liquid}, ${LOOKS}`;
const TRAVEL = `${duration.d3} ${easing.standard}`;

export default defineSlotRecipe({
  name: "slider",
  description: "정해진 범위에서 대략의 값이나 구간을 밀어서 고릅니다.",
  slots: ["field", "root", "value", "control", "track", "range", "thumb", "mark", "markLabels", "markLabel"],
  base: {
    /**
     * The label and the value share the first line, although one belongs to the field and the other to the
     * slider: the slider has no box of its own, and all of its parts lie in the grid of the field.
     */
    field: {
      "&&": {
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr) auto",
        columnGap: dimension.x3,
        "& > :last-child": { gridColumn: "1 / -1" },
      },
    },
    root: { display: "contents" },
    value: { gridColumn: 2, ...text("t4", "medium"), color: color.fg.neutralMuted, fontVariantNumeric: "tabular-nums", ".mulbit-glass &": { color: color.fg.onGlassMuted }, _disabled: { color: color.fg.disabled } },
    control: {
      gridColumn: "1 / -1",
      // A grid keeps the margins of the track and of the labels under it apart. The labels would touch the thumb.
      display: "grid",
      position: "relative",
      isolation: "isolate",
      // The middle of the thumb goes from one end of this padding to the other, so the thumb never sticks out.
      paddingInline: HALF,
      cursor: "pointer",
      userSelect: "none",
      // A finger that goes up or down still scrolls the page.
      touchAction: "pan-y",
      // Under the thumb, so that taking hold of the thumb is told apart from pressing beside it.
      _before: {
        content: '""',
        position: "absolute",
        zIndex: -1,
        insetInline: 0,
        top: "50%",
        height: `max(100%, ${dimension.touchTarget})`,
        transform: "translateY(-50%)",
      },
      "&[data-disabled]": { cursor: "not-allowed", opacity: 0.45 },
    },
    track: {
      _before: {
        content: '""',
        position: "absolute",
        insetBlock: 0,
        insetInline: `calc(${HALF} * -1)`,
        borderRadius: radius.full,
        background: color.bg.onGlassWeakPressed,
        _forcedColors: { background: "GrayText" },
      },
    },
    range: {
      transition: `width ${TRAVEL}, inset-inline-start ${TRAVEL}`,
      "&[data-dragging]:not([data-stepped])": { transition: "none" },
      _reducedMotion: { "&, &[data-dragging]": { transition: "none" } },
      _before: {
        content: '""',
        position: "absolute",
        insetBlock: 0,
        insetInlineStart: `calc(${HALF} * -1)`,
        insetInlineEnd: 0,
        borderStartStartRadius: radius.full,
        borderEndStartRadius: radius.full,
        background: "var(--mulbit-slider-fill)",
        _forcedColors: { background: "Highlight" },
      },
      // Between two thumbs it goes from the middle of one to the middle of the other.
      "&[data-range]::before": { insetInlineStart: 0, borderRadius: 0 },
    },
    thumb: {
      ...liquidThumb(HELD, "1.28"),
      ...focusRingWithin(),
      "--mulbit-glass-solid": color.palette.staticWhite,
      borderRadius: radius.full,
      transition: `inset-inline-start ${TRAVEL}, ${LIQUID}`,
      "&[data-dragging]:not([data-stepped])": { transition: LIQUID },
      _reducedMotion: { "&, &[data-dragging]": { transition: LOOKS }, [HELD]: { scale: "1" } },
      "@media (forced-colors: active)": {
        background: "ButtonText",
        outlineWidth: 0,
        _focusWithin: { outlineColor: "Highlight", outlineWidth: "2px" },
      },
    },
    mark: {
      position: "absolute",
      top: "50%",
      width: "4px",
      height: "4px",
      margin: "-2px",
      borderRadius: radius.full,
      background: color.fg.neutralSubtle,
      _forcedColors: { background: "CanvasText" },
    },
    markLabels: { position: "relative", height: vars.lineHeight.t3, marginTop: dimension.x2 },
    markLabel: {
      ...text("t3"),
      position: "absolute",
      display: "flex",
      justifyContent: "center",
      width: 0,
      whiteSpace: "nowrap",
      color: color.fg.neutralMuted,
      ".mulbit-glass &": { color: color.fg.onGlassMuted },
      // At the ends a short label is centred under the thumb, and a long one grows inwards from the end of the rail.
      "&:is([data-edge=start],[data-edge=end])": { width: "auto", minWidth: "var(--mulbit-slider-thumb)" },
      "&[data-edge=start]": { insetInlineStart: `calc(${HALF} * -1)` },
      "&[data-edge=end]": { insetInlineEnd: `calc(${HALF} * -1)` },
    },
  },
  variants: {
    size: { small: size(28, 20, 4), medium: size(36, 26, 6) },
    tone: {
      brand: { control: { "--mulbit-slider-fill": color.bg.brandSolid } },
      neutral: { control: { "--mulbit-slider-fill": color.bg.neutralSolid } },
    },
  },
  defaultVariants: { size: "medium", tone: "brand" },
});
