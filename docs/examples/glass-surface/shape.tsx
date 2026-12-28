import { GlassSurface } from "@mulbit/react";

export default function Shape() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 16 }}>
      <GlassSurface style={{ padding: "28px 24px" }}>rounded</GlassSurface>
      <GlassSurface shape="pill" style={{ padding: "14px 24px" }}>
        pill
      </GlassSurface>
      <GlassSurface shape="none" style={{ padding: "18px 22px", borderRadius: "24px 24px 24px 6px" }}>
        내일 바다 보러 갈래요?
      </GlassSurface>
    </div>
  );
}
