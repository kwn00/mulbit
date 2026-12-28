import { ButtonGroup, ButtonGroupItem, Toolbar, ToolbarButton, ToolbarSpacer } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Sizes() {
  return (
    <div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 420 }}>
      {(["large", "medium", "small"] as const).map((size) => (
        <Toolbar key={size} size={size} aria-label={size}>
          <ButtonGroup aria-label="되돌리기">
            <ButtonGroupItem icon={icon("M8 5L4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3")} aria-label="되돌리기" />
            <ButtonGroupItem icon={icon("M16 5l4 4-4 4M20 9H10a5.500 5.500 0 0 0 0 11h3")} aria-label="다시 하기" />
          </ButtonGroup>
          <ToolbarSpacer />
          <ToolbarButton>미리보기</ToolbarButton>
          <ToolbarButton variant="brandSolid" icon={icon("M5 12.500l4.500 4.500L19 7.500")} aria-label="완료" />
        </Toolbar>
      ))}
    </div>
  );
}
