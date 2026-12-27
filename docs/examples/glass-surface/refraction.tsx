import { GlassSurface } from "mulbit";

const tile = { display: "grid", placeItems: "center", width: 230, height: 160 };

export default function Refraction() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 20 }}>
      <GlassSurface material="clear" elevation="floating" style={tile}>
        굴절
      </GlassSurface>
      <GlassSurface material="clear" elevation="floating" refraction={false} style={tile}>
        굴절 없음
      </GlassSurface>
    </div>
  );
}
