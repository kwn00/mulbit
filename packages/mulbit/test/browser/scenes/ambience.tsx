import { GlassSurface } from "../../../src/components/glass-surface/index.ts";

const pictures = ["reef", "dusk", "leaf", "dawn"];

/** Large panes between pictures: with the light of what is beside them, and without. The last one stands at the edge of the page. */
export default function Scene() {
  return (
    <div style={{ background: "var(--mulbit-color-bg-layer-default)", minHeight: "100vh", padding: 24, boxSizing: "border-box", display: "grid", gap: 48 }}>
      {[true, false].map((ambient) => (
        <div key={String(ambient)} style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "center" }}>
          <div style={{ flex: 1, height: 260, borderRadius: 20, background: `url(/${pictures[0]}.webp) center/cover` }} />
          <GlassSurface ambient={ambient} material="thick" elevation="bar" style={{ width: 240, height: 300, padding: 20, boxSizing: "border-box" }}>
            {ambient ? "둘레의 색이 번진다" : "둘레의 색이 번지지 않는다"}
          </GlassSurface>
          <div style={{ flex: 1, height: 260, borderRadius: 20, background: `url(/${pictures[1]}.webp) center/cover` }} />
          <GlassSurface ambient={ambient} shape="none" style={{ width: 160, height: 220, padding: 20, borderRadius: 44, marginInlineEnd: -16, boxSizing: "border-box" }}>
            가장자리
          </GlassSurface>
        </div>
      ))}
    </div>
  );
}
