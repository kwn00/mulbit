import { vars } from "../generated/vars.ts";
import { defineRecipe } from "../recipe/define.ts";

const { color, material, radius } = vars;

const corner = (value: string) => ({ "--mulbit-skeleton-radius": value });

export default defineRecipe({
  name: "skeleton",
  description: "내용이 오기 전에 그 자리와 크기를 미리 보여줍니다.",
  base: {
    position: "relative",
    display: "block",
    flexShrink: 0,
    width: "100%",
    maxWidth: "100%",
    overflow: "hidden",
    borderRadius: "var(--mulbit-skeleton-radius)",
    background: color.bg.neutralAlpha,
    pointerEvents: "none",
    userSelect: "none",
    // Every skeleton of a page has light of the same width and speed, so it passes over all of them as one.
    _after: {
      content: '""',
      position: "absolute",
      insetBlock: 0,
      left: 0,
      width: "320px",
      background: `linear-gradient(100deg, transparent 8%, ${material.glow.inner} 38%, ${material.glow.inner} 46%, transparent 62%, ${material.glow.inner} 78%, transparent 92%)`,
      transform: "translateX(-320px)",
      animation: "mulbit-skeleton-light 2.8s cubic-bezier(0.4, 0.1, 0.6, 0.9) infinite",
      _reducedMotion: { display: "none" },
      _forcedColors: { display: "none" },
    },
    _forcedColors: { forcedColorAdjust: "none", background: "GrayText", opacity: 0.35 },
  },
  keyframes: {
    "skeleton-light": { "64%": { opacity: "1" }, "80%, 100%": { transform: "translateX(min(100vw, 1200px))", opacity: "0" } },
  },
  variants: {
    radius: {
      r1: corner(radius.r1),
      r1_5: corner(radius.r1_5),
      r2: corner(radius.r2),
      r2_5: corner(radius.r2_5),
      r3: corner(radius.r3),
      r4: corner(radius.r4),
      r5: corner(radius.r5),
      r6: corner(radius.r6),
      r7: corner(radius.r7),
      r8: corner(radius.r8),
      full: corner(radius.full),
    },
    /** Without a width of its own it takes what is left beside others in a row. */
    fluid: { true: { flexShrink: 1 } },
    /** In place of one line of text: a bar as tall as the letters, in a box as tall as the line. */
    line: {
      true: {
        "--mulbit-skeleton-gap": "calc((1lh - 0.875em) / 2)",
        height: "1lh",
        minHeight: "1lh",
        borderBlock: "var(--mulbit-skeleton-gap) solid transparent",
        borderRadius: "var(--mulbit-skeleton-radius) / calc(var(--mulbit-skeleton-radius) + var(--mulbit-skeleton-gap))",
        backgroundClip: "padding-box",
      },
    },
  },
  defaultVariants: { radius: "r2" },
});
