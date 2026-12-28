import { ButtonGroup, ButtonGroupItem, ButtonGroupSeparator } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Icons() {
  return (
    <ButtonGroup aria-label="사진 고치기">
      <ButtonGroupItem icon={icon("M7 3v14h14M3 7h14v14")} aria-label="자르기" />
      <ButtonGroupItem icon={icon("M19.5 12a7.5 7.5 0 1 1-2.5-5.6L19.5 9M19.5 4v5h-5")} aria-label="돌리기" />
      <ButtonGroupItem icon={icon("M5 8h7M17 8h2M5 16h2M12 16h7M14.5 10.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM9.5 18.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z")} aria-label="색 보정" />
      <ButtonGroupSeparator />
      <ButtonGroupItem>원본으로</ButtonGroupItem>
    </ButtonGroup>
  );
}
