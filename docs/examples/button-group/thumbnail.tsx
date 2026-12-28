import { ButtonGroup, ButtonGroupItem, ButtonGroupSeparator } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Thumbnail() {
  return (
    <ButtonGroup size="large" aria-label="사진">
      <ButtonGroupItem icon={icon("M12 15V4M8 7.5L12 4l4 3.5M6 12H5v8h14v-8h-1")} aria-label="공유" />
      <ButtonGroupItem icon={icon("M5 8h7M17 8h2M5 16h2M12 16h7M14.5 10.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM9.5 18.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z")} aria-label="보정" />
      <ButtonGroupItem icon={icon("M7 4h10v16l-5-4-5 4z")} aria-label="보관" />
      <ButtonGroupSeparator />
      <ButtonGroupItem icon={icon("M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13")} aria-label="삭제" />
    </ButtonGroup>
  );
}
