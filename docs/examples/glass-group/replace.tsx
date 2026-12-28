import { useState } from "react";
import { GlassGroup, GlassGroupItem } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const round = { display: "grid", placeItems: "center", width: 56, height: 56 };
const MIC = "M12 15a3.500 3.500 0 0 0 3.500-3.500v-5a3.500 3.500 0 0 0-7 0v5A3.500 3.500 0 0 0 12 15zM5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3";

export default function Replace() {
  const [recording, setRecording] = useState(false);

  return (
    <GlassGroup spacing={12} elevation="bar" role="group" aria-label="목소리 메모" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, width: "100%" }}>
      {recording ? (
        <>
          <GlassGroupItem key="discard" render={<button type="button" onClick={() => setRecording(false)} />} aria-label="버리기" style={round}>
            {icon("M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13")}
          </GlassGroupItem>
          <GlassGroupItem key="time" role="timer" style={{ ...round, width: 120, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
            00:12
          </GlassGroupItem>
          <GlassGroupItem key="save" render={<button type="button" onClick={() => setRecording(false)} />} aria-label="저장" style={round}>
            {icon("M5 12.500l4.500 4.500L19 7.500")}
          </GlassGroupItem>
        </>
      ) : (
        <GlassGroupItem
          key="start"
          render={<button type="button" onClick={() => setRecording(true)} />}
          style={{ display: "flex", alignItems: "center", gap: 10, height: 56, paddingInline: "20px 24px", fontWeight: 600 }}
        >
          {icon(MIC)}
          녹음하기
        </GlassGroupItem>
      )}
    </GlassGroup>
  );
}
