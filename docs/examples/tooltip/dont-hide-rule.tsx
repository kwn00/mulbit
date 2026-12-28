import { useState } from "react";
import { ActionButton, Card, TextField, Tooltip, TooltipProvider } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const Info = icon("M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17zM12 11v5M12 8h.01");

/** A tooltip that is always open, in the picture and not over the page. */
export default function DontHideRule() {
  const [stage, setStage] = useState<HTMLElement | null>(null);
  return (
    <div ref={setStage} inert style={{ position: "relative", isolation: "isolate", width: "min(100%, 300px)" }}>
      <Card>
        <TextField label="비밀번호" type="password" />
        <div style={{ position: "absolute", top: 10, insetInlineStart: 78 }}>
          <TooltipProvider>
            <Tooltip open content="숫자를 하나 넣어 8자 이상으로 써주세요" container={stage} sideOffset={2}>
              <ActionButton variant="ghost" size="small" icon={Info} aria-label="비밀번호 규칙" />
            </Tooltip>
          </TooltipProvider>
        </div>
      </Card>
    </div>
  );
}
