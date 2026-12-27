import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { ProgressCircle } from "../../../src/components/progress-circle/index.ts";

const row = { display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" } as const;

const Circles = () => (
  <>
    {(["neutral", "brand"] as const).map((tone) => (
      <div key={tone} style={row}>
        <ProgressCircle tone={tone} />
        <ProgressCircle tone={tone} size="small" />
        {[0, 1, 25, 50, 75, 99, 100].map((value) => (
          <ProgressCircle key={value} tone={tone} value={value} aria-label="올린 양" />
        ))}
        <ProgressCircle tone={tone} size="small" value={40} aria-label="올린 양" />
      </div>
    ))}
    <div style={{ ...row, fontSize: 16, color: "var(--mulbit-color-fg-critical-contrast)" }}>
      <ProgressCircle size="inherit" tone="inherit" /> 글자 크기와 색을 따라가는 표시
    </div>
  </>
);
const box = { padding: 24, display: "grid", gap: 20, alignContent: "start" } as const;

export default function Scene() {
  return (
    <div style={{ padding: 20, display: "grid", gap: 20 }}>
      <div style={{ ...box, background: "var(--mulbit-color-bg-layer-default)", borderRadius: 24 }}>
        <Circles />
      </div>
      <GlassSurface material="regular" elevation="floating" style={box}>
        <Circles />
      </GlassSurface>
    </div>
  );
}
