import type { CSSProperties } from "react";
import { GlassSurface } from "@mulbit/react";

const colors = ["#000000", "#1d2b6b", "#c8203a", "#e8590c", "#1c8a4b", "#1c7ed6", "#e6c300", "#7fd3f0", "#ffffff"];
const row: CSSProperties = { display: "grid", placeItems: "center", height: 104, padding: "0 20px", borderRadius: 20, background: `linear-gradient(90deg, ${colors.map((color, i) => `${color} ${(i * 100) / 9}% ${((i + 1) * 100) / 9}%`).join(", ")})` };
const pane: CSSProperties = { display: "grid", placeItems: "center", width: "100%", height: 56, borderRadius: 28, color: "#000000", fontWeight: 600 };

/** 두 판 모두 검은색을 검은 글자가 읽힐 만큼만 밝힙니다. */
export default function Tone() {
  return (
    <div style={{ display: "grid", gap: 16, width: "min(100%, 620px)" }}>
      <div style={row}>
        <div style={{ ...pane, background: "rgb(255 255 255 / 0.46)", backdropFilter: "blur(1px)" }}>흰 막을 덮은 판</div>
      </div>
      <div style={row}>
        <GlassSurface shape="none" data-mulbit-theme="light" style={pane}>
          유리
        </GlassSurface>
      </div>
    </div>
  );
}
