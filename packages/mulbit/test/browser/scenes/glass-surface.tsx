import { GlassSurface } from "../../../src/components/glass-surface/index.ts";

const materials = ["clear", "thin", "regular", "thick", "brand", "neutral", "critical"] as const;
const row = { display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" } as const;

export default function Scene() {
  return (
    <div style={{ padding: 24, display: "grid", gap: 20 }}>
      <div style={row}>
        {materials.map((material) => (
          <GlassSurface key={material} material={material} elevation="floating" style={{ width: 196, height: 120, padding: 20 }}>
            <strong>{material}</strong>
            <div>물빛이 어린 유리</div>
          </GlassSurface>
        ))}
      </div>
      <div style={row}>
        {(["flat", "control", "bar", "floating"] as const).map((elevation) => (
          <GlassSurface key={elevation} elevation={elevation} shape="pill" style={{ padding: "14px 24px" }}>
            {elevation}
          </GlassSurface>
        ))}
        <GlassSurface render={<button type="button" />} interactive shape="pill" material="thin" style={{ padding: "14px 24px", font: "inherit" }}>
          눌러 보세요
        </GlassSurface>
        <GlassSurface refraction={false} shape="pill" style={{ padding: "14px 24px" }}>
          굴절 없음
        </GlassSurface>
        <GlassSurface shape="none" style={{ padding: "14px 24px", borderRadius: "28px 28px 28px 6px" }}>
          모서리마다 다르게
        </GlassSurface>
        <GlassSurface material="clear" shape="pill" style={{ width: 72, height: 72 }} aria-hidden />
      </div>
      <GlassSurface elevation="floating" style={{ padding: 20, display: "flex", gap: 12, flexWrap: "wrap" }}>
        유리 안에 놓인 유리는 납작해져요
        {materials.map((material) => (
          <GlassSurface key={material} material={material} shape="pill" style={{ padding: "6px 14px" }}>
            {material}
          </GlassSurface>
        ))}
      </GlassSurface>
    </div>
  );
}
