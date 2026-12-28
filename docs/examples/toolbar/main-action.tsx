import { ButtonGroup, ButtonGroupItem, Toolbar, ToolbarButton, ToolbarSpacer } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function MainAction() {
  return (
    <Toolbar aria-label="편지 쓰기" style={{ width: "100%", maxWidth: 480 }}>
      <ToolbarButton>취소</ToolbarButton>
      <ToolbarSpacer />
      <ButtonGroup aria-label="넣기">
        <ButtonGroupItem icon={icon("M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4")} aria-label="사진 넣기" />
        <ButtonGroupItem icon={icon("M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0C18.500 15 12 21 12 21zM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z")} aria-label="장소 넣기" />
      </ButtonGroup>
      <ToolbarButton variant="brandSolid">보내기</ToolbarButton>
    </Toolbar>
  );
}
