import type { CSSProperties } from "react";
import { corners, GlassSurface } from "@mulbit/react";

const tile: CSSProperties = { display: "grid", placeItems: "center", width: 200, height: 200 };

export default function Smooth() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 32 }}>
      <GlassSurface shape="none" elevation="bar" style={{ ...tile, borderRadius: 64 }}>
        둥근 모서리
      </GlassSurface>
      <GlassSurface shape="none" elevation="bar" style={{ ...tile, ...corners(64) }}>
        이어지는 모서리
      </GlassSurface>
    </div>
  );
}
