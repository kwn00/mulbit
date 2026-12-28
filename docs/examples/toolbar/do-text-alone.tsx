import { ButtonGroup, ButtonGroupItem, Toolbar, ToolbarButton } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function TextAlone() {
  return (
    <Toolbar aria-label="앨범">
      <ButtonGroup aria-label="보기">
        <ButtonGroupItem icon={icon("M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z")} aria-label="바둑판으로 보기" />
        <ButtonGroupItem icon={icon("M11 17.500a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM16 16l4 4")} aria-label="찾기" />
      </ButtonGroup>
      <ToolbarButton>선택</ToolbarButton>
    </Toolbar>
  );
}
