import { GlassSurface } from "mulbit";

const materials = ["clear", "thin", "regular", "thick", "brand", "neutral"] as const;

export default function Materials() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 16, width: "100%", maxWidth: 620 }}>
      {materials.map((material) => (
        <GlassSurface key={material} material={material} elevation="floating" style={{ height: 150, padding: 20, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
          <strong>{material}</strong>
          <span>유리 위의 글자</span>
        </GlassSurface>
      ))}
    </div>
  );
}
