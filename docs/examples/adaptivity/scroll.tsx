import type { CSSProperties } from "react";
import { ActionButton, ButtonGroup, ButtonGroupItem } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const words =
  "물가를 따라 걷다 보면 빛이 잘게 부서지는 자리가 있어요. 바람이 없는 날에는 하늘이 그대로 내려앉고, 바람이 부는 날에는 나무와 구름이 자리를 바꿔요. 우리는 그 앞에 오래 앉아 있었어요. ";

const page: CSSProperties = { boxSizing: "border-box", padding: "28px 24px", fontSize: 17, lineHeight: 1.6, wordBreak: "keep-all" };
const photo = (name: string, at = "center / cover"): CSSProperties => ({ height: 300, background: `url("./bg/${name}.webp") ${at}` });

export default function Scroll() {
  return (
    <div style={{ position: "relative", width: "min(100%, 400px)", height: 460, borderRadius: 32, overflow: "hidden" }}>
      <div tabIndex={0} role="region" aria-label="물가의 하루" style={{ height: "100%", overflowY: "auto" }}>
        <div style={{ ...page, height: 310, paddingTop: 80, background: "#ffffff", color: "#16181c" }}>{words}</div>
        <div style={photo("dusk", "85% 100% / 240%")} />
        <div style={{ height: 260, background: "#ffffff" }} />
        <div style={{ ...page, background: "#14181d", color: "#e8ecf0" }}>{words.repeat(3)}</div>
        <div style={photo("mist")} />
        <div style={photo("leaf")} />
      </div>
      <div style={{ position: "absolute", insetInline: 20, bottom: 20, display: "flex", justifyContent: "space-between", pointerEvents: "none" }}>
        <ButtonGroup aria-label="기록" style={{ pointerEvents: "auto" }}>
          <ButtonGroupItem icon={icon("M10 5L3.500 11.500 10 18v-4c5 0 8.500 1 10.500 5 0-7-3.500-10.500-10.500-10.500z")} aria-label="답장" />
          <ButtonGroupItem icon={icon("M6 4.500h12V20l-6-4.500L6 20z")} aria-label="저장" />
        </ButtonGroup>
        <ActionButton variant="glass" icon={icon("M12 5v14M5 12h14")} aria-label="새 기록" style={{ pointerEvents: "auto" }} />
      </div>
      <div style={{ position: "absolute", top: 20, left: 20 }}>
        <ActionButton variant="glass" size="small">
          물가의 하루
        </ActionButton>
      </div>
    </div>
  );
}
