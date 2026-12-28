import { useState } from "react";
import { ButtonGroup, ButtonGroupItem, Tooltip, TooltipProvider } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const Bold = icon("M7 5h6a3.500 3.500 0 0 1 0 7H7zM7 12h7a3.500 3.500 0 0 1 0 7H7z");
const Italic = icon("M14.500 5l-5 14M10.500 5h7M6.500 19h7");
const Underline = icon("M7 4.500v6a5 5 0 0 0 10 0v-6M6 20h12");

/** A tooltip that is always open, in the picture and not over the page. */
export default function Thumbnail() {
  const [stage, setStage] = useState<HTMLElement | null>(null);
  return (
    <div ref={setStage} inert style={{ position: "relative", isolation: "isolate", width: 200, paddingTop: 40, display: "grid", justifyItems: "center" }}>
      <TooltipProvider>
        <ButtonGroup size="large" aria-label="글자 꾸미기">
          <ButtonGroupItem icon={Bold} aria-label="굵게" />
          <Tooltip open content="기울임 ⌘I" container={stage} sideOffset={12}>
            <ButtonGroupItem icon={Italic} aria-label="기울임" />
          </Tooltip>
          <ButtonGroupItem icon={Underline} aria-label="밑줄" />
        </ButtonGroup>
      </TooltipProvider>
    </div>
  );
}
