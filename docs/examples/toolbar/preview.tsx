import { ButtonGroup, ButtonGroupItem, Toolbar, ToolbarButton, ToolbarSpacer } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Preview() {
  return (
    <Toolbar aria-label="사진 고치기" style={{ width: "100%", maxWidth: 560 }}>
      <ButtonGroup aria-label="되돌리기">
        <ButtonGroupItem icon={icon("M8 5L4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3")} aria-label="되돌리기" />
        <ButtonGroupItem icon={icon("M16 5l4 4-4 4M20 9H10a5.500 5.500 0 0 0 0 11h3")} aria-label="다시 하기" />
      </ButtonGroup>
      <ToolbarSpacer />
      <ButtonGroup aria-label="도구">
        <ButtonGroupItem icon={icon("M7 3v14h14M3 7h14v14")} aria-label="자르기" />
        <ButtonGroupItem icon={icon("M5 8h7M17 8h2M5 16h2M12 16h7M14.5 10.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM9.5 18.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z")} aria-label="색 보정" />
        <ButtonGroupItem icon={icon("M4.500 19.500l1-4L16 5a2.120 2.120 0 0 1 3 3L8.500 18.500z")} aria-label="그리기" />
      </ButtonGroup>
      <ToolbarButton variant="brandSolid" icon={icon("M5 12.500l4.500 4.500L19 7.500")} aria-label="완료" />
    </Toolbar>
  );
}
