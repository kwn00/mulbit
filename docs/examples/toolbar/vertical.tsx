import { ButtonGroup, ButtonGroupItem, Toolbar, ToolbarButton } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Vertical() {
  return (
    <Toolbar aria-label="지도" orientation="vertical">
      <ButtonGroup aria-label="크기">
        <ButtonGroupItem icon={icon("M12 5v14M5 12h14")} aria-label="확대" />
        <ButtonGroupItem icon={icon("M5 12h14")} aria-label="축소" />
      </ButtonGroup>
      <ToolbarButton icon={icon("M20 4L4 11l7 2 2 7z")} aria-label="내 위치로" />
    </Toolbar>
  );
}
