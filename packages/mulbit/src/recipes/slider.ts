import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { disabledText, DROP_COLOR, dropFill, dropLens, edged, FOCUS_RING_TRANSITION, lensSize, text, truncate, whenContrast } from "./utils/index.ts";

const { color, dimension, radius } = vars;

/** Half a thumb: what the rail is longer than the way of the thumb's middle, at either end. */
const HALF = "calc(var(--mulbit-slider-thumb) / 2)";

/** From the edges of the thumb to those of a box round its middle, 48px wide and high or as large as the thumb. */
const REACH = "min(0px, 50% - 24px)";

const size = (thumb: number, height: number, rail: number, lens: readonly [number, number]) => ({
  control: { "--mulbit-slider-thumb": `${thumb}px` },
  track: { height: rail, marginBlock: (height - rail) / 2 },
  thumb: { width: thumb, height },
  lens: lensSize(...lens),
});

/** How far a thumb is seen from where its value puts it, along the line. The coloured part ends in its middle. */
const lag = (end: "start" | "end") => `var(--mulbit-slider-lag-${end}, 0px)`;

/** For WebKit: what lies under the lens of the one thumb or the other bends itself (`own.ts`). Nothing sets these elsewhere. */
const bent = (what: "rail" | "range") => {
  const of = (name: string, index: number, otherwise = "") => `var(--mulbit-slider-${name}-${index},${otherwise})`;
  return {
    filter: `${of(what, 0)} ${of(what, 1)}`,
    boxShadow: of("room", 0, ` ${of("room", 1, " none")}`),
    willChange: of("change", 0, ` ${of("change", 1, " auto")}`),
  };
};

export default defineSlotRecipe({
  name: "slider",
  description: "정해진 범위에서 대략의 값이나 구간을 밀어서 고릅니다.",
  slots: ["field", "root", "value", "control", "track", "range", "thumb", "lens", "reach", "mark", "markLabels", "markLabel"],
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
    value: { gridColumn: 2, ...text("t4", "medium"), color: color.fg.neutralMuted, fontVariantNumeric: "tabular-nums", _onGlass: { color: color.fg.onGlassMuted }, _disabled: disabledText },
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
      // As wide inside as the track, by which `reach` measures.
      containerType: "inline-size",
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
      // It is pressed through the line above. Of what lies in it only `reach` is touched.
      pointerEvents: "none",
      _before: {
        content: '""',
        position: "absolute",
        insetBlock: 0,
        insetInline: `calc(${HALF} * -1)`,
        borderRadius: radius.full,
        background: color.bg.onGlassWeakPressed,
        ...bent("rail"),
        ...edged,
        _forcedColors: { background: "GrayText" },
      },
    },
    range: {
      _before: {
        content: '""',
        position: "absolute",
        insetBlock: 0,
        insetInlineStart: `calc(${HALF} * -1)`,
        insetInlineEnd: `calc(${lag("end")} * -1)`,
        // Round at the end as well, where the lens shows it.
        borderRadius: radius.full,
        background: "var(--mulbit-slider-fill)",
        ...bent("range"),
        ...edged,
        transition: DROP_COLOR,
        ":has(> [data-lifted=up]) > &": { background: "var(--mulbit-slider-fill-pressed)" },
        _forcedColors: { "&, :has(> [data-lifted=up]) > &": { background: "Highlight" } },
      },
      // Between two thumbs it goes from the middle of one to the middle of the other.
      "&[data-range]::before": { insetInlineStart: lag("start") },
    },
    thumb: {
      borderRadius: radius.full,
      outline: "none",
      // The ring goes along with the drop, and not ahead of it.
      _before: {
        content: '""',
        position: "absolute",
        inset: 0,
        borderRadius: radius.full,
        outline: "2px solid transparent",
        outlineOffset: "2px",
        transform: "var(--mulbit-drop-fill, none)",
        transition: FOCUS_RING_TRANSITION,
        _forcedColors: { outlineWidth: 0 },
      },
      _focusWithin: { _before: { outlineColor: color.stroke.focusRing, _forcedColors: { outlineColor: "Highlight", outlineWidth: "2px" } } },
      _after: { ...dropFill, content: '""', position: "absolute", inset: 0, _forcedColors: { background: "ButtonText" } },
    },
    lens: dropLens("plain"),
    /**
     * What a finger takes the thumb by. It ends where the slider does: beyond that it would make a page wider, and lie
     * over what is beside it. Between two thumbs it ends half way to the other one.
     */
    reach: {
      position: "absolute",
      insetBlock: REACH,
      insetInlineStart: `max(${REACH}, var(--mulbit-slider-at) * -100cqw, 50% - var(--mulbit-slider-below, 1) * 50cqw)`,
      insetInlineEnd: `max(${REACH}, (var(--mulbit-slider-at) - 1) * 100cqw, 50% - var(--mulbit-slider-above, 1) * 50cqw)`,
      pointerEvents: "auto",
      // To the side it moves the thumb, and up and down the page.
      touchAction: "pan-y",
      "[data-disabled] > &": { pointerEvents: "none" },
    },
    mark: {
      position: "absolute",
      top: "50%",
      width: "4px",
      height: "4px",
      margin: "-2px",
      borderRadius: radius.full,
      background: color.fg.neutralSubtle,
      ...whenContrast({ background: color.fg.onGlass }),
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
      _onGlass: { color: color.fg.onGlassMuted },
      // At the ends a short label is centred under the thumb, and a long one grows inwards from the end of the rail.
      "&:is([data-edge=start],[data-edge=end])": { display: "block", width: "auto", minWidth: "var(--mulbit-slider-thumb)", maxWidth: `calc(50% + ${HALF})`, textAlign: "center", ...truncate },
      "&[data-edge=start]": { insetInlineStart: `calc(${HALF} * -1)` },
      "&[data-edge=end]": { insetInlineEnd: `calc(${HALF} * -1)` },
    },
  },
  variants: {
    size: { small: size(24, 20, 5, [30, 26]), medium: size(28, 24, 7, [36, 30]) },
    tone: {
      brand: { control: { "--mulbit-slider-fill": color.bg.brandSolid, "--mulbit-slider-fill-pressed": color.bg.brandSolidPressed } },
      neutral: { control: { "--mulbit-slider-fill": color.bg.neutralSolid, "--mulbit-slider-fill-pressed": color.bg.neutralSolidPressed } },
    },
  },
  defaultVariants: { size: "medium", tone: "brand" },
});
