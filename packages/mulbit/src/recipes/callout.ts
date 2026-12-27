import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { focusRing, iconSlot, resetButton, text, touchTarget } from "./utils/index.ts";

const { color, dimension, duration, easing, lineHeight, radius, scale } = vars;

const tone = (background: string, pressed: string, ink: string, icon: string) => ({
  root: { color: ink, background, "--mulbit-callout-pressed": pressed },
  icon: { color: icon },
});

/** Puts something `height` tall beside the first line, whatever size the reader's text has. */
const besideFirstLine = (height: string) => `calc(var(--mulbit-callout-top) + (${lineHeight.t4} - ${height}) / 2)`;

export default defineSlotRecipe({
  name: "callout",
  description: "화면에 계속 남아 있어야 하는 안내를 내용 사이에 놓습니다.",
  slots: ["root", "icon", "body", "text", "title", "description", "action", "chevron", "close"],
  base: {
    root: {
      // From the edge to the first line of text.
      "--mulbit-callout-top": dimension.x3_5,
      appearance: "none",
      position: "relative",
      display: "flex",
      alignItems: "flex-start",
      gap: dimension.x2_5,
      minWidth: 0,
      margin: 0,
      padding: `var(--mulbit-callout-top) ${dimension.x4}`,
      border: 0,
      borderRadius: radius.r4,
      // Seen only where the browser replaces the colours and the fill is gone.
      outline: "1px solid transparent",
      outlineOffset: "-1px",
      ...text("t4"),
      textAlign: "start",
      textDecoration: "none",
    },
    icon: iconSlot(lineHeight.t4),
    // The action goes to the end of the row, or under the text when that needs the whole row for itself.
    body: { display: "flex", flexWrap: "wrap", alignItems: "center", flex: "1 1 0", minWidth: 0, columnGap: dimension.x4, rowGap: dimension.x1 },
    text: { display: "block", flex: "1 1 auto", minWidth: 0, wordBreak: "keep-all", overflowWrap: "anywhere", textWrap: "pretty" },
    title: { display: "block", ...text("t4", "semibold") },
    description: { display: "block", "* + &": { marginTop: dimension.x0_5 } },
    action: { display: "inline-flex", flexShrink: 0, maxWidth: "100%", gap: dimension.x2 },
    chevron: {
      ...iconSlot(dimension.x4_5),
      alignSelf: "center",
      marginInlineEnd: "-4px",
      transition: `translate ${duration.color} ${easing.standard}`,
      '[dir="rtl"] & > svg': { rotate: "180deg" },
    },
    close: {
      ...resetButton,
      ...focusRing(),
      ...touchTarget(),
      position: "absolute",
      top: besideFirstLine(dimension.x8),
      insetInlineEnd: dimension.x2,
      display: "grid",
      placeItems: "center",
      width: dimension.x8,
      height: dimension.x8,
      borderRadius: radius.full,
      userSelect: "none",
      transition: `background-color ${duration.color} ${easing.standard}, scale ${duration.morph} ${easing.liquid}, outline-color ${duration.color} ${easing.standard}`,
      _hover: { background: color.bg.transparentPressed },
      _active: { background: color.bg.transparentPressed, scale: scale.pressSink },
    },
  },
  variants: {
    tone: {
      neutral: {
        root: {
          color: color.fg.neutral,
          background: color.bg.neutralWeak,
          "--mulbit-callout-pressed": color.bg.neutralWeakPressed,
          ".mulbit-glass &": { background: color.bg.onGlassWeak, "--mulbit-callout-pressed": color.bg.onGlassWeakPressed },
        },
        icon: { color: color.fg.neutralMuted, ".mulbit-glass &": { color: color.fg.onGlassMuted } },
      },
      brand: tone(color.bg.brandWeak, color.bg.brandWeakPressed, color.fg.brandContrast, color.fg.brand),
      informative: tone(color.bg.informativeWeak, color.bg.informativeWeakPressed, color.fg.informativeContrast, color.fg.informative),
      positive: tone(color.bg.positiveWeak, color.bg.positiveWeakPressed, color.fg.positiveContrast, color.fg.positive),
      warning: tone(color.bg.warningWeak, color.bg.warningWeakPressed, color.fg.warningContrast, color.fg.warning),
      critical: tone(color.bg.criticalWeak, color.bg.criticalWeakPressed, color.fg.criticalContrast, color.fg.critical),
    },
    pressable: {
      true: {
        root: {
          ...focusRing(),
          // The edge every callout has there, until the ring takes its place.
          _forcedColors: {
            outline: "1px solid ButtonText",
            outlineOffset: "-1px",
            _focusVisible: { outline: "2px solid Highlight", outlineOffset: "2px" },
          },
          width: "100%",
          cursor: "pointer",
          userSelect: "none",
          transition: `background-color ${duration.color} ${easing.standard}, outline-color ${duration.color} ${easing.standard}`,
          _hover: { background: "var(--mulbit-callout-pressed)" },
          _active: { background: "var(--mulbit-callout-pressed)" },
        },
        chevron: {
          ":hover > &": { translate: "2px 0" },
          '[dir="rtl"] :hover > &': { translate: "-2px 0" },
          _reducedMotion: { ':hover > &, [dir="rtl"] :hover > &': { translate: "none" } },
        },
      },
    },
    /** A button of 32px beside one line of text: the line moves down to its middle. */
    withAction: {
      true: {
        root: { "--mulbit-callout-top": dimension.x4, paddingBlock: dimension.x2_5 },
        icon: { marginTop: dimension.x1_5 },
        text: { paddingBlock: dimension.x1_5 },
      },
    },
    dismissible: { true: { root: { paddingInlineEnd: dimension.x12 } } },
  },
  defaultVariants: { tone: "neutral" },
});
