import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { disabledText, DROP_COLOR, dropFill, dropLens, edged, FOCUS_RING_TRANSITION, focusRing, lensSize, sunkenTrack, text, touchTarget } from "./utils/index.ts";

const { color, dimension, radius } = vars;

/** The thumb is a wide pill with 2px of the track round it. The lens it lifts into is half as large again. */
const size = (width: number, height: number, thumb: number, lens: readonly [number, number], step: "t4" | "t5") => ({
  root: { gap: dimension.x2_5, ...text(step) },
  control: { width, height, "--mulbit-switch-travel": `${width - thumb - 4}px` },
  thumb: { width: thumb, height: height - 4 },
  lens: lensSize(...lens),
  // The first line of the label is level with the middle of the switch.
  text: { paddingBlock: `calc((${height}px - 1lh) / 2)` },
});

/** The side it is on, or the one it is being dragged to. */
const ON = "&:is([data-checked]:not([data-toward=off]),[data-toward=on])";
const HELD = "[data-lifted=up]";

export default defineSlotRecipe({
  name: "switch",
  description: "누르는 즉시 적용되는 켜기와 끄기입니다.",
  slots: ["root", "control", "track", "thumb", "lens", "text", "label", "description"],
  base: {
    root: {
      position: "relative",
      display: "inline-flex",
      alignItems: "flex-start",
      maxWidth: "100%",
      color: color.fg.neutral,
      cursor: "pointer",
      userSelect: "none",
      "&:has([data-readonly])": { cursor: "default" },
      "&:has([data-disabled])": { ...disabledText, cursor: "not-allowed" },
    },
    control: {
      ...focusRing(),
      ...touchTarget(),
      position: "relative",
      display: "inline-flex",
      flexShrink: 0,
      padding: "2px",
      border: 0,
      borderRadius: radius.full,
      "--mulbit-switch-track": color.bg.onGlassWeakPressed,
      cursor: "inherit",
      // A drag sideways turns the switch and does not move the page.
      touchAction: "pan-y",
      transition: FOCUS_RING_TRANSITION,
      [ON]: { "--mulbit-switch-track": "var(--mulbit-switch-fill)", [`&${HELD}`]: { "--mulbit-switch-track": "var(--mulbit-switch-fill-pressed)" } },
      "&[data-disabled]": { opacity: 0.45 },
      "@media (forced-colors: active)": {
        padding: "1px",
        border: "1px solid ButtonText",
        outlineWidth: 0,
        _focusVisible: { outlineColor: "Highlight", outlineWidth: "2px" },
        "--mulbit-switch-track": "Canvas",
        [ON]: { "--mulbit-switch-track": "Highlight", borderColor: "Highlight", [`&${HELD}`]: { "--mulbit-switch-track": "Highlight" } },
      },
    },
    track: { ...sunkenTrack({ background: "var(--mulbit-switch-track)", transition: DROP_COLOR, ...edged, _forcedColors: { forcedColorAdjust: "none", boxShadow: "none" } }), zIndex: "auto" },
    thumb: {
      position: "relative",
      display: "block",
      borderRadius: radius.full,
      outline: "none",
      _checked: {
        translate: "var(--mulbit-switch-travel) 0",
        '[dir="rtl"] &': { translate: "calc(var(--mulbit-switch-travel) * -1) 0" },
      },
      _after: {
        ...dropFill,
        content: '""',
        position: "absolute",
        inset: 0,
        _forcedColors: { background: "ButtonText" },
      },
      _forcedColors: { _checked: { _after: { background: "HighlightText" } } },
    },
    lens: dropLens("prism"),
    text: { display: "flex", flexDirection: "column", gap: "2px", minWidth: 0, wordBreak: "keep-all", overflowWrap: "anywhere" },
    label: {},
    description: {
      ...text("t3"),
      color: color.fg.neutralMuted,
      textWrap: "pretty",
      _onGlass: { color: color.fg.onGlassMuted },
      "label:has([data-disabled]) &": { color: "inherit" },
    },
  },
  variants: {
    size: { small: size(52, 24, 32, [48, 30], "t4"), medium: size(64, 28, 38, [60, 38], "t5") },
    tone: {
      brand: { control: { "--mulbit-switch-fill": color.bg.brandSolid, "--mulbit-switch-fill-pressed": color.bg.brandSolidPressed } },
      neutral: {
        control: { "--mulbit-switch-fill": color.bg.neutralSolid, "--mulbit-switch-fill-pressed": color.bg.neutralSolidPressed },
        // In the dark theme the track is as white as the drop, which then has to be black.
        thumb: { _checked: { _after: { background: color.fg.onNeutralSolid } } },
      },
    },
    labelPosition: { end: {}, start: { root: { flexDirection: "row-reverse", justifyContent: "space-between", width: "100%" } } },
  },
  defaultVariants: { size: "medium", tone: "brand", labelPosition: "end" },
});
