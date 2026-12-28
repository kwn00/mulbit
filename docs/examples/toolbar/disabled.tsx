import { useState } from "react";
import { ButtonGroup, ButtonGroupItem, Toolbar, ToolbarButton, ToolbarSpacer } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Disabled() {
  const [steps, setSteps] = useState({ done: 1, undone: 0 });
  const { done, undone } = steps;

  return (
    <Toolbar aria-label="그리기" style={{ width: "100%", maxWidth: 480 }}>
      <ButtonGroup aria-label="되돌리기">
        <ButtonGroupItem icon={icon("M8 5L4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3")} aria-label="되돌리기" disabled={!done} onClick={() => setSteps({ done: done - 1, undone: undone + 1 })} />
        <ButtonGroupItem icon={icon("M16 5l4 4-4 4M20 9H10a5.500 5.500 0 0 0 0 11h3")} aria-label="다시 하기" disabled={!undone} onClick={() => setSteps({ done: done + 1, undone: undone - 1 })} />
      </ButtonGroup>
      <ToolbarButton onClick={() => setSteps({ done: done + 1, undone: 0 })}>선 긋기</ToolbarButton>
      <ToolbarSpacer />
      <ToolbarButton variant="brandSolid" disabled={!done}>
        저장
      </ToolbarButton>
    </Toolbar>
  );
}
