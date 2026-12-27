import { defineRecipe } from "../recipe/define.ts";

export default defineRecipe({
  name: "stack",
  description: "요소를 가로나 세로로 일정한 간격을 두고 늘어놓습니다.",
  base: {
    // Said again here, so that a stack in a stack does not take over its gap.
    "--mulbit-stack-gap": "0px",
    display: "flex",
    gap: "var(--mulbit-stack-gap)",
    // Lets a long line in it end in an ellipsis instead of pushing the row wider.
    minWidth: 0,
  },
  variants: {
    direction: {
      horizontal: { flexDirection: "row", alignItems: "center" },
      vertical: { flexDirection: "column", alignItems: "stretch" },
    },
    align: {
      start: { alignItems: "flex-start" },
      center: { alignItems: "center" },
      end: { alignItems: "flex-end" },
      stretch: { alignItems: "stretch" },
      baseline: { alignItems: "baseline" },
    },
    justify: {
      start: { justifyContent: "flex-start" },
      center: { justifyContent: "center" },
      end: { justifyContent: "flex-end" },
      between: { justifyContent: "space-between" },
    },
    wrap: { true: { flexWrap: "wrap" } },
  },
});
