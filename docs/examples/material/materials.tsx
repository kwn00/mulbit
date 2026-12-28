import { GlassSurface } from "@mulbit/react";

const materials = ["clear", "regular", "thick", "brand", "critical", "neutral"] as const;

export default function Materials() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 16, width: "100%", maxWidth: 620 }}>
      {materials.map((material) => (
        // clear 유리는 뒤를 어둡게 해야 글자가 읽힙니다.
        <div key={material} style={{ borderRadius: 24, background: material === "clear" ? "var(--mulbit-material-dim)" : undefined }}>
          <GlassSurface material={material} elevation="floating" style={{ height: 150, padding: 20, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
            <strong>{material}</strong>
            <span>유리 위의 글자</span>
          </GlassSurface>
        </div>
      ))}
    </div>
  );
}
