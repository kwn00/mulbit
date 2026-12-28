import type { ReactNode } from "react";
import { GlassSurface } from "@mulbit/react";

const words = "물이 맑은 날에는 바닥의 모래까지 보여요. 천천히 걸으면 작은 물고기가 발등을 스쳐 가요. ";

function Ground({ name, children }: { name: string; children?: ReactNode }) {
  return (
    <div style={{ position: "relative", height: 190, borderRadius: 20, overflow: "hidden", background: "#e3eaf1", color: "#16181c" }}>
      <div style={{ padding: 16, fontSize: 17, lineHeight: 1.55, wordBreak: "keep-all" }}>{children}</div>
      <GlassSurface shape="pill" elevation="bar" style={{ position: "absolute", left: "50%", top: 74, translate: "-50%", padding: "12px 22px", whiteSpace: "nowrap" }}>
        {name}
      </GlassSurface>
    </div>
  );
}

export default function Shadow() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20, width: "min(100%, 600px)" }}>
      <Ground name="단색 위" />
      <Ground name="글자 위">{words.repeat(4)}</Ground>
    </div>
  );
}
