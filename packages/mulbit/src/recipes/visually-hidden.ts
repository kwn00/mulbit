import { defineRecipe } from "../recipe/define.ts";

export default defineRecipe({
  name: "visually-hidden",
  description: "화면에는 보이지 않고 스크린 리더에만 전달되는 내용입니다.",
  base: {
    position: "absolute",
    width: "1px",
    height: "1px",
    margin: "-1px",
    padding: 0,
    border: 0,
    overflow: "hidden",
    clipPath: "inset(50%)",
    whiteSpace: "nowrap",
  },
});
