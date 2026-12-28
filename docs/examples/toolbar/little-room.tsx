import { ButtonGroup, ButtonGroupItem, Toolbar, ToolbarButton, ToolbarSpacer } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function LittleRoom() {
  return (
    <Toolbar aria-label="그림 고치기" style={{ width: "min(100%, 288px)" }}>
      <ToolbarButton>취소</ToolbarButton>
      <ToolbarSpacer />
      <ButtonGroup aria-label="되돌리기">
        <ButtonGroupItem icon={icon("M8 5L4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3")} aria-label="되돌리기" />
        <ButtonGroupItem icon={icon("M16 5l4 4-4 4M20 9H10a5.500 5.500 0 0 0 0 11h3")} aria-label="다시 하기" />
      </ButtonGroup>
      <ButtonGroup aria-label="도구">
        <ButtonGroupItem icon={icon("M4.500 19.500l1-4L16 5a2.120 2.120 0 0 1 3 3L8.500 18.500z")} aria-label="그리기" />
        <ButtonGroupItem icon={icon("M7 3v14h14M3 7h14v14")} aria-label="자르기" />
        <ButtonGroupItem icon={icon("M12 15V4M8 7.5L12 4l4 3.5M6 12H5v8h14v-8h-1")} aria-label="공유" />
      </ButtonGroup>
      <ToolbarButton variant="brandSolid">완료</ToolbarButton>
    </Toolbar>
  );
}
