import { useState } from "react";
import { ActionButton, Tooltip, TooltipProvider } from "@mulbit/react";

/** A tooltip that is always open, in the picture and not over the page. */
export default function DontRepeat() {
  const [stage, setStage] = useState<HTMLElement | null>(null);
  return (
    <div ref={setStage} inert style={{ position: "relative", isolation: "isolate", width: 200, paddingTop: 40, display: "grid", justifyItems: "center" }}>
      <TooltipProvider>
        <Tooltip open content="보관함에 넣기" container={stage}>
          <ActionButton variant="glass">보관함에 넣기</ActionButton>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}
