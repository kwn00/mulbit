import { GlassSurface } from "mulbit";

const pane = { width: 150, height: 150, display: "grid", placeItems: "center", textAlign: "center" } as const;

export default function Compare() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16 }}>
      <GlassSurface material="thin" elevation="floating" style={pane}>
        굴절하는 유리
      </GlassSurface>
      <div data-mulbit-refraction="off">
        <GlassSurface material="thin" elevation="floating" style={pane}>
          흐린 유리
        </GlassSurface>
      </div>
      <div data-mulbit-transparency="reduced">
        <GlassSurface material="thin" elevation="floating" style={pane}>
          불투명한 면
        </GlassSurface>
      </div>
    </div>
  );
}
