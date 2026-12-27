import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";

const { color, dimension, duration, easing } = vars;

export default defineSlotRecipe({
  name: "progress-circle",
  description: "작업이 진행 중임을 알리는 원형 표시입니다.",
  slots: ["root", "track", "range"],
  base: {
    root: { display: "block", flexShrink: 0, width: "var(--mulbit-progress-circle-size)", height: "var(--mulbit-progress-circle-size)", transform: "rotate(-90deg)" },
    track: { fill: "none", stroke: "currentColor", opacity: 0.2 },
    range: {
      fill: "none",
      stroke: "currentColor",
      strokeLinecap: "round",
      transition: `stroke-dasharray ${duration.d10} ${easing.enter}, stroke-dashoffset ${duration.d10} ${easing.enter}`,
      _reducedMotion: { transition: "none" },
    },
  },
  keyframes: {
    "progress-circle-spin": { to: { transform: "rotate(270deg)" } },
    // The front runs ahead, then the back catches up: a drop that stretches and pulls itself together.
    "progress-circle-dash": {
      "0%": { strokeDasharray: "3 100", strokeDashoffset: "0" },
      "50%": { strokeDasharray: "65 100", strokeDashoffset: "-12" },
      "100%": { strokeDasharray: "65 100", strokeDashoffset: "-97" },
    },
    "progress-circle-pulse": { "50%": { opacity: "0.35" } },
  },
  variants: {
    size: {
      small: { root: { "--mulbit-progress-circle-size": dimension.x6 } },
      medium: { root: { "--mulbit-progress-circle-size": dimension.x10 } },
      inherit: { root: { "--mulbit-progress-circle-size": "1.25em" } },
    },
    tone: {
      neutral: { root: { color: color.fg.neutral } },
      brand: { root: { color: color.fg.brand } },
      inherit: {},
    },
    indeterminate: {
      true: {
        root: {
          animation: "mulbit-progress-circle-spin 1.8s linear infinite",
          _reducedMotion: { animation: "mulbit-progress-circle-pulse 1.6s ease-in-out infinite" },
        },
        range: {
          animation: "mulbit-progress-circle-dash 1.6s ease-in-out infinite",
          _reducedMotion: { animation: "none" },
        },
      },
    },
  },
  defaultVariants: { size: "medium", tone: "neutral" },
});
