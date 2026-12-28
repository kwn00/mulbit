import { useState } from "react";
import { ActionButton, Tooltip, TooltipProvider } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const Archive = icon("M4 5h16v4H4zM5.500 9v10h13V9M10 13h4");

/** A tooltip that is always open, in the picture and not over the page. */
export default function DoIconOnly() {
  const [stage, setStage] = useState<HTMLElement | null>(null);
  return (
    <div ref={setStage} inert style={{ position: "relative", isolation: "isolate", width: 200, paddingTop: 40, display: "grid", justifyItems: "center" }}>
      <TooltipProvider>
        <Tooltip open content="보관함에 넣기" container={stage}>
          <ActionButton variant="glass" icon={Archive} aria-label="보관함에 넣기" />
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}
